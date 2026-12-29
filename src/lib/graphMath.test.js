import { describe, expect, it } from "vitest";
import {
  addToHistory,
  compileEquation,
  DEFAULT_VIEW,
  MAX_HISTORY,
  niceSpacing,
  normalizeEquation,
  sanitizeHistory,
  visibleBounds,
} from "./graphMath.js";

describe("niceSpacing", () => {
  it("picks steps from 1, 2 and 5 times a power of ten", () => {
    expect(niceSpacing(20)).toBe(2);
    expect(niceSpacing(100)).toBe(20);
    expect(niceSpacing(200)).toBe(20);
    expect(niceSpacing(1)).toBe(0.2);
  });

  it("handles very small and very large spans", () => {
    expect(niceSpacing(0.01)).toBeCloseTo(0.002, 10);
    expect(niceSpacing(1e6)).toBe(200000);
  });

  it("always returns a positive number", () => {
    for (const span of [0.05, 0.5, 3, 7, 45, 999]) {
      expect(niceSpacing(span)).toBeGreaterThan(0);
    }
  });
});

describe("visibleBounds", () => {
  it("keeps the view when it already fits the aspect ratio", () => {
    const view = { x: [-10, 10], y: [-10, 10] };
    expect(visibleBounds(view, 1)).toEqual(view);
  });

  it("widens the x range on a wide viewport and keeps the center", () => {
    const view = { x: [0, 10], y: [-5, 5] };
    const bounds = visibleBounds(view, 2);
    expect(bounds.x).toEqual([-5, 15]);
    expect(bounds.y).toEqual([-5, 5]);
  });

  it("widens the x range for the default view on a wide viewport", () => {
    const bounds = visibleBounds(DEFAULT_VIEW, 2);
    expect(bounds.x).toEqual([-20, 20]);
    expect(bounds.y).toEqual([-10, 10]);
  });

  it("widens the y range on a tall viewport and keeps the center", () => {
    const view = { x: [90, 110], y: [0, 10] };
    const bounds = visibleBounds(view, 0.5);
    expect(bounds.x).toEqual([90, 110]);
    expect(bounds.y).toEqual([-15, 25]);
  });
});

describe("compileEquation", () => {
  it("evaluates a valid function", () => {
    const result = compileEquation("x^2");
    expect(result.error).toBeUndefined();
    expect(result.evaluate(3)).toBe(9);
    expect(result.evaluate(-2)).toBe(4);
  });

  it("handles functions such as sin and constants", () => {
    expect(compileEquation("sin(x)").evaluate(0)).toBe(0);
    expect(compileEquation("pi").evaluate(5)).toBeCloseTo(Math.PI, 10);
  });

  it("rejects an empty equation", () => {
    expect(compileEquation("   ").error).toBe("Enter a function, for example x^2.");
  });

  it("reports a read error for a syntax error", () => {
    const result = compileEquation("x^^");
    expect(result.error).toMatch(/^Cannot read the equation:/);
    expect(result.evaluate).toBeUndefined();
  });

  it("reports an evaluate error for an unknown symbol", () => {
    const result = compileEquation("y + 1");
    expect(result.error).toMatch(/^Cannot evaluate the equation:/);
  });

  it("rejects an equation that does not return a number", () => {
    expect(compileEquation("x > 2").error).toBe("The equation must return a real number.");
  });

  it("returns NaN for non-finite and complex values", () => {
    const result = compileEquation("sqrt(x)");
    expect(result.error).toBeUndefined();
    expect(result.evaluate(4)).toBe(2);
    expect(Number.isNaN(result.evaluate(-1))).toBe(true);
    expect(Number.isNaN(compileEquation("1/x").evaluate(0))).toBe(true);
  });
});

describe("normalizeEquation and addToHistory", () => {
  it("ignores spaces when comparing", () => {
    expect(normalizeEquation(" x ^ 2 + 1 ")).toBe("x^2+1");
    expect(normalizeEquation("sin(x)")).toBe("sin(x)");
  });

  it("adds the new equation to the front", () => {
    expect(addToHistory(["x^2"], "sin(x)")).toEqual(["sin(x)", "x^2"]);
  });

  it("trims the equation before adding", () => {
    expect(addToHistory([], "  x^3  ")).toEqual(["x^3"]);
  });

  it("does not add the same equation twice, even with spaces", () => {
    const history = addToHistory(["x^2", "sin(x)"], "x ^ 2");
    expect(history).toEqual(["x ^ 2", "sin(x)"]);
  });

  it("keeps only the newest five equations", () => {
    let history = [];
    for (const eq of ["a", "b", "c", "d", "e", "f"]) {
      history = addToHistory(history, eq);
    }
    expect(history).toHaveLength(MAX_HISTORY);
    expect(history).toEqual(["f", "e", "d", "c", "b"]);
  });

  it("ignores empty input", () => {
    const history = ["x^2"];
    expect(addToHistory(history, "   ")).toBe(history);
  });
});

describe("sanitizeHistory", () => {
  it("returns an empty list for bad data", () => {
    expect(sanitizeHistory(null)).toEqual([]);
    expect(sanitizeHistory({ a: 1 })).toEqual([]);
  });

  it("keeps only strings and limits the length", () => {
    expect(sanitizeHistory(["x", 5, null, "sin(x)", "a", "b", "c", "d"])).toEqual([
      "x",
      "sin(x)",
      "a",
      "b",
      "c",
    ]);
  });

  it("still accepts the default view as a valid shape", () => {
    expect(DEFAULT_VIEW.x).toEqual([-10, 10]);
  });
});
