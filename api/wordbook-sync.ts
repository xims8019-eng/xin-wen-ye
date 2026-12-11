// Vercel Serverless Function: 单词本共享同步状态。
//
// 学习页两版（Muse 侧边栏 + 独立网站 xue-xi-ye.vercel.app）共用一份
// “今天答对过的词 + 待同步清单 + 备份”，存在 Turso 的 wordbook_sync 表
// （单行）里，换设备练同一天也不会重复出词。接口挂在本项目上是为了复用
// 已有的 TURSO_DATABASE_URL / TURSO_AUTH_TOKEN 环境变量，不用再配一份。
//
// 客户端 POST {action}，action 取值：
//   get              只读当前状态
//   correct {word}   选择题答对：记入今天名单，待同步 +1
//   copy             复制清单：返回 copied（这次新答对的词），pending 进备份并清空
//   clear            已同步，清零：pending 和 backup 一起清
//   import {words}   导入合并：words 并入 pending
// 响应恒为完整状态 {date, todayCorrect, pending, backup}（copy 多带 copied）。
//
// 请求头 x-sync-token 是个简单口令，只挡盲扫的脚本；它写在公开仓库和
// 客户端代码里，不是真安全。名单里只有英文单词，最坏情况是被人清掉或
// 塞词，Muse 的同步账会拦下异常清单。
//
// 并发：答题快时两个 correct 可能同时到达（也可能两台设备同时练）。
// 写操作走乐观锁：读出状态和 version，算好新状态后 UPDATE ... WHERE
// version = 读到的值，撞车（0 行受影响）就重读重试，不丢词。2026-12-11
// 实测：无锁时 20 个并发 correct 只落 1 个，加锁后全落。

import type { IncomingMessage, ServerResponse } from "node:http";
import { createClient as createHttpClient } from "@libsql/client/http";
import {
  applyClear,
  applyCopy,
  applyCorrect,
  applyImport,
  applyRollover,
  emptyState,
  isValidWord,
  isValidWordList,
  parseStateRow,
  shanghaiToday,
  type WordbookSyncState,
} from "./_wordbook-sync-core.js";

export const maxDuration = 30;

const SYNC_TOKEN = "c08ff19106d3bc36de4f738e295d0fa6";
const MAX_WRITE_ATTEMPTS = 30;

const CREATE_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS wordbook_sync (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  date TEXT NOT NULL,
  today_correct TEXT NOT NULL DEFAULT '[]',
  pending TEXT NOT NULL DEFAULT '[]',
  backup TEXT NOT NULL DEFAULT '[]',
  version INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT
);
`;

type DbClient = ReturnType<typeof createHttpClient>;
let cachedClient: DbClient | null = null;
let schemaReady: Promise<void> | null = null;

function getClient(): DbClient {
  if (cachedClient) return cachedClient;
  const url = process.env.TURSO_DATABASE_URL;
  if (!url) {
    throw new Error("TURSO_DATABASE_URL 未配置");
  }
  cachedClient = createHttpClient({
    url,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });
  return cachedClient;
}

// 建表只在冷启动时做一次，不必每个请求都跑。旧表没有 version 列时补上
// （列已存在会报错，忽略即可）。
function ensureSchema(client: DbClient): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await client.execute(CREATE_TABLE_SQL);
      try {
        await client.execute(
          "ALTER TABLE wordbook_sync ADD COLUMN version INTEGER NOT NULL DEFAULT 0",
        );
      } catch {
        // version 列已存在（新表自带或之前补过）
      }
    })().catch((e) => {
      schemaReady = null; // 失败别缓存，下个请求重试
      throw e;
    });
  }
  return schemaReady;
}

interface LoadedState {
  state: WordbookSyncState;
  version: number;
}

async function loadState(client: DbClient, today: string): Promise<LoadedState> {
  const select = () =>
    client.execute(
      "SELECT date, today_correct, pending, backup, version FROM wordbook_sync WHERE id = 1",
    );
  let rs = await select();
  if (rs.rows.length === 0) {
    // 首次使用：插入空行。OR IGNORE 挡并发首插，插完重读拿到 version。
    await client.execute({
      sql: "INSERT OR IGNORE INTO wordbook_sync (id, date, today_correct, pending, backup, version, updated_at) VALUES (1, ?, '[]', '[]', '[]', 0, ?)",
      args: [today, new Date().toISOString()],
    });
    rs = await select();
    if (rs.rows.length === 0) {
      return { state: emptyState(today), version: 0 };
    }
  }
  const row = rs.rows[0] as unknown as {
    date: unknown;
    today_correct: unknown;
    pending: unknown;
    backup: unknown;
    version: unknown;
  };
  return {
    state: parseStateRow(row),
    version: typeof row.version === "number" ? row.version : 0,
  };
}

// 乐观锁写：只有 version 没被别人改过才落库。返回是否写成功。
async function saveStateIfVersion(
  client: DbClient,
  state: WordbookSyncState,
  version: number,
): Promise<boolean> {
  const rs = await client.execute({
    sql: `UPDATE wordbook_sync
          SET date = ?, today_correct = ?, pending = ?, backup = ?,
              version = version + 1, updated_at = ?
          WHERE id = 1 AND version = ?`,
    args: [
      state.date,
      JSON.stringify(state.todayCorrect),
      JSON.stringify(state.pending),
      JSON.stringify(state.backup),
      new Date().toISOString(),
      version,
    ],
  });
  return rs.rowsAffected === 1;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

type Mutation =
  | { action: "correct"; word: string }
  | { action: "copy" }
  | { action: "clear" }
  | { action: "import"; words: string[] };

function applyMutation(
  state: WordbookSyncState,
  mutation: Mutation,
): { state: WordbookSyncState; copied?: string[] } {
  switch (mutation.action) {
    case "correct":
      return { state: applyCorrect(state, mutation.word) };
    case "copy": {
      const result = applyCopy(state);
      return { state: result.state, copied: result.copied };
    }
    case "clear":
      return { state: applyClear(state) };
    case "import":
      return { state: applyImport(state, mutation.words) };
  }
}

// 读-算-写，撞车就带随机退避重试。copy 的 copied 以成功那次为准。
async function runMutation(
  client: DbClient,
  today: string,
  mutation: Mutation,
): Promise<{ state: WordbookSyncState; copied?: string[] }> {
  for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS; attempt++) {
    const loaded = await loadState(client, today);
    const base = applyRollover(loaded.state, today);
    const result = applyMutation(base, mutation);
    if (await saveStateIfVersion(client, result.state, loaded.version)) {
      return result;
    }
    await sleep(10 + Math.random() * 60);
  }
  throw new Error("共享名单正忙，请重试");
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Sync-Token",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(body));
}

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const text = Buffer.concat(chunks).toString("utf8").trim();
  if (!text) return {};
  const parsed: unknown = JSON.parse(text);
  return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method === "OPTIONS") {
    sendJson(res, 204, {});
    return;
  }
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method Not Allowed" });
    return;
  }
  if (req.headers["x-sync-token"] !== SYNC_TOKEN) {
    sendJson(res, 401, { error: "Unauthorized" });
    return;
  }
  try {
    const body = await readJsonBody(req);

    // 先校验再碰数据库，不合法的请求不产生任何读写。
    let mutation: Mutation | null = null;
    switch (body.action) {
      case "get":
        break;
      case "correct":
        if (!isValidWord(body.word)) {
          sendJson(res, 400, { error: "word 不合法" });
          return;
        }
        mutation = { action: "correct", word: body.word };
        break;
      case "copy":
        mutation = { action: "copy" };
        break;
      case "clear":
        mutation = { action: "clear" };
        break;
      case "import":
        if (!isValidWordList(body.words)) {
          sendJson(res, 400, { error: "words 不合法" });
          return;
        }
        mutation = { action: "import", words: body.words };
        break;
      default:
        sendJson(res, 400, { error: "action 不合法" });
        return;
    }

    const client = getClient();
    await ensureSchema(client);
    const today = shanghaiToday();

    if (mutation === null) {
      // get 只读：跨天清名单在内存里算，不落库，下次写操作会带上新日期。
      const loaded = await loadState(client, today);
      sendJson(res, 200, applyRollover(loaded.state, today));
      return;
    }

    const result = await runMutation(client, today, mutation);
    sendJson(res, 200, result.copied ? { ...result.state, copied: result.copied } : result.state);
  } catch (e) {
    sendJson(res, 500, { error: e instanceof Error ? e.message : "服务器错误" });
  }
}
