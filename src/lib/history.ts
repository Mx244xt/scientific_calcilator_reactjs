// 計算履歴の保存・復元を行うユーティリティ。
// 純粋関数（appendHistory / parseHistory）はテストしやすいよう
// localStorage への依存を分離している。

export type CalcHistoryEntry = {
  /** 表示用の式（例: "1×2"） */
  expression: string;
  /** 計算用の式（例: "1*2"）。クリックで再利用するときに使う */
  calcExpression: string;
  /** 計算結果（例: "2"） */
  result: string;
  /** 保存日時（epoch ミリ秒） */
  createdAt: number;
  /** お気に入り（任意。旧データには無い） */
  favorite?: boolean;
};

export const HISTORY_STORAGE_KEY = "scientific-calculator-history-v1";
export const MAX_HISTORY_ENTRIES = 50;

type StorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

const defaultStorage = (): StorageLike | null => {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // プライベートモード等でアクセスできない場合は保存しない
  }
  return null;
};

/** 新しい履歴を先頭に追加し、上限件数を超えた古いものから捨てる */
export const appendHistory = (
  list: CalcHistoryEntry[],
  entry: CalcHistoryEntry,
  maxEntries: number = MAX_HISTORY_ENTRIES
): CalcHistoryEntry[] => {
  return [entry, ...list].slice(0, Math.max(0, maxEntries));
};

const isValidEntry = (value: unknown): value is CalcHistoryEntry => {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.expression === "string" &&
    typeof entry.calcExpression === "string" &&
    typeof entry.result === "string" &&
    typeof entry.createdAt === "number" &&
    (entry.favorite === undefined || typeof entry.favorite === "boolean")
  );
};

/** 保存済み JSON 文字列を履歴配列に戻す。不正なデータは空配列として扱う */
export const parseHistory = (raw: string | null): CalcHistoryEntry[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidEntry).slice(0, MAX_HISTORY_ENTRIES);
  } catch {
    return [];
  }
};

export const loadHistory = (storage: StorageLike | null = defaultStorage()): CalcHistoryEntry[] => {
  if (!storage) return [];
  try {
    return parseHistory(storage.getItem(HISTORY_STORAGE_KEY));
  } catch {
    return [];
  }
};

export const saveHistory = (
  list: CalcHistoryEntry[],
  storage: StorageLike | null = defaultStorage()
): void => {
  if (!storage) return;
  try {
    storage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(list.slice(0, MAX_HISTORY_ENTRIES)));
  } catch {
    // 保存できなくても計算自体は継続できるので無視する
  }
};

export const clearStoredHistory = (storage: StorageLike | null = defaultStorage()): void => {
  if (!storage) return;
  try {
    storage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // 同上
  }
};

/** 指定した履歴のお気に入り状態を切り替えた新しい配列を返す */
export const toggleFavorite = (
  list: CalcHistoryEntry[],
  createdAt: number
): CalcHistoryEntry[] => {
  return list.map((entry) =>
    entry.createdAt === createdAt
      ? { ...entry, favorite: !entry.favorite }
      : entry
  );
};

/** 検索語（式・結果の部分一致）とお気に入り条件で履歴を絞り込む */
export const filterHistory = (
  list: CalcHistoryEntry[],
  query: string,
  favoritesOnly: boolean
): CalcHistoryEntry[] => {
  const q = query.trim().toLowerCase();
  return list.filter((entry) => {
    if (favoritesOnly && !entry.favorite) return false;
    if (!q) return true;
    return (
      entry.expression.toLowerCase().includes(q) ||
      entry.result.toLowerCase().includes(q)
    );
  });
};
