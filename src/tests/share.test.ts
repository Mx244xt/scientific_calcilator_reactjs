import { describe, it, expect } from "vitest";
import { buildShareUrl, parseSharedExpression } from "../lib/share";

describe("buildShareUrl / parseSharedExpression", () => {
  it("式を URL に埋め込んで読み戻せる", () => {
    const url = buildShareUrl("https://example.com/", {
      calcExpression: "1+2*3",
      expression: "1+2×3",
    });
    const parsed = parseSharedExpression(new URL(url).search);
    expect(parsed).toEqual({ calcExpression: "1+2*3", expression: "1+2×3" });
  });
  it("expr が無ければ null", () => {
    expect(parseSharedExpression("")).toBeNull();
    expect(parseSharedExpression("?foo=bar")).toBeNull();
  });
  it("disp が無ければ expr を表示用にも使う", () => {
    expect(parseSharedExpression("?expr=1%2B2")).toEqual({
      calcExpression: "1+2",
      expression: "1+2",
    });
  });
});
