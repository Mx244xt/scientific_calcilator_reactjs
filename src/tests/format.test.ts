import { describe, it, expect } from "vitest";
import { formatExpression } from "../lib/format";

describe("formatExpression", () => {
  it("4桁以上の整数部に桁区切りを入れる", () => {
    expect(formatExpression("1234567")).toBe("1,234,567");
    expect(formatExpression("1234+56789")).toBe("1,234+56,789");
  });
  it("小数部には区切りを入れない", () => {
    expect(formatExpression("1234.5678")).toBe("1,234.5678");
  });
  it("3桁以下・関数名・記号は変えない", () => {
    expect(formatExpression("123")).toBe("123");
    expect(formatExpression("sin(123)+π")).toBe("sin(123)+π");
  });
  it("結果表示（=付き）も整形する", () => {
    expect(formatExpression("=1234567")).toBe("=1,234,567");
  });
});
