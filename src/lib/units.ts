// 単位換算の純粋関数群。
// 長さ・重さは「基準単位への倍率」で、温度は基準単位（℃）への変換関数で扱う。

export type UnitCategory = "length" | "weight" | "temperature";

export type UnitDef = {
  id: string;
  /** 表示名（例: メートル） */
  label: string;
  /** 記号（例: m） */
  symbol: string;
  category: UnitCategory;
  /** 基準単位に換算する倍率（長さ・重さ用。基準: 長さ=m, 重さ=kg） */
  toBaseFactor?: number;
  /** 基準単位（℃）へ変換する関数（温度用） */
  toBase?: (value: number) => number;
  /** 基準単位（℃）から変換する関数（温度用） */
  fromBase?: (value: number) => number;
};

export const UNIT_CATEGORIES: { id: UnitCategory; label: string }[] = [
  { id: "length", label: "長さ" },
  { id: "weight", label: "重さ" },
  { id: "temperature", label: "温度" },
];

export const UNITS: UnitDef[] = [
  // 長さ（基準: m）
  { id: "mm", label: "ミリメートル", symbol: "mm", category: "length", toBaseFactor: 0.001 },
  { id: "cm", label: "センチメートル", symbol: "cm", category: "length", toBaseFactor: 0.01 },
  { id: "m", label: "メートル", symbol: "m", category: "length", toBaseFactor: 1 },
  { id: "km", label: "キロメートル", symbol: "km", category: "length", toBaseFactor: 1000 },
  { id: "inch", label: "インチ", symbol: "in", category: "length", toBaseFactor: 0.0254 },
  { id: "ft", label: "フィート", symbol: "ft", category: "length", toBaseFactor: 0.3048 },
  // 重さ（基準: kg）
  { id: "g", label: "グラム", symbol: "g", category: "weight", toBaseFactor: 0.001 },
  { id: "kg", label: "キログラム", symbol: "kg", category: "weight", toBaseFactor: 1 },
  { id: "t", label: "トン", symbol: "t", category: "weight", toBaseFactor: 1000 },
  { id: "lb", label: "ポンド", symbol: "lb", category: "weight", toBaseFactor: 0.45359237 },
  { id: "oz", label: "オンス", symbol: "oz", category: "weight", toBaseFactor: 0.028349523125 },
  // 温度（基準: ℃）
  {
    id: "celsius",
    label: "摂氏",
    symbol: "℃",
    category: "temperature",
    toBase: (v) => v,
    fromBase: (v) => v,
  },
  {
    id: "fahrenheit",
    label: "華氏",
    symbol: "℉",
    category: "temperature",
    toBase: (v) => ((v - 32) * 5) / 9,
    fromBase: (v) => (v * 9) / 5 + 32,
  },
  {
    id: "kelvin",
    label: "ケルビン",
    symbol: "K",
    category: "temperature",
    toBase: (v) => v - 273.15,
    fromBase: (v) => v + 273.15,
  },
];

export const getUnitsByCategory = (category: UnitCategory): UnitDef[] =>
  UNITS.filter((unit) => unit.category === category);

export const getUnit = (unitId: string): UnitDef | undefined =>
  UNITS.find((unit) => unit.id === unitId);

/**
 * 単位換算を行う。
 * - from / to は同じカテゴリ同士でなければならない（違う場合は例外）
 * - 未知の単位 id の場合も例外
 */
export const convertUnit = (
  value: number,
  fromUnitId: string,
  toUnitId: string
): number => {
  const from = getUnit(fromUnitId);
  const to = getUnit(toUnitId);
  if (!from) throw new Error(`未知の単位です: ${fromUnitId}`);
  if (!to) throw new Error(`未知の単位です: ${toUnitId}`);
  if (from.category !== to.category) {
    throw new Error(
      `カテゴリが異なる単位同士は換算できません: ${fromUnitId} -> ${toUnitId}`
    );
  }
  if (from.category === "temperature") {
    if (!from.toBase || !to.fromBase) throw new Error("温度換算の定義が不足しています");
    return to.fromBase(from.toBase(value));
  }
  if (from.toBaseFactor === undefined || to.toBaseFactor === undefined) {
    throw new Error("換算係数の定義が不足しています");
  }
  return (value * from.toBaseFactor) / to.toBaseFactor;
};

/** 換算結果の表示用フォーマット。浮動小数点の誤差を抑え、末尾の 0 を落とす */
export const formatConvertedValue = (value: number): string => {
  if (!Number.isFinite(value)) return String(value);
  return String(parseFloat(value.toPrecision(12)));
};
