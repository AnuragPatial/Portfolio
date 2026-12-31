import { useEffect, useRef } from "react";

// One continuous field behind the gallery, sampled in scroll space so it
// reverses with the camera. Only the charge and small ripples drift at rest.
export default function Lightning() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      last = 0,
      visible = false;
    function paint(now: number) {
      frame = requestAnimationFrame(paint);
      if (now - last < 32) return;
      last = now;
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      const top = canvas.parentElement!.getBoundingClientRect().top;
      if (top > -0.2 * h && innerHeight > 520) return;
      const ratio = Math.min(devicePixelRatio, w <= 820 ? 1.15 : 1.5, 1800 / Math.max(w, h));
      const width = Math.round(w * ratio),
        height = Math.round(h * ratio);
      if (!width || !height) return;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      const travel = -top / h;
      const t = now * 0.00042 + travel * 2.2;
      const amp = Math.min(w, h);
      const c = ctx!;
      c.clearRect(0, 0, w, h);
      c.globalCompositeOperation = "lighter";
      for (const side of [-1, 1]) {
        const phase = t + side * 1.7;
        const pulse = 0.5 + 0.46 * Math.sin(phase * 1.27);
        const color = c.createLinearGradient(0, 0, 0, h);
        color.addColorStop(0, "#b44b21");
        color.addColorStop(pulse * 0.83, "#f88c44");
        color.addColorStop(pulse, "#fff0c6");
        color.addColorStop(pulse + 0.16 * (1 - pulse), "#ff9c52");
        color.addColorStop(1, "#934124");
        c.strokeStyle = color;
        for (let strand = -3; strand <= 3; strand++) {
          const path = new Path2D();
          for (let y = -8; y <= h + 8; y += w <= 820 ? 6 : 4) {
            const u = y / h;
            const wave =
              0.17 +
              0.14 * Math.sin(5 * u + phase) +
              0.075 * Math.sin(10 * u - phase * 0.63);
            const spread = strand * 0.017 * Math.sin(11 * u + phase * 0.7);
            const jitter =
              0.009 * Math.sin(47 * u + t + strand) +
              0.005 * Math.sin(126 * u - t * 3 + strand) +
              0.003 * Math.sin(371 * u + phase);
            const x =
              (side < 0 ? 0 : w) - side * amp * (wave + spread + jitter);
            path.lineTo(x, y);
          }
          if (!strand) {
            for (const size of [58, 24, 9, 3]) {
              c.lineWidth = size;
              c.globalAlpha = 0.17 / Math.sqrt(size);
              c.stroke(path);
            }
          }
          c.lineWidth = strand ? 0.75 : 1.35;
          c.globalAlpha = strand ? 0.23 : 0.88;
          c.stroke(path);
        }
      }
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (visible && !reduced.matches && !document.hidden)
        frame = requestAnimationFrame(paint);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return (
    <div className="electricField" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
