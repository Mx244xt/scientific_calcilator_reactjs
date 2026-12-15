import { describe, it, expect } from "vitest";
import calcProperties from "../lib/calcProperties";

// 配列リテラルの推論型はボタンごとに異なるため、テスト用に緩い型へ揃える
type Texts = Record<string, string | undefined>;
type Btn = {
  buttonText: Texts & { mainText: string };
  displayText: Texts & { mainText: string };
  calcText: Texts;
  bgColor?: string;
  altColor?: string;
  fontColor?: string;
  fontSize?: string;
};

const props = calcProperties();
const subButtonObj: Btn[][] = props.subButtonObj;
const mainButtonObj: Btn[][] = props.mainButtonObj;

// 全ボタンを「列・行」付きでフラットに並べる
const flatten = (table: Btn[][]) =>
  table.flatMap((col, c) => col.map((btn, r) => ({ btn, c, r })));

describe("calcProperties: 行数・列数", () => {
  it("subButtonObj は 5 列 × 各 5 行", () => {
    expect(subButtonObj).toHaveLength(5);
    subButtonObj.forEach((col) => expect(col).toHaveLength(5));
  });

  it("mainButtonObj は 4 列 × 各 5 行", () => {
    expect(mainButtonObj).toHaveLength(4);
    mainButtonObj.forEach((col) => expect(col).toHaveLength(5));
  });
});

describe("calcProperties: 各ボタンの必須プロパティ", () => {
  it("subButtonObj の全ボタンに buttonText / displayText / calcText がある", () => {
    flatten(subButtonObj).forEach(({ btn, c, r }) => {
      expect(btn.buttonText, `sub[${c}][${r}] buttonText`).toBeDefined();
      expect(btn.displayText, `sub[${c}][${r}] displayText`).toBeDefined();
      expect(btn.calcText, `sub[${c}][${r}] calcText`).toBeDefined();
    });
  });

  it("mainButtonObj の全ボタンに buttonText / displayText / calcText がある", () => {
    flatten(mainButtonObj).forEach(({ btn, c, r }) => {
      expect(btn.buttonText, `main[${c}][${r}] buttonText`).toBeDefined();
      expect(btn.displayText, `main[${c}][${r}] displayText`).toBeDefined();
      expect(btn.calcText, `main[${c}][${r}] calcText`).toBeDefined();
    });
  });

  it("全ボタンの buttonText.mainText が空でない文字列", () => {
    [...flatten(subButtonObj), ...flatten(mainButtonObj)].forEach(({ btn }) => {
      expect(typeof btn.buttonText.mainText).toBe("string");
      expect(btn.buttonText.mainText.length).toBeGreaterThan(0);
    });
  });

  it("全ボタンの displayText.mainText が空でない文字列", () => {
    [...flatten(subButtonObj), ...flatten(mainButtonObj)].forEach(({ btn }) => {
      expect(typeof btn.displayText.mainText).toBe("string");
      expect(btn.displayText.mainText.length).toBeGreaterThan(0);
    });
  });
});

describe("calcProperties: 代表的なボタンの値", () => {
  it("ALT は黄色系の背景と ALT 時の色を持ち、計算用の値も ALT", () => {
    const alt = subButtonObj[0][0];
    expect(alt.buttonText.mainText).toBe("ALT");
    expect(alt.displayText).toEqual({ mainText: "ALT", topLeftText: "ALT" });
    expect(alt.calcText).toEqual({ mainText: "ALT", topLeftText: "ALT" });
    expect(alt.bgColor).toContain("#FFFA00");
    expect(alt.altColor).toContain("#FB7D27");
  });

  it("SHIFT は緑背景・白文字で、calcText は空", () => {
    const shift = subButtonObj[0][1];
    expect(shift.buttonText.mainText).toBe("SHIFT");
    expect(shift.buttonText.topLeftText).toBe("FSE");
    expect(shift.bgColor).toContain("#00ff17");
    expect(shift.fontColor).toBe("text-white");
    expect(shift.calcText).toEqual({});
  });

  it("DEL / BS / CLR の表示用と計算用の値", () => {
    const [, , del, bs, clr] = subButtonObj[0];
    expect(del.buttonText.mainText).toBe("☒DEL");
    expect(del.displayText.mainText).toBe("DEL");
    expect(del.calcText.mainText).toBe("DEL");
    expect(bs.buttonText.mainText).toBe("⌫BS");
    expect(bs.calcText.mainText).toBe("BS");
    expect(clr.calcText.mainText).toBe("CLR");
    expect(clr.fontColor).toBe("text-white");
  });

  it("sin は表示・計算とも sin(、SHIFT 側は asin(", () => {
    const sin = subButtonObj[2][0];
    expect(sin.buttonText.mainText).toBe("sin");
    expect(sin.displayText.mainText).toBe("sin(");
    expect(sin.calcText.mainText).toBe("sin(");
    expect(sin.calcText.topLeftText).toBe("asin(");
  });

  it("π は表示・計算とも π、SHIFT 側は !", () => {
    const pi = subButtonObj[3][3];
    expect(pi.buttonText.mainText).toBe("π");
    expect(pi.calcText.mainText).toBe("π");
    expect(pi.calcText.topLeftText).toBe("!");
  });

  it("第5列に双曲線関数・τ・rand が並ぶ", () => {
    expect(subButtonObj[4].map((b) => b.buttonText.mainText)).toEqual([
      "sinh",
      "cosh",
      "tanh",
      "τ",
      "rand",
    ]);
  });

  it("数字ボタン 0〜9 が mainButtonObj に 1 つずつあり、表示と計算の値が一致する", () => {
    const all = flatten(mainButtonObj).map(({ btn }) => btn);
    for (let n = 0; n <= 9; n++) {
      const matched = all.filter((b) => b.buttonText.mainText === String(n));
      expect(matched, `数字 ${n}`).toHaveLength(1);
      expect(matched[0].displayText.mainText).toBe(String(n));
      expect(matched[0].calcText.mainText).toBe(String(n));
    }
  });

  it("7 の上段は Const、9 の上段は Mod（計算用は %）", () => {
    expect(mainButtonObj[0][0].buttonText.topText).toBe("Const");
    expect(mainButtonObj[0][2].buttonText.topText).toBe("Mod");
    expect(mainButtonObj[0][2].calcText.topText).toBe("%");
  });

  it("× と ÷ は表示用と計算用の記号が異なる（×→*, ÷→/）", () => {
    const mul = mainButtonObj[1][3];
    const div = mainButtonObj[1][4];
    expect(mul.displayText.mainText).toBe("×");
    expect(mul.calcText.mainText).toBe("*");
    expect(div.displayText.mainText).toBe("÷");
    expect(div.calcText.mainText).toBe("/");
  });

  it("= は main の最終列の末尾にあり、表示・計算とも =", () => {
    const eq = mainButtonObj[3][4];
    expect(eq.buttonText.mainText).toBe("=");
    expect(eq.displayText.mainText).toBe("=");
    expect(eq.calcText.mainText).toBe("=");
  });

  it("Ans は計算用の mainText が Ans で、fontSize は text-xl", () => {
    const ans = mainButtonObj[3][3];
    expect(ans.buttonText.mainText).toBe("Ans");
    expect(ans.calcText.mainText).toBe("Ans");
    expect(ans.fontSize).toBe("text-xl");
  });
});

describe("calcProperties: mainText の重複チェック", () => {
  const dup = (list: string[]) =>
    list.filter((t, i) => list.indexOf(t) !== i);

  it("subButtonObj の buttonText.mainText に重複がない", () => {
    const texts = flatten(subButtonObj).map(({ btn }) => btn.buttonText.mainText);
    expect(dup(texts)).toEqual([]);
  });

  it("mainButtonObj の buttonText.mainText に重複がない", () => {
    const texts = flatten(mainButtonObj).map(({ btn }) => btn.buttonText.mainText);
    expect(dup(texts)).toEqual([]);
  });

  it("sub と main をあわせても buttonText.mainText に重複がない", () => {
    const texts = [...flatten(subButtonObj), ...flatten(mainButtonObj)].map(
      ({ btn }) => btn.buttonText.mainText,
    );
    expect(dup(texts)).toEqual([]);
    expect(texts).toHaveLength(45);
  });
});
