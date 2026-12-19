import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

// The background is anchored to the right edge. Work in the coordinates
// of the original panorama so the snow follows the paws at every crop.
function animateSlope(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ctx = context;
  let width = 0, height = 0, frame = 0, previous = 0, elapsed = 0;
  let visible = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const flakes = Array.from({length: 125}, () => ({
    phase: Math.random(), distance: Math.random(), speed: .6 + Math.random() * 1.3,
    size: .5 + Math.random() ** 3 * 2.5,
  }));

  function draw(time: number) {
    frame = requestAnimationFrame(draw);
    if (time - previous < 1000 / 45) return;
    elapsed += Math.min(50, time - previous) / 1000;
    previous = time;
    ctx.clearRect(0, 0, width, height);
    const light = document.documentElement.dataset.theme === "light";
    const slope = width >= 1792 ? width * .9 / 1984 : height / 794;
    const origin = width - 1984 * slope;
    ctx.save();
    ctx.translate(origin, (height - slope * 794) / 2);
    ctx.scale(slope, slope);
    ctx.lineCap = "round";
    for (const [i, f] of flakes.entries()) {
      const snow = i < 82;
      const t = (elapsed * f.speed * (snow ? .85 : .46) + f.phase) % 1;
      // Snow is kicked up and falls back down. The distant wind moves
      // parallel to the slope, faster in the foreground.
      const x = snow ? (i % 2 ? 1850 : 1040) - t * (340 + f.distance * 490) : 2100 - t * 1480;
      const y = snow
        ? 565 + (1850 - x) * .18 - 4 * t * (1 - t) * (18 + f.distance * 128)
        : f.distance * 730 + t * 153 - 42;
      if (!snow && y > 210 && y < 535 && x > 1060) continue;
      const length = snow ? f.size * 4 : f.size * 74;
      ctx.globalAlpha = Math.sin(t * Math.PI) * (snow ? .85 : .51);
      ctx.strokeStyle = i % 7 === 0 ? "#ff932e" : snow || light ? "#ffffff" : "#81f5ff";
      ctx.lineWidth = snow ? f.size * 1.6 : f.size;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + length, y - length * (snow ? .18 + (t - .5) * f.distance : .104));
      ctx.stroke();
    }
    // Short pulses along the painted tracks below the fox.
    for (let lane = 0; lane < 5; lane++) {
      const t = (elapsed * (.73 + lane * .08) + lane * .37) % 1;
      const x = 1860 - t * 1480;
      const y = 555 + (1850 - x) * .165 + (lane - 2) * 17;
      const trail = ctx.createLinearGradient(x, y, x + 310, y - 51);
      trail.addColorStop(0, light ? "#fff" : "#dfffff");
      trail.addColorStop(.13, lane % 2 ? "#ff962f" : "#22eeff");
      trail.addColorStop(1, lane % 2 ? "#ff902000" : "#05edff00");
      ctx.globalAlpha = .87 * Math.sin(t * Math.PI);
      ctx.strokeStyle = trail;
      ctx.lineWidth = 2 + lane % 3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 140, y - 35, x + 310, y - 51);
      ctx.stroke();
    }
    ctx.restore();
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (reduced.matches) ctx.clearRect(0, 0, width, height);
    else if (visible && !document.hidden) {
      previous = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }
  const resize = new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  });
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  resize.observe(canvas);
  viewport.observe(canvas);
  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    viewport.disconnect();
    reduced.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
  };
}

export function Aurora() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!paused && ref.current) return animateSlope(ref.current);
  }, [paused]);
  return (
    <div className={paused ? "sky paused" : "sky"}>
      <canvas ref={ref} aria-hidden="true" />
      <button type="button" onClick={() => setPaused(!paused)}
        aria-label={paused ? "Resume animation" : "Pause animation"}>
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </div>
  );
}
