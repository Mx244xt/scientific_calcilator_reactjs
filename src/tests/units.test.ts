import { describe, it, expect } from "vitest";
import {
  convertUnit,
  formatConvertedValue,
  getUnitsByCategory,
} from "../lib/units";

describe("convertUnit: 長さ", () => {
  it("1 km = 1000 m", () => {
    expect(convertUnit(1, "km", "m")).toBe(1000);
  });

  it("1 inch = 2.54 cm", () => {
    expect(convertUnit(1, "inch", "cm")).toBeCloseTo(2.54, 10);
  });

  it("100 cm = 1 m、1500 mm = 1.5 m", () => {
    expect(convertUnit(100, "cm", "m")).toBeCloseTo(1, 10);
    expect(convertUnit(1500, "mm", "m")).toBeCloseTo(1.5, 10);
  });

  it("往復換算で元に戻る", () => {
    const once = convertUnit(3.2, "m", "ft");
    expect(convertUnit(once, "ft", "m")).toBeCloseTo(3.2, 10);
  });
});

describe("convertUnit: 重さ", () => {
  it("1 kg = 1000 g", () => {
    expect(convertUnit(1, "kg", "g")).toBe(1000);
  });

  it("1 lb ≒ 0.45359237 kg", () => {
    expect(convertUnit(1, "lb", "kg")).toBeCloseTo(0.45359237, 10);
  });

  it("1 t = 1000 kg", () => {
    expect(convertUnit(1, "t", "kg")).toBe(1000);
  });
});

describe("convertUnit: 温度", () => {
  it("水の氷点: 0℃ = 32℉ = 273.15K", () => {
    expect(convertUnit(0, "celsius", "fahrenheit")).toBeCloseTo(32, 10);
    expect(convertUnit(0, "celsius", "kelvin")).toBeCloseTo(273.15, 10);
  });

  it("水の沸点: 100℃ = 212℉", () => {
    expect(convertUnit(100, "celsius", "fahrenheit")).toBeCloseTo(212, 10);
  });

  it("-40℃ = -40℉（一致する点）", () => {
    expect(convertUnit(-40, "celsius", "fahrenheit")).toBeCloseTo(-40, 10);
  });

  it("273.15K = 0℃、32℉ = 0℃", () => {
    expect(convertUnit(273.15, "kelvin", "celsius")).toBeCloseTo(0, 10);
    expect(convertUnit(32, "fahrenheit", "celsius")).toBeCloseTo(0, 10);
  });

  it("絶対零度: 0K = -273.15℃", () => {
    expect(convertUnit(0, "kelvin", "celsius")).toBeCloseTo(-273.15, 10);
  });
});

describe("convertUnit: 異常系", () => {
  it("カテゴリが違う単位同士は例外", () => {
    expect(() => convertUnit(1, "m", "kg")).toThrow();
    expect(() => convertUnit(1, "celsius", "m")).toThrow();
  });

  it("未知の単位は例外", () => {
    expect(() => convertUnit(1, "m", "parsec")).toThrow();
    expect(() => convertUnit(1, "parsec", "m")).toThrow();
  });
});

describe("getUnitsByCategory", () => {
  it("3カテゴリとも単位を持つ", () => {
    expect(getUnitsByCategory("length").length).toBeGreaterThanOrEqual(5);
    expect(getUnitsByCategory("weight").length).toBeGreaterThanOrEqual(4);
    expect(getUnitsByCategory("temperature").map((u) => u.id)).toEqual([
      "celsius",
      "fahrenheit",
      "kelvin",
    ]);
  });
});

describe("formatConvertedValue", () => {
  it("浮動小数点の誤差を抑えて表示する", () => {
    expect(formatConvertedValue(0.1 + 0.2)).toBe("0.3");
    expect(formatConvertedValue(convertUnit(1, "inch", "cm"))).toBe("2.54");
    expect(formatConvertedValue(1000)).toBe("1000");
  });
});
