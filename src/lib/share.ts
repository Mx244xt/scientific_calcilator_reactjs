// 式を URL パラメータで共有するためのユーティリティ（軽量な共有方式）。
// 例: https://scientific-calcilator.mx244.com/?expr=1%2B2&disp=1%2B2

export type SharedExpression = {
  calcExpression: string;
  expression: string;
};

const MAX_EXPRESSION_LENGTH = 500;

/** 共有用 URL を組み立てる */
export const buildShareUrl = (
  baseUrl: string,
  shared: SharedExpression
): string => {
  const url = new URL(baseUrl);
  url.searchParams.set("expr", shared.calcExpression);
  url.searchParams.set("disp", shared.expression);
  return url.toString();
};

/** URL のクエリ文字列から共有された式を取り出す。不正・過長な場合は null */
export const parseSharedExpression = (search: string): SharedExpression | null => {
  try {
    const params = new URLSearchParams(search);
    const calcExpression = params.get("expr");
    if (!calcExpression || calcExpression.length > MAX_EXPRESSION_LENGTH) {
      return null;
    }
    const expression = params.get("disp") ?? calcExpression;
    if (expression.length > MAX_EXPRESSION_LENGTH) return null;
    return { calcExpression, expression };
  } catch {
    return null;
  }
};
