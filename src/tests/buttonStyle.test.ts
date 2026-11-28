import { describe, it, expect } from "vitest";
import {
  parseButtonStyleMode,
  loadButtonStyleMode,
  saveButtonStyleMode,
  mainButtonSurfaceClass,
  subButtonSurfaceClass,
  flatAccentClass,
  subLabelClass,
  mainSubLabelClass,
  BUTTON_STYLE_STORAGE_KEY,
} from "../lib/buttonStyle";

const fakeStorage = () => {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
};

describe("parseButtonStyleMode", () => {
  it("'flat' だけをフラットとして扱い、それ以外は classic", () => {
    expect(parseButtonStyleMode("flat")).toBe("flat");
    expect(parseButtonStyleMode("classic")).toBe("classic");
    expect(parseButtonStyleMode(null)).toBe("classic");
    expect(parseButtonStyleMode("壊れた値")).toBe("classic");
  });
});

describe("loadButtonStyleMode / saveButtonStyleMode", () => {
  it("保存したスタイルを復元できる", () => {
    const storage = fakeStorage();
    saveButtonStyleMode("flat", storage);
    expect(storage.getItem(BUTTON_STYLE_STORAGE_KEY)).toBe("flat");
    expect(loadButtonStyleMode(storage)).toBe("flat");

    saveButtonStyleMode("classic", storage);
    expect(loadButtonStyleMode(storage)).toBe("classic");
  });

  it("保存がなければ既定値 classic、storage が null でも落ちない", () => {
    expect(loadButtonStyleMode(fakeStorage())).toBe("classic");
    expect(loadButtonStyleMode(null)).toBe("classic");
    expect(() => saveButtonStyleMode("flat", null)).not.toThrow();
  });
});

describe("表面クラス（クラシック / フラット）", () => {
  it("クラシックは従来のグラデーション、フラットは単色でグラデーションを含まない", () => {
    expect(mainButtonSurfaceClass("classic", true)).toContain("bg-gradient-to-b");
    expect(mainButtonSurfaceClass("classic", false)).toContain("bg-gradient-to-b");
    expect(mainButtonSurfaceClass("flat", true)).not.toContain("gradient");
    expect(mainButtonSurfaceClass("flat", false)).not.toContain("gradient");
    expect(subButtonSurfaceClass("classic", true)).toContain("bg-gradient-to-b");
    expect(subButtonSurfaceClass("classic", false)).toContain("bg-gradient-to-b");
    expect(subButtonSurfaceClass("flat", true)).not.toContain("gradient");
    expect(subButtonSurfaceClass("flat", false)).not.toContain("gradient");
  });
});

describe("flatAccentClass", () => {
  it("ALT / SHIFT / CLR に単色を返し、それ以外は null", () => {
    expect(flatAccentClass("ALT", false)).toBe("bg-[#c6c200]");
    expect(flatAccentClass("ALT", true)).toBe("bg-[#dd7f00]");
    expect(flatAccentClass("SHIFT", false)).toBe("bg-[#00a014]");
    expect(flatAccentClass("CLR", false)).toBe("bg-[#d50000]");
    expect(flatAccentClass("DEL", false)).toBeNull();
    expect(flatAccentClass(undefined, false)).toBeNull();
  });
});

describe("副ラベルの可読性", () => {
  it("副ラベルは text-sm(14px) 以上で、text-xs(12px) を使わない", () => {
    for (const cls of [
      subLabelClass("orange", true),
      subLabelClass("green", true),
      subLabelClass("orange", false),
      mainSubLabelClass("orange", true),
      mainSubLabelClass("green", false),
    ]) {
      expect(cls).toContain("text-sm");
      expect(cls).not.toContain("text-xs");
      expect(cls).toContain("font-semibold");
    }
  });

  it("未割当てのラベルは薄表示になる", () => {
    expect(subLabelClass("orange", false)).toContain("opacity-50");
    expect(subLabelClass("orange", true)).not.toContain("opacity");
    expect(mainSubLabelClass("green", false)).toContain("opacity-40");
    expect(mainSubLabelClass("green", true)).not.toContain("opacity");
  });
});
