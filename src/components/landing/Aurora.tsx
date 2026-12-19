import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

// Draw the stars once per size. Only the composited layers move.
function paint(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (ctx) drawStars(canvas, ctx);
}

function drawStars(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const scale = Math.min(window.devicePixelRatio, 2, 2560 / w);
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  ctx.scale(scale, scale);

  let seed = 82;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < w * 0.72; i++) {
    const x = random() * w;
    const y = random() * h;
    const r = 0.25 + Math.pow(random(), 5) * 1.2;
    ctx.fillStyle = "rgba(195,205,255," + (random() * 0.65 + 0.1) + ")";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (r > 1.42) {
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 12);
      glow.addColorStop(0, "#849aff52");
      glow.addColorStop(1, "#6575ff00");
      ctx.fillStyle = glow;
      ctx.fillRect(x - 12, y - 12, 24, 24);
    }
  }

}

export function Aurora() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => paint(canvas));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={paused ? "sky paused" : "sky"}>
      <canvas ref={ref} aria-hidden="true" />
      <i /><i /><i />
      <button type="button" onClick={() => setPaused(!paused)}
        aria-label={paused ? "Resume animation" : "Pause animation"}>
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </div>
  );
}
