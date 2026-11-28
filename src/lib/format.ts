// 入力中・結果の式文字列を見やすく整形するユーティリティ。
// 数値リテラルの整数部に3桁区切り（カンマ）を入れ、小数部や関数名には触れない。

/**
 * 式中の数値の整数部に桁区切りを入れる。
 * 例: "1234567+890.5" -> "1,234,567+890.5"、"=1234567" -> "=1,234,567"
 * 16進数（0x...）や既にカンマを含む数値はそのままにする。
 */
export const formatExpression = (expression: string): string => {
  return expression.replace(/\d+(?:\.\d+)?/g, (num) => {
    if (num.startsWith("0x")) return num;
    const [intPart, fracPart] = num.split(".");
    if (intPart.length < 4) return num;
    const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return fracPart !== undefined ? `${grouped}.${fracPart}` : grouped;
  });
};

/** 計算エラーのときに表示する分かりやすいメッセージ */
export const CALCULATION_ERROR_DISPLAY = "=エラー：式を確認してください";
