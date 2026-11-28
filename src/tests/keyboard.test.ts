import { describe, it, expect } from "vitest";
import { mapKeyboardKey } from "../lib/keyboard";

describe("mapKeyboardKey", () => {
  it("数字キーはそのまま対応する", () => {
    expect(mapKeyboardKey("0")).toEqual({ display: "0", calc: "0" });
    expect(mapKeyboardKey("9")).toEqual({ display: "9", calc: "9" });
  });

  it("演算子は表示と計算で文字列が異なる", () => {
    expect(mapKeyboardKey("*")).toEqual({ display: "×", calc: "*" });
    expect(mapKeyboardKey("x")).toEqual({ display: "×", calc: "*" });
    expect(mapKeyboardKey("/")).toEqual({ display: "÷", calc: "/" });
    expect(mapKeyboardKey("+")).toEqual({ display: "+", calc: "+" });
    expect(mapKeyboardKey("-")).toEqual({ display: "-", calc: "-" });
    expect(mapKeyboardKey("(")).toEqual({ display: "(", calc: "(" });
    expect(mapKeyboardKey(")")).toEqual({ display: ")", calc: ")" });
  });

  it("Enter と = は計算実行に対応する", () => {
    expect(mapKeyboardKey("Enter")).toEqual({ display: "=", calc: "=" });
    expect(mapKeyboardKey("=")).toEqual({ display: "=", calc: "=" });
  });

  it("編集キーが対応する", () => {
    expect(mapKeyboardKey("Backspace")).toEqual({ display: "BS", calc: "BS" });
    expect(mapKeyboardKey("Escape")).toEqual({ display: "CLR", calc: "CLR" });
    expect(mapKeyboardKey("Delete")).toEqual({ display: "DEL", calc: "DEL" });
  });

  it("対応しないキーは null", () => {
    expect(mapKeyboardKey("a")).toBeNull();
    expect(mapKeyboardKey("F1")).toBeNull();
    expect(mapKeyboardKey("Shift")).toBeNull();
  });
});

describe("第2段階で追加したキー", () => {
  it("% と ! が対応する", () => {
    expect(mapKeyboardKey("%")).toEqual({ display: "%", calc: "%" });
    expect(mapKeyboardKey("!")).toEqual({ display: "!", calc: "!" });
  });
  it("p / P で π を入力できる", () => {
    expect(mapKeyboardKey("p")).toEqual({ display: "π", calc: "π" });
    expect(mapKeyboardKey("P")).toEqual({ display: "π", calc: "π" });
  });
});
