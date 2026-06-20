import { useState } from "react";
import { Mafs, Coordinates, Plot } from "mafs";
import { evaluate } from "mathjs";
import "mafs/core.css";

export default function App() {
  const [equation, setEquation] = useState("x^2");

  // This function safely tries to calculate the math
  const safeEvaluate = (x) => {
    try {
      return evaluate(equation, { x });
    } catch (e) {
      return NaN; // Tells Mafs not to plot if the math is invalid
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Graph Generator</h1>
      <input 
        value={equation} 
        onChange={(e) => setEquation(e.target.value)} 
        placeholder="Enter function (e.g. sin(x))"
        style={{ padding: "10px", width: "300px", fontSize: "16px" }}
      />
      
      <div style={{ marginTop: "20px", height: "500px" }}>
        <Mafs viewBox={{ x: [-5, 5], y: [-5, 5] }}>
          <Coordinates.Cartesian />
          {/* We now use the safe function here */}
          <Plot.OfX y={safeEvaluate} />
        </Mafs>
      </div>
    </div>
  );
}