import operateTable, { factorial, cosDegCV, polarCoordinates, cartesian, cosh, sinh, tanh, csch, permutation, combinations } from "../lib/operateTable";
describe("オペラントテーブル", () => {
  describe("オペラントfunction", () => {
    test("(", () => {
      expect(operateTable['('].fn(0, 0)).toBe(undefined);
    });
    test(")", () => {
      expect(operateTable[')'].fn(0, 0)).toBe(undefined);
    });
    test("sin", () => {
      expect(operateTable['sin'].fn(0, 0)).toBe(0);
    });
    test("asin", () => {
      expect(operateTable['asin'].fn(1, 0)).toBe(90);
    });
    test("cos", () => {
      expect(operateTable['cos'].fn(0, 0)).toBe(1);
      expect(operateTable['cos'].fn(45, 0)).toBe(0.7071067811865476);
      expect(operateTable['cos'].fn(90, 0)).toBe(0);
    });
    test("acos", () => {
      expect(operateTable['acos'].fn(1, 1)).toBe(0);
    });
    test("tan", () => {
      expect(operateTable['tan'].fn(2, 2)).toBe(0.03492076949174773);
    });
    test("atan", () => {
      expect(operateTable['atan'].fn(1, 1)).toBe(45);
    });
    test("cosh", () => {
      expect(cosh(2)).toBe(3.7621956910836314);
    });
    test("sinh", () => {
      expect(sinh(2)).toBe(3.626860407847019);
    });
    test("tanh", () => {
      expect(tanh(2)).toBe(0.964027580075817);
    });
    test("POL", () => {
      expect(polarCoordinates(10, 20)).toStrictEqual(22.360679774997898);
    });
    test("Rec", () => {
      expect(cartesian(14.142135623731, 45)).toStrictEqual(10);
    });
    test("nCr", () => {
      expect(combinations(4, 2)).toBe(6);
    });
    test("nPr", () => {
      expect(permutation(4, 2)).toBe(12);
    });
    test("log", () => {
      expect(operateTable['log'].fn(2, 2)).toBe(0.3010299956639812);
    });
    test("e", () => {
      expect(operateTable['e'].fn(2, 2)).toBe(7.38905609893065);
    });
    test("in", () => {
      expect(operateTable['in'].fn(2, 2)).toBe(0.6931471805599453);
    });
    test("√", () => {
      expect(operateTable['√'].fn(2, 2)).toBe(1.4142135623730951);
    });
    test("π", () => {
      expect(operateTable['π'].fn(2, 2)).toBe(3.141592653589793);
    });
    test("!", () => {
      expect(operateTable['!'].fn(5, 0)).toBe(120);
    });
    test("#", () => {
      expect(operateTable['#'].fn(2, 0)).toBe(+2);
    });
    test("_", () => {
      expect(operateTable['_'].fn(2, 2)).toBe(-2);
    });
    test("~", () => {
      expect(operateTable['~'].fn(2, 2)).toBe(-3);
    });
    test("^", () => {
      expect(operateTable['^'].fn(2, 2)).toBe(4);
    });
    test("*", () => {
      expect(operateTable['*'].fn(2, 2)).toBe(4);
    });
    test("/", () => {
      expect(operateTable['/'].fn(2, 2)).toBe(1);
    });
    test("%", () => {
      expect(operateTable['%'].fn(2, 2)).toBe(0);
    });
    test("+", () => {
      expect(operateTable['+'].fn(2, 2)).toBe(4);
    });
    test("-", () => {
      expect(operateTable['-'].fn(2, 2)).toBe(0);
    });
    test("<<", () => {
      expect(operateTable['<<'].fn(2, 2)).toBe(8);
    });
    test(">>", () => {
      expect(operateTable['>>'].fn(5, 2)).toBe(1);
    });
    test("&", () => {
      expect(operateTable['&'].fn(5, 3)).toBe(1);
    });
    test("⊻", () => {
      expect(operateTable['⊻'].fn(5, 3)).toBe(6);
    });
    test("|", () => {
      expect(operateTable['|'].fn(5, 3)).toBe(7);
    });
  });
  describe('function', () => {
    test("階乗", () => {
      expect(factorial(1)).toBe(1);
      expect(factorial(2)).toBe(2);
      expect(factorial(3)).toBe(6);
      expect(factorial(5)).toBe(120);
      expect(factorial(10)).toBe(3628800);
      expect(factorial(100)).toBe(9.33262154439441e+157);
    });
    test("cosDegCV", () => {
      expect(cosDegCV(0)).toBe(1);
      expect(cosDegCV(45)).toBe(0.7071067811865476);
      expect(cosDegCV(90)).toBe(0);
      expect(cosDegCV(-45)).toBe(0.7071067811865476);
      expect(cosDegCV(270)).toBe(0);
      expect(cosDegCV(990)).toBe(0);
      expect(cosDegCV(99990)).toBe(0);
    });
  })
});
describe("第2段階で追加した関数・定数", () => {
  it("双曲線関数が登録されている", () => {
    expect(operateTable["sinh"].fn(1, 0)).toBeCloseTo(Math.sinh(1), 10);
    expect(operateTable["cosh"].fn(1, 0)).toBeCloseTo(Math.cosh(1), 10);
    expect(operateTable["tanh"].fn(1, 0)).toBeCloseTo(Math.tanh(1), 10);
    expect(operateTable["asinh"].fn(1, 0)).toBeCloseTo(Math.asinh(1), 10);
    expect(operateTable["acosh"].fn(2, 0)).toBeCloseTo(Math.acosh(2), 10);
    expect(operateTable["atanh"].fn(0.5, 0)).toBeCloseTo(Math.atanh(0.5), 10);
  });
  it("定数 τ（2π）と φ（黄金比）が登録されている", () => {
    expect(operateTable["τ"].fn(0, 0)).toBeCloseTo(Math.PI * 2, 12);
    expect(operateTable["φ"].fn(0, 0)).toBeCloseTo(1.618033988749895, 12);
  });
  it("rand は 0以上1未満を返す", () => {
    for (let i = 0; i < 20; i++) {
      const v = operateTable["rand"].fn(0, 0);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});
