import { describe, expect, it } from "vite-plus/test";
import {
  AXES,
  CATEGORIES,
  INSTALL_TABS,
  MAKE_PRESETS,
  RECIPE_DEMOS,
  TOTAL_DESIGNS,
  VALIDATION,
} from "../data/site";
import { highlightJson } from "../lib/json";

describe("earshot 页面数据", () => {
  it("目录合计为 922 个设计，共 11 组", () => {
    expect(CATEGORIES).toHaveLength(11);
    expect(TOTAL_DESIGNS).toBe(922);
  });

  it("每组数量、示例与颜色都齐全", () => {
    for (const c of CATEGORIES) {
      expect(c.count).toBeGreaterThan(0);
      expect(c.examples.length).toBeGreaterThan(0);
      expect(c.color).toMatch(/^#[0-9a-f]{6}$/i);
      expect(c.id).toBeTruthy();
    }
  });

  it("八个感受轴与 request 示例一致", () => {
    expect(AXES.map((a) => a.en)).toEqual([
      "bright",
      "hard",
      "ring",
      "size",
      "space",
      "width",
      "energy",
      "motion",
    ]);
  });

  it("演示数据的结构完整", () => {
    expect(MAKE_PRESETS.length).toBe(6);
    expect(new Set(MAKE_PRESETS.map((p) => p.id)).size).toBe(6);
    expect(RECIPE_DEMOS.map((r) => r.id)).toEqual(["car_crash", "tin_roof_rain", "car_passing"]);
    for (const r of RECIPE_DEMOS) {
      for (const layer of r.layers) {
        expect(layer.end).toBeLessThanOrEqual(r.duration);
        expect(layer.start).toBeGreaterThanOrEqual(0);
        expect(layer.end).toBeGreaterThan(layer.start);
      }
    }
    expect(INSTALL_TABS.length).toBe(6);
    expect(VALIDATION.length).toBe(7);
  });

  it("JSON 高亮保留原文结构且转义 HTML", () => {
    const html = highlightJson('{"a": 1, "b": "<x>"}');
    expect(html).toContain("&lt;x&gt;");
    expect(html).not.toContain("<x>");
  });
});
