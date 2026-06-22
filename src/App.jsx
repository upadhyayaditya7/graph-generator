import { useState } from "react";
import { Mafs, Coordinates, Plot } from "mafs";
import { evaluate } from "mathjs";
import "mafs/core.css";

export default function App() {
  const [equation, setEquation] = useState("x^2");
  const [view, setView] = useState({ x: [-5, 5], y: [-5, 5] });

  const changeZoom = (factor) => {
    setView((prev) => {
      // Calculate new range
      const newX = [prev.x[0] * factor, prev.x[1] * factor];
      const newY = [prev.y[0] * factor, prev.y[1] * factor];
      
      // Safety check: Don't allow zoom to break
      if (Math.abs(newX[1] - newX[0]) < 1 || Math.abs(newX[1] - newX[0]) > 500) {
        return prev;
      }
      return { x: newX, y: newY };
    });
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Graph Generator</h1>
      <input 
        value={equation} 
        onChange={(e) => setEquation(e.target.value)} 
        placeholder="Enter function (e.g. sin(x))"
        style={{ marginBottom: "20px", padding: "8px", width: "300px" }}
      />
      
      <div style={{ position: "relative", height: "500px", border: "1px solid #ccc" }}>
        <Mafs viewBox={view} onViewChange={setView}>
          {/* This fixes the overlapping label issue */}
          <Coordinates.Cartesian />
          <Plot.OfX y={(x) => {
            try { return evaluate(equation, { x }); } catch { return NaN; }
          }} />
        </Mafs>

        <div style={{ position: "absolute", top: "10px", right: "10px", display: "flex", flexDirection: "column", gap: "5px" }}>
          <button onClick={() => changeZoom(0.8)}>+</button>
          <button onClick={() => changeZoom(1.2)}>-</button>
          <button onClick={() => setView({ x: [-5, 5], y: [-5, 5] })}>Reset</button>
        </div>
      </div>
    </div>
  );
}