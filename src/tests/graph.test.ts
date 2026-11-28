import { describe, expect, it } from "vitest";
import {
  buildGraphSegments,
  evaluateGraphExpression,
  parseGraphExpression,
  sampleGraph,
} from "../lib/graph";

describe("グラフ式の評価", () => {
  it("sin(0) = 0", () => {
    expect(evaluateGraphExpression("sin(0)", 0)).toBeCloseTo(0);
  });

  it("x^2 は x=3 で 9", () => {
    expect(evaluateGraphExpression("x^2", 3)).toBe(9);
  });

  it("2*x+1 は x=4 で 9", () => {
    expect(evaluateGraphExpression("2*x+1", 4)).toBe(9);
  });

  it("括弧を優先する: (x+1)*2 は x=3 で 8", () => {
    expect(evaluateGraphExpression("(x+1)*2", 3)).toBe(8);
  });

  it("定数 pi と e が使える", () => {
    expect(evaluateGraphExpression("pi", 0)).toBeCloseTo(Math.PI);
    expect(evaluateGraphExpression("e", 0)).toBeCloseTo(Math.E);
  });

  it("累乗は右結合で、単項マイナスより先に評価する", () => {
    expect(evaluateGraphExpression("2^3^2", 0)).toBe(512);
    expect(evaluateGraphExpression("-2^2", 0)).toBe(-4);
    expect(evaluateGraphExpression("2^-2", 0)).toBeCloseTo(0.25);
  });

  it("暗黙の乗算 2x が使える", () => {
    expect(evaluateGraphExpression("2x", 5)).toBe(10);
  });

  it("関数 log（常用）/ ln / sqrt / abs が使える", () => {
    expect(evaluateGraphExpression("log(100)", 0)).toBeCloseTo(2);
    expect(evaluateGraphExpression("ln(e)", 0)).toBeCloseTo(1);
    expect(evaluateGraphExpression("sqrt(x)", 9)).toBe(3);
    expect(evaluateGraphExpression("abs(x)", -3)).toBe(3);
  });

  it("不正な式はエラーになる", () => {
    expect(() => parseGraphExpression("x +")).toThrow();
    expect(() => parseGraphExpression("foo(x)")).toThrow();
    expect(() => parseGraphExpression("(x+1")).toThrow();
    expect(() => parseGraphExpression("")).toThrow();
    expect(() => parseGraphExpression("x; alert(1)")).toThrow();
  });
});

describe("サンプリング", () => {
  it("範囲と点数が指定どおりになる", () => {
    const ast = parseGraphExpression("x");
    const points = sampleGraph(ast, -10, 10, 21);
    expect(points).toHaveLength(21);
    expect(points[0]).toEqual({ x: -10, y: -10 });
    expect(points[20]).toEqual({ x: 10, y: 10 });
  });

  it("1/x は x=0 付近で null になり、線が切れる", () => {
    const ast = parseGraphExpression("1/x");
    const points = sampleGraph(ast, -1, 1, 21);
    // x=0 の点は 1/0 = Infinity なので null
    expect(points[10]).toBeNull();
    const segments = buildGraphSegments(points);
    expect(segments.length).toBe(2);
    expect(segments[0].every((p) => p.x < 0)).toBe(true);
    expect(segments[1].every((p) => p.x > 0)).toBe(true);
  });

  it("sqrt(x) は負の範囲が null になる", () => {
    const ast = parseGraphExpression("sqrt(x)");
    const points = sampleGraph(ast, -4, 4, 9);
    expect(points.slice(0, 4).every((p) => p === null)).toBe(true);
    expect(points[8]).toEqual({ x: 4, y: 2 });
  });

  it("不正な範囲はエラーになる", () => {
    const ast = parseGraphExpression("x");
    expect(() => sampleGraph(ast, 10, -10)).toThrow();
  });
});
