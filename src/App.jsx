import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Mafs, Coordinates, Plot } from "mafs";
import { compile } from "mathjs/number";
import "mafs/core.css";
import "./App.css";

const DEFAULT_VIEW = { x: [-10, 10], y: [-10, 10] };
const MIN_SPAN = 0.02;
const MAX_SPAN = 2000;
const MAX_HISTORY = 5;
const HISTORY_KEY = "graph-generator:history";

const normalize = (text) => text.replace(/\s+/g, "");

function loadHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(HISTORY_KEY));
    if (Array.isArray(raw)) {
      return raw.filter((item) => typeof item === "string").slice(0, MAX_HISTORY);
    }
  } catch {
    // Ignore broken or blocked storage.
  }
  return [];
}

// Pick a "nice" grid step (1, 2 or 5 times a power of 10) for the given span.
function niceSpacing(span) {
  const raw = span / 5;
  const exponent = Math.floor(Math.log10(raw));
  const fraction = raw / 10 ** exponent;
  const nice = fraction < 2 ? 1 : fraction < 5 ? 2 : 5;
  return nice * 10 ** exponent;
}

// Visible bounds when the aspect ratio is kept.
function visibleBounds(view, aspect) {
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

function compileEquation(source) {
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

export default function App() {
  const [equation, setEquation] = useState("x^3");
  const [view, setView] = useState(DEFAULT_VIEW);
  const [history, setHistory] = useState(loadHistory);
  const [aspect, setAspect] = useState(2);
  const graphRef = useRef(null);
  const dragRef = useRef(null);

  const compiled = useMemo(() => compileEquation(equation), [equation]);
  const boundaries = useMemo(() => visibleBounds(view, aspect), [view, aspect]);
  const spacing = useMemo(() => {
    const span = boundaries.x[1] - boundaries.x[0];
    return niceSpacing(span);
  }, [boundaries]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Ignore broken or blocked storage.
    }
  }, [history]);

  // Track the graph size so zoom and pan match what is drawn.
  useEffect(() => {
    const el = graphRef.current;
    if (!el) return;
    const update = () => {
      const { clientWidth, clientHeight } = el;
      if (clientWidth > 0 && clientHeight > 0) {
        setAspect(clientWidth / clientHeight);
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Zoom to the cursor. A native listener is required to stop page scroll.
  useEffect(() => {
    const el = graphRef.current;
    if (!el) return;
    const onWheel = (event) => {
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const factor = event.deltaY > 0 ? 1.1 : 0.9;

      setView((prev) => {
        const bounds = visibleBounds(prev, rect.width / rect.height);
        const width = bounds.x[1] - bounds.x[0];
        const height = bounds.y[1] - bounds.y[0];
        const newWidth = Math.min(MAX_SPAN, Math.max(MIN_SPAN, width * factor));
        const scale = newWidth / width;
        const newHeight = height * scale;

        const fx = (event.clientX - rect.left) / rect.width;
        const fy = 1 - (event.clientY - rect.top) / rect.height;
        const cursorX = bounds.x[0] + fx * width;
        const cursorY = bounds.y[0] + fy * height;

        const x0 = cursorX - fx * newWidth;
        const y0 = cursorY - fy * newHeight;
        return { x: [x0, x0 + newWidth], y: [y0, y0 + newHeight] };
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const changeZoom = (factor) => {
    setView((prev) => {
      const width = prev.x[1] - prev.x[0];
      const height = prev.y[1] - prev.y[0];
      const newWidth = Math.min(MAX_SPAN, Math.max(MIN_SPAN, width * factor));
      const scale = newWidth / width;
      const newHeight = height * scale;
      const cx = (prev.x[0] + prev.x[1]) / 2;
      const cy = (prev.y[0] + prev.y[1]) / 2;
      return {
        x: [cx - newWidth / 2, cx + newWidth / 2],
        y: [cy - newHeight / 2, cy + newHeight / 2],
      };
    });
  };

  const handlePointerDown = (event) => {
    const el = graphRef.current;
    if (!el || event.button !== 0) return;
    el.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      lastX: event.clientX,
      lastY: event.clientY,
      rect: el.getBoundingClientRect(),
      bounds: visibleBounds(view, aspect),
    };
    el.classList.add("graph--dragging");
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.lastX;
    const dy = event.clientY - drag.lastY;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    const width = drag.bounds.x[1] - drag.bounds.x[0];
    const height = drag.bounds.y[1] - drag.bounds.y[0];
    const shiftX = (dx / drag.rect.width) * width;
    const shiftY = (dy / drag.rect.height) * height;

    setView((prev) => {
      const prevWidth = prev.x[1] - prev.x[0];
      const prevHeight = prev.y[1] - prev.y[0];
      const next = visibleBounds(prev, aspect);
      const scale = (next.x[1] - next.x[0]) / width;
      const moveX = shiftX * scale;
      const moveY = shiftY * scale;
      return {
        x: [prev.x[0] - moveX, prev.x[0] - moveX + prevWidth],
        y: [prev.y[0] + moveY, prev.y[0] + moveY + prevHeight],
      };
    });
    drag.bounds = {
      x: [drag.bounds.x[0] - shiftX, drag.bounds.x[1] - shiftX],
      y: [drag.bounds.y[0] + shiftY, drag.bounds.y[1] + shiftY],
    };
  };

  const handlePointerUp = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    graphRef.current?.classList.remove("graph--dragging");
  };

  const addToHistory = () => {
    const trimmed = equation.trim();
    if (!trimmed || compiled.error) return;
    setHistory((prev) => {
      const key = normalize(trimmed);
      const rest = prev.filter((item) => normalize(item) !== key);
      return [trimmed, ...rest].slice(0, MAX_HISTORY);
    });
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") addToHistory();
  };

  const safeEvaluate = useCallback(
    (x) => (compiled.evaluate ? compiled.evaluate(x) : NaN),
    [compiled],
  );

  const formatTick = (n) =>
    Math.abs(n % spacing) < spacing * 0.4
      ? n.toLocaleString(undefined, { maximumFractionDigits: 4 })
      : null;

  return (
    <main className="app">
      <h1>Graph Generator</h1>

      <div className="controls">
        <label className="sr-only" htmlFor="equation">
          Function of x
        </label>
        <input
          id="equation"
          className="controls__input"
          value={equation}
          onChange={(event) => setEquation(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter function (e.g. x^2) and press Enter"
          aria-invalid={Boolean(compiled.error)}
          aria-describedby={compiled.error ? "equation-error" : undefined}
          spellCheck={false}
          autoComplete="off"
        />
        <div className="controls__buttons">
          <button type="button" onClick={() => changeZoom(0.8)}>
            Zoom In
          </button>
          <button type="button" onClick={() => changeZoom(1.2)}>
            Zoom Out
          </button>
          <button type="button" onClick={() => setView(DEFAULT_VIEW)}>
            Reset
          </button>
        </div>
      </div>

      {compiled.error ? (
        <p id="equation-error" className="error" role="alert">
          {compiled.error}
        </p>
      ) : (
        <div className="history" aria-label="Equation history">
          {history.map((item) => (
            <button
              key={item}
              type="button"
              className="history__item"
              onClick={() => setEquation(item)}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      <div
        ref={graphRef}
        className="graph"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="img"
        aria-label={`Graph of y = ${equation}`}
      >
        <Mafs viewBox={view} preserveAspectRatio="contain">
          <Coordinates.Cartesian
            xAxis={{ lines: spacing, labels: formatTick }}
            yAxis={{ lines: spacing, labels: formatTick }}
          />
          {!compiled.error && <Plot.OfX y={safeEvaluate} weight={2} />}
        </Mafs>
      </div>

      <p className="hint">Drag to move. Scroll to zoom.</p>
    </main>
  );
}
