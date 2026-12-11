// 单词本共享同步状态的纯逻辑（无数据库、无网络，方便单测）。
//
// 背景：学习页有两版（Muse 侧边栏 + 独立网站），用户还会在电脑和手机
// 之间换着练。以前“今天答对过的词 / 待同步清单 / 备份”各存在每个浏览器的
// localStorage 里，换个地方练，同一天答对过的词还会再出，清单也各一份。
// 现在三份名单共用一份，存在 Turso 的 wordbook_sync 表里（单行），
// 两版页面都读写同一份。用户过目清单、Muse 写回 Excel 的流程不变。

export interface WordbookSyncState {
  /** Asia/Shanghai 日期 YYYY-MM-DD；todayCorrect 只属于这一天。 */
  date: string;
  /** 今天答对过的词（去重），当天不再出题。 */
  todayCorrect: string[];
  /** 待同步清单；同一词出现多次表示多次。 */
  pending: string[];
  /** 已复制、未确认同步的备份；只用来找回，不跟着复制一起发。 */
  backup: string[];
}

/** Asia/Shanghai（UTC+8，无夏令时）的今天，YYYY-MM-DD。 */
export function shanghaiToday(now: Date = new Date()): string {
  return new Date(now.getTime() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

export function emptyState(date: string): WordbookSyncState {
  return { date, todayCorrect: [], pending: [], backup: [] };
}

/** 跨天只清“今天答对过的词”；待同步和备份跨天保留，不能丢。 */
export function applyRollover(state: WordbookSyncState, today: string): WordbookSyncState {
  if (state.date === today) return state;
  return { ...state, date: today, todayCorrect: [] };
}

/** 选择题答对：记入今天答对名单（去重），待同步 +1 次。 */
export function applyCorrect(state: WordbookSyncState, word: string): WordbookSyncState {
  return {
    ...state,
    todayCorrect: state.todayCorrect.includes(word)
      ? state.todayCorrect
      : [...state.todayCorrect, word],
    pending: [...state.pending, word],
  };
}

/**
 * 复制同步清单：只发这次新答对的词（pending），复制过的词进备份以备找回，
 * pending 清空。返回被复制走的清单，客户端拿它拼剪贴板文字。
 */
export function applyCopy(state: WordbookSyncState): {
  state: WordbookSyncState;
  copied: string[];
} {
  const copied = state.pending;
  return {
    state: { ...state, backup: [...state.backup, ...copied], pending: [] },
    copied,
  };
}

/** 已同步，清零：待同步和备份一起清；今天答对名单不动（当天仍不再出）。 */
export function applyClear(state: WordbookSyncState): WordbookSyncState {
  return { ...state, pending: [], backup: [] };
}

/** 导入合并：把别处复制来的词并入待同步。 */
export function applyImport(state: WordbookSyncState, words: string[]): WordbookSyncState {
  return { ...state, pending: [...state.pending, ...words] };
}

const WORD_MAX = 64;
const IMPORT_MAX = 500;

/** 校验一个词：非空字符串、不超长、无控制字符。 */
export function isValidWord(w: unknown): w is string {
  return (
    typeof w === "string" &&
    w.length > 0 &&
    w.length <= WORD_MAX &&
    !/[\u0000-\u001f\u007f]/.test(w)
  );
}

export function isValidWordList(ws: unknown): ws is string[] {
  return Array.isArray(ws) && ws.length <= IMPORT_MAX && ws.every(isValidWord);
}

/** 从数据库行（JSON 文本列）还原状态；坏数据按空名单处理，不让接口挂掉。 */
export function parseStateRow(row: {
  date: unknown;
  today_correct: unknown;
  pending: unknown;
  backup: unknown;
}): WordbookSyncState {
  const list = (v: unknown): string[] => {
    try {
      const parsed = typeof v === "string" ? JSON.parse(v) : v;
      return Array.isArray(parsed) ? parsed.filter(isValidWord) : [];
    } catch {
      return [];
    }
  };
  return {
    date: typeof row.date === "string" ? row.date : "",
    todayCorrect: list(row.today_correct),
    pending: list(row.pending),
    backup: list(row.backup),
  };
}
