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

const CREATE_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS wordbook_sync (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  date TEXT NOT NULL,
  today_correct TEXT NOT NULL DEFAULT '[]',
  pending TEXT NOT NULL DEFAULT '[]',
  backup TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT
);
`;

type DbClient = ReturnType<typeof createHttpClient>;
let cachedClient: DbClient | null = null;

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

async function loadState(client: DbClient, today: string): Promise<WordbookSyncState> {
  await client.execute(CREATE_TABLE_SQL);
  const rs = await client.execute(
    "SELECT date, today_correct, pending, backup FROM wordbook_sync WHERE id = 1",
  );
  if (rs.rows.length === 0) {
    const state = emptyState(today);
    await client.execute({
      sql: "INSERT INTO wordbook_sync (id, date, today_correct, pending, backup, updated_at) VALUES (1, ?, '[]', '[]', '[]', ?)",
      args: [today, new Date().toISOString()],
    });
    return state;
  }
  return parseStateRow(rs.rows[0] as Record<string, unknown>);
}

async function saveState(client: DbClient, state: WordbookSyncState): Promise<void> {
  await client.execute({
    sql: `UPDATE wordbook_sync
          SET date = ?, today_correct = ?, pending = ?, backup = ?, updated_at = ?
          WHERE id = 1`,
    args: [
      state.date,
      JSON.stringify(state.todayCorrect),
      JSON.stringify(state.pending),
      JSON.stringify(state.backup),
      new Date().toISOString(),
    ],
  });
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
    const action = body.action;
    const client = getClient();
    const today = shanghaiToday();
    const loaded = await loadState(client, today);
    let state = applyRollover(loaded, today);
    const rolledOver = loaded.date !== today;
    let copied: string[] | undefined;

    switch (action) {
      case "get":
        break;
      case "correct": {
        if (!isValidWord(body.word)) {
          sendJson(res, 400, { error: "word 不合法" });
          return;
        }
        state = applyCorrect(state, body.word);
        break;
      }
      case "copy": {
        const result = applyCopy(state);
        state = result.state;
        copied = result.copied;
        break;
      }
      case "clear":
        state = applyClear(state);
        break;
      case "import": {
        if (!isValidWordList(body.words)) {
          sendJson(res, 400, { error: "words 不合法" });
          return;
        }
        state = applyImport(state, body.words);
        break;
      }
      default:
        sendJson(res, 400, { error: "action 不合法" });
        return;
    }

    // 写操作必落库；get 只在刚跨天（今天名单被清）时顺手落库。
    if (action !== "get" || rolledOver) {
      await saveState(client, state);
    }
    sendJson(res, 200, copied ? { ...state, copied } : state);
  } catch (e) {
    sendJson(res, 500, { error: e instanceof Error ? e.message : "服务器错误" });
  }
}
