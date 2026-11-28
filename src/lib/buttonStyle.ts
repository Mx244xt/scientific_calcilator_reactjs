// ボタンの見た目スタイル（クラシック=実機風グラデーション / フラット=単色）の
// 保存・復元と、スタイルに応じたクラス名の決定。
// theme.ts と同じく、純粋関数と localStorage 依存を分離している。

export type ButtonStyleMode = "classic" | "flat";

export const BUTTON_STYLE_STORAGE_KEY = "scientific-calculator-button-style-v1";
export const DEFAULT_BUTTON_STYLE_MODE: ButtonStyleMode = "classic";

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

/** 保存済み文字列をボタンスタイルに戻す。不正な値は既定値（classic）として扱う */
export const parseButtonStyleMode = (raw: string | null): ButtonStyleMode => {
  return raw === "flat" ? "flat" : "classic";
};

export const loadButtonStyleMode = (
  storage: StorageLike | null = defaultStorage()
): ButtonStyleMode => {
  if (!storage) return DEFAULT_BUTTON_STYLE_MODE;
  try {
    return parseButtonStyleMode(storage.getItem(BUTTON_STYLE_STORAGE_KEY));
  } catch {
    return DEFAULT_BUTTON_STYLE_MODE;
  }
};

export const saveButtonStyleMode = (
  mode: ButtonStyleMode,
  storage: StorageLike | null = defaultStorage()
): void => {
  if (!storage) return;
  try {
    storage.setItem(BUTTON_STYLE_STORAGE_KEY, mode);
  } catch {
    // 保存できなくてもスタイル切替自体は継続できるので無視する
  }
};

/** メインボタン（数字・演算子）の表面クラス。フラットではグラデーションをやめて単色にする */
export const mainButtonSurfaceClass = (
  style: ButtonStyleMode,
  isDark: boolean
): string =>
  style === "flat"
    ? "bg-[#374151]"
    : isDark
      ? "bg-gradient-to-b from-[#4b5563] to-[#111827]"
      : "bg-gradient-to-b from-[#656565] to-[#232323]";

/** サブボタン（関数キー）の標準表面クラス。フラットではグラデーションをやめて単色にする */
export const subButtonSurfaceClass = (
  style: ButtonStyleMode,
  isDark: boolean
): string =>
  style === "flat"
    ? "bg-[#6b7280]"
    : isDark
      ? "bg-gradient-to-b from-[#9ca3af] via-[#6b7280] to-[#374151]"
      : "bg-gradient-to-b from-[#E4E6F3] via-[#A8AAB5] to-[#63656F]";

/**
 * 色付きサブボタン（ALT / SHIFT / CLR）のフラット時の単色クラス。
 * 対象外のボタンは null を返し、呼び出し側は従来の bgColor を使う。
 * useAltColor は ALT ボタンが altColor（橙）で表示される状態かどうか。
 */
export const flatAccentClass = (
  mainText: string | undefined,
  useAltColor: boolean
): string | null => {
  switch (mainText) {
    case "ALT":
      return useAltColor ? "bg-[#dd7f00]" : "bg-[#c6c200]";
    case "SHIFT":
      return "bg-[#00a014]";
    case "CLR":
      return "bg-[#d50000]";
    default:
      return null;
  }
};

/**
 * 副ラベル（ボタンの小さい併記文字）のクラス。
 * 可読性改善のため text-xs(12px) から text-sm(14px) へ拡大し、
 * 色も一段明るい階調＋セミボールドにした。
 * active=false（そのモードで機能が割り当てられていないラベル）は薄く表示する。
 */
export const subLabelClass = (
  tone: "orange" | "green",
  active: boolean
): string => {
  const color = tone === "orange" ? "text-orange-300" : "text-green-300";
  return `text-sm font-semibold ${color}${active ? "" : " opacity-50"}`;
};

/** メインボタン右下の副ラベル用（薄表示の度合いを少し弱め、最低限読める濃さにする） */
export const mainSubLabelClass = (
  tone: "orange" | "green",
  active: boolean
): string => {
  const color = tone === "orange" ? "text-orange-400" : "text-green-400";
  return `text-sm font-semibold ${color}${active ? "" : " opacity-40"}`;
};
