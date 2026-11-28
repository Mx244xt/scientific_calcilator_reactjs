import { describe, it, expect } from "vitest";
import {
  appendHistory,
  parseHistory,
  loadHistory,
  saveHistory,
  clearStoredHistory,
  HISTORY_STORAGE_KEY,
  CalcHistoryEntry,
} from "../lib/history";

const entry = (n: number): CalcHistoryEntry => ({
  expression: `${n}×2`,
  calcExpression: `${n}*2`,
  result: `${n * 2}`,
  createdAt: n,
});

const fakeStorage = () => {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
};

describe("appendHistory", () => {
  it("新しい履歴を先頭に追加する", () => {
    const result = appendHistory([entry(1)], entry(2));
    expect(result.map((e) => e.createdAt)).toEqual([2, 1]);
  });

  it("上限を超えたら古いものから捨てる", () => {
    const result = appendHistory([entry(2), entry(1)], entry(3), 2);
    expect(result.map((e) => e.createdAt)).toEqual([3, 2]);
  });
});

describe("parseHistory", () => {
  it("保存した形式を読み戻せる", () => {
    const list = [entry(2), entry(1)];
    expect(parseHistory(JSON.stringify(list))).toEqual(list);
  });

  it("null や壊れた JSON は空配列になる", () => {
    expect(parseHistory(null)).toEqual([]);
    expect(parseHistory("{broken")).toEqual([]);
    expect(parseHistory("{}")).toEqual([]);
  });

  it("形式が不正な要素は除外する", () => {
    const raw = JSON.stringify([entry(1), { expression: 1 }, null, "x"]);
    expect(parseHistory(raw)).toEqual([entry(1)]);
  });
});

describe("loadHistory / saveHistory / clearStoredHistory", () => {
  it("ストレージ経由で保存・復元・全消去できる", () => {
    const storage = fakeStorage();
    saveHistory([entry(1)], storage);
    expect(storage.getItem(HISTORY_STORAGE_KEY)).not.toBeNull();
    expect(loadHistory(storage)).toEqual([entry(1)]);

    clearStoredHistory(storage);
    expect(loadHistory(storage)).toEqual([]);
  });

  it("ストレージが無くても例外にならない", () => {
    expect(loadHistory(null)).toEqual([]);
    expect(() => saveHistory([entry(1)], null)).not.toThrow();
    expect(() => clearStoredHistory(null)).not.toThrow();
  });
});
