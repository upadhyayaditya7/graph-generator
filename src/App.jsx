import { useState } from "react";
import { Mafs, Coordinates, Plot } from "mafs"; 
import { evaluate } from "mathjs";
import "mafs/core.css";

export default function App() {
  const [equation, setEquation] = useState("x^3");
  const [view, setView] = useState({ x: [-10, 10], y: [-10, 10] });
  const [history, setHistory] = useState([]); // New History State

  const width = Math.abs(view.x[1] - view.x[0]);
  const exponent = Math.floor(Math.log10(width / 5));
  const fraction = width / 5 / Math.pow(10, exponent);
  const spacing = Math.max(0.000001, (fraction < 2 ? 1 : fraction < 5 ? 2 : 5) * Math.pow(10, exponent));

  // New Logic: Add to history on Enter key
  const handleEquationSubmit = (e) => {
    if (e.key === 'Enter' && equation && !history.includes(equation)) {
      setHistory((prev) => [equation, ...prev].slice(0, 5));
    }
  };

  const changeZoom = (factor) => {
    setView((prev) => {
      const newWidth = Math.max(0.01, (prev.x[1] - prev.x[0]) * factor);
      const newHeight = Math.max(0.01, (prev.y[1] - prev.y[0]) * factor);
      const centerX = (prev.x[0] + prev.x[1]) / 2;
      const centerY = (prev.y[0] + prev.y[1]) / 2;
      return {
        x: [centerX - newWidth / 2, centerX + newWidth / 2],
        y: [centerY - newHeight / 2, centerY + newHeight / 2],
      };
    });
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 1.1 : 0.9;
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * width + view.x[0];
    const mouseY = (1 - (e.clientY - rect.top) / rect.height) * Math.abs(view.y[1] - view.y[0]) + view.y[0];

    setView((prev) => {
      const newWidth = Math.max(0.01, (prev.x[1] - prev.x[0]) * factor);
      const newHeight = Math.max(0.01, (prev.y[1] - prev.y[0]) * factor);
      if (isNaN(newWidth) || isNaN(newHeight)) return prev;

      const dx = (mouseX - prev.x[0]) * (1 - factor);
      const dy = (mouseY - prev.y[0]) * (1 - factor);
      return {
        x: [prev.x[0] + dx, prev.x[0] + dx + newWidth],
        y: [prev.y[0] + dy, prev.y[0] + dy + newHeight],
      };
    });
  };

  const safeEvaluate = (x) => {
    try {
      const val = evaluate(equation, { x });
      return isFinite(val) ? val : NaN;
    } catch { return NaN; }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Graph Generator</h1>
      <input 
        value={equation} 
        onChange={(e) => setEquation(e.target.value)} 
        onKeyDown={handleEquationSubmit}
        placeholder="Enter function (e.g. x^2) and press Enter"
        style={{ marginBottom: "10px", padding: "10px", width: "300px" }}
      />
      
      {/* New UI: History Buttons */}
      <div style={{ marginBottom: "20px" }}>
        {history.map((eq, i) => (
          <button 
            key={i} 
            onClick={() => setEquation(eq)}
            style={{ marginRight: "5px", fontSize: "12px", cursor: "pointer" }}
          >
            {eq}
          </button>
        ))}
      </div>
      
      <div 
        onWheel={handleWheel}
        style={{ position: "relative", height: "500px", border: "1px solid #ccc", cursor: "crosshair" }}
      >
        <Mafs viewBox={view} preserveAspectRatio={false}>
          <Coordinates.Cartesian
            xAxis={{ 
              lines: spacing, 
              labels: (n) => (Math.abs(n % spacing) < spacing * 0.4 ? n.toLocaleString(undefined, { maximumFractionDigits: 4 }) : null) 
            }}
            yAxis={{ 
              lines: spacing, 
              labels: (n) => (Math.abs(n % spacing) < spacing * 0.4 ? n.toLocaleString(undefined, { maximumFractionDigits: 4 }) : null) 
            }}
          />
          <Plot.OfX y={safeEvaluate} weight={2} />
        </Mafs>

        <div style={{ position: "absolute", top: "10px", right: "10px", display: "flex", flexDirection: "column", gap: "5px" }}>
          <button onClick={() => changeZoom(0.8)}>Zoom In</button>
          <button onClick={() => changeZoom(1.2)}>Zoom Out</button>
          <button onClick={() => setView({ x: [-10, 10], y: [-10, 10] })}>Reset</button>
        </div>
      </div>
    </div>
  );
}