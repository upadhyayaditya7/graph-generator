import { compile } from "mathjs/number";

export const DEFAULT_VIEW = { x: [-10, 10], y: [-10, 10] };
export const MIN_SPAN = 0.02;
export const MAX_SPAN = 2000;
export const MAX_HISTORY = 5;

// Compare equations without caring about spaces.
export function normalizeEquation(text) {
  return text.replace(/\s+/g, "");
}

// Pick a "nice" grid step (1, 2 or 5 times a power of 10) for the given span.
export function niceSpacing(span) {
  const raw = span / 5;
  const exponent = Math.floor(Math.log10(raw));
  const fraction = raw / 10 ** exponent;
  const nice = fraction < 2 ? 1 : fraction < 5 ? 2 : 5;
  return nice * 10 ** exponent;
}

// Visible bounds when the aspect ratio is kept.
export function visibleBounds(view, aspect) {
  const [x0, x1] = view.x;
  const [y0, y1] = view.y;
  const width = x1 - x0;
  const height = y1 - y0;
  if (width / height > aspect) {
    const fitted = width / aspect;
    const cy = (y0 + y1) / 2;
    return { x: [x0, x1], y: [cy - fitted / 2, cy + fitted / 2] };
  }
  const fitted = height * aspect;
  const cx = (x0 + x1) / 2;
  return { x: [cx - fitted / 2, cx + fitted / 2], y: [y0, y1] };
}

// Compile an equation once. Return an evaluate(x) function or an error message.
export function compileEquation(source) {
  const trimmed = source.trim();
  if (!trimmed) return { error: "Enter a function, for example x^2." };
  let expr;
  try {
    expr = compile(trimmed);
  } catch (err) {
    return { error: `Cannot read the equation: ${err.message}` };
  }

  let test;
  try {
    test = expr.evaluate({ x: 0 });
  } catch (err) {
    return { error: `Cannot evaluate the equation: ${err.message}` };
  }
  const isComplex = test && typeof test === "object" && "re" in test && "im" in test;
  if (typeof test !== "number" && !isComplex) {
    return { error: "The equation must return a real number." };
  }

  return {
    evaluate(x) {
      try {
        const value = expr.evaluate({ x });
        return typeof value === "number" && Number.isFinite(value) ? value : NaN;
      } catch {
        return NaN;
      }
    },
  };
}

// Add an equation to the front of history. Skip duplicates, ignoring spaces.
export function addToHistory(history, equation) {
  const trimmed = equation.trim();
  if (!trimmed) return history;
  const key = normalizeEquation(trimmed);
  const rest = history.filter((item) => normalizeEquation(item) !== key);
  return [trimmed, ...rest].slice(0, MAX_HISTORY);
}

// Keep only valid string entries from loaded history data.
export function sanitizeHistory(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item) => typeof item === "string").slice(0, MAX_HISTORY);
}
