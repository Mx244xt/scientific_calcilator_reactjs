// キーボード入力を電卓ボタンの (表示文字列, 計算文字列) に対応づける。
// 対応しないキーは null を返し、呼び出し側で無視する。

export type KeyAction = {
  display: string;
  calc: string;
};

const SINGLE_KEY_MAP: Record<string, KeyAction> = {
  ".": { display: ".", calc: "." },
  ",": { display: ",", calc: "," },
  "+": { display: "+", calc: "+" },
  "-": { display: "-", calc: "-" },
  // 画面表示は × / ÷、計算文字列は * / /（ボタンと同じ対応）
  "*": { display: "×", calc: "*" },
  x: { display: "×", calc: "*" },
  "/": { display: "÷", calc: "/" },
  "(": { display: "(", calc: "(" },
  ")": { display: ")", calc: ")" },
  "^": { display: "^(", calc: "^(" },
  "%": { display: "%", calc: "%" },
  "!": { display: "!", calc: "!" },
  // p キーで π（定数）を入力できるようにする
  p: { display: "π", calc: "π" },
  P: { display: "π", calc: "π" },
  "=": { display: "=", calc: "=" },
};

export const mapKeyboardKey = (key: string): KeyAction | null => {
  if (/^[0-9]$/.test(key)) {
    return { display: key, calc: key };
  }
  switch (key) {
    case "Enter":
      return { display: "=", calc: "=" };
    case "Backspace":
      return { display: "BS", calc: "BS" };
    case "Escape":
      return { display: "CLR", calc: "CLR" };
    case "Delete":
      return { display: "DEL", calc: "DEL" };
    default:
      return SINGLE_KEY_MAP[key] ?? null;
  }
};
