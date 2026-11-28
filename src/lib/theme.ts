// テーマ（ライト / ダーク）の保存・復元と MUI テーマ生成。
// 保存まわりは history.ts と同じく、純粋関数と localStorage 依存を分離している。

import { createTheme, Theme } from "@mui/material/styles";

export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "scientific-calculator-theme-v1";
export const DEFAULT_THEME_MODE: ThemeMode = "light";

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

/** 保存済み文字列をテーマモードに戻す。不正な値は既定値（light）として扱う */
export const parseThemeMode = (raw: string | null): ThemeMode => {
  return raw === "dark" ? "dark" : "light";
};

export const loadThemeMode = (
  storage: StorageLike | null = defaultStorage()
): ThemeMode => {
  if (!storage) return DEFAULT_THEME_MODE;
  try {
    return parseThemeMode(storage.getItem(THEME_STORAGE_KEY));
  } catch {
    return DEFAULT_THEME_MODE;
  }
};

export const saveThemeMode = (
  mode: ThemeMode,
  storage: StorageLike | null = defaultStorage()
): void => {
  if (!storage) return;
  try {
    storage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // 保存できなくてもテーマ切替自体は継続できるので無視する
  }
};

/**
 * アプリ全体に適用する MUI テーマ。
 * 電卓本体（黒い筐体）の見た目は両モードで維持しつつ、
 * ページ背景・表示部・パネル類・MUIコンポーネントの色がモードで切り替わる。
 */
export const createAppTheme = (mode: ThemeMode): Theme =>
  createTheme({
    palette: {
      mode,
      ...(mode === "light"
        ? {
            background: { default: "#e8e8e8", paper: "#ffffff" },
            text: { primary: "#111111", secondary: "#555555" },
          }
        : {
            background: { default: "#000000", paper: "#1f2937" },
            text: { primary: "#f9fafb", secondary: "#d1d5db" },
          }),
    },
  });
