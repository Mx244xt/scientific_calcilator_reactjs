// @ts-nocheck -- ファイル内容を検証するテストのため Node 型定義なしで fs を使う
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

describe("PWA 基本構成", () => {
  it("manifest に standalone 表示とアイコンと scope がある", () => {
    const manifest = JSON.parse(
      readFileSync("public/manifest.json", "utf-8")
    );
    expect(manifest.display).toBe("standalone");
    expect(manifest.start_url).toBeTruthy();
    expect(manifest.scope).toBe("/");
    expect(manifest.icons.some((i: { sizes: string }) => i.sizes === "512x512")).toBe(true);
    expect(manifest.icons.some((i: { sizes: string }) => i.sizes === "192x192")).toBe(true);
  });
  it("Service Worker がキャッシュと fetch ハンドラを持つ", () => {
    const sw = readFileSync("public/sw.js", "utf-8");
    expect(sw).toContain("scientific-calculator-v1");
    expect(sw).toContain('addEventListener("fetch"');
    expect(sw).toContain('addEventListener("install"');
  });
});
