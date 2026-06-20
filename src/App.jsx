import { useEffect, useRef } from 'react';

function App() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Set canvas background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Simple axes drawing logic
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    
    // Y-Axis
    ctx.beginPath();
    ctx.moveTo(250, 0);
    ctx.lineTo(250, 500);
    ctx.stroke();

    // X-Axis
    ctx.beginPath();
    ctx.moveTo(0, 250);
    ctx.lineTo(500, 250);
    ctx.stroke();
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      width={500}  
      height={500} 
      style={{ border: '2px solid #333', display: 'block', margin: '20px auto' }} 
    />
  );
}

export default App;