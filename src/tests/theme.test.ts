import { describe, it, expect } from "vitest";
import {
  parseThemeMode,
  loadThemeMode,
  saveThemeMode,
  createAppTheme,
  THEME_STORAGE_KEY,
} from "../lib/theme";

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

describe("parseThemeMode", () => {
  it("'dark' だけをダークとして扱い、それ以外は light", () => {
    expect(parseThemeMode("dark")).toBe("dark");
    expect(parseThemeMode("light")).toBe("light");
    expect(parseThemeMode(null)).toBe("light");
    expect(parseThemeMode("壊れた値")).toBe("light");
  });
});

describe("loadThemeMode / saveThemeMode", () => {
  it("保存したモードを復元できる", () => {
    const storage = fakeStorage();
    saveThemeMode("dark", storage);
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(loadThemeMode(storage)).toBe("dark");

    saveThemeMode("light", storage);
    expect(loadThemeMode(storage)).toBe("light");
  });

  it("未保存なら light、ストレージが無くても例外にならない", () => {
    expect(loadThemeMode(fakeStorage())).toBe("light");
    expect(loadThemeMode(null)).toBe("light");
    expect(() => saveThemeMode("dark", null)).not.toThrow();
  });
});

describe("createAppTheme", () => {
  it("モードに応じた MUI テーマを返す", () => {
    expect(createAppTheme("light").palette.mode).toBe("light");
    expect(createAppTheme("dark").palette.mode).toBe("dark");
    expect(createAppTheme("light").palette.background.default).not.toBe(
      createAppTheme("dark").palette.background.default
    );
  });
});
