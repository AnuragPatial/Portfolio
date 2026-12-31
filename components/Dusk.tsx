import { useEffect, useRef, useState } from "react";
import { ArrowDown, MapPin } from "lucide-react";

function Wind() {
  const audio = useRef<AudioContext | null>(null);
  const [on, setOn] = useState(false);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  async function toggle() {
    if (!audio.current) {
      const ctx = (audio.current = new AudioContext());
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        gain = ctx.createGain();
      noise.buffer = buffer;
      noise.loop = true;
      filter.frequency.value = 430;
      const breeze = ctx.createOscillator(),
        depth = ctx.createGain();
      breeze.frequency.value = 0.13;
      depth.gain.value = 150;
      breeze.connect(depth).connect(filter.frequency);
      breeze.start();
      gain.gain.value = 0.105;
      noise.connect(filter).connect(gain).connect(ctx.destination);
      noise.start();
    }
    if (on) await audio.current.suspend();
    else await audio.current.resume();
    setOn(!on);
  }
  return (
    <button onClick={toggle} aria-pressed={on} aria-label="Wind sound">
      <svg
        width="25"
        height="22"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        aria-hidden="true"
      >
        {[4, 10, 16, 8, 13, 6].map((h, i) => (
          <path key={i} d={`M${2 + i * 4} ${11 - h / 2}v${h}`} />
        ))}
      </svg>
      Sound {on ? "on" : "off"}
    </button>
  );
}

export default function Dusk() {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current!,
      scene = el.firstElementChild as HTMLElement;
    const canvas = el.querySelector("canvas")!,
      ctx = canvas.getContext("2d");
    const reduced = matchMedia(
      "(prefers-reduced-motion: reduce), (max-height: 520px)",
    );
    let frame = 0,
      last = 0,
      w = 0,
      h = 0,
      p = 0,
      pan = 0;
    const blades = Array.from({ length: 950 }, () => [
      Math.random(),
      Math.random(),
      Math.random(),
    ]);
    function draw(time: number) {
      if (!ctx || reduced.matches || p >= 0.78) {
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(draw);
      if (time - last < 32) return;
      last = time;
      const t = time / 1000;
      ctx.clearRect(0, 0, w, h);
      // Project a windblown meadow through a forward-moving camera.
      for (const [u, v, r] of blades) {
        const z = 1 + v * 0.65 - p * 0.85;
        const x = w * (0.5 + (u * 1.8 - 0.9 + pan * 0.025) / z),
          y = h * (0.45 + 0.67 / z);
        const length = (h * (0.03 + r * 0.14)) / z;
        const bend = length * (0.47 + 0.15 * Math.sin(t * 1.7 + u * 19 + v));
        ctx.strokeStyle =
          r > 0.92 ? "rgba(245,155,74,.36)" : "rgba(12,10,9,.7)";
        ctx.lineWidth = 1.6 / z;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(
          x + bend * 0.2,
          y - length * 0.65,
          x + bend,
          y - length,
        );
        ctx.stroke();
      }
      // Small flock above the distant ridge.
      ctx.strokeStyle = "#211b19";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 7; i++) {
        const x = w * (((0.34 + t * 0.009) % 1.3) - 0.15 + i * 0.022),
          y = h * (0.34 + 0.022 * Math.sin(i * 7 + t * 0.3) + 0.01 * i);
        const span = 3 + (i % 4),
          rise = span * (0.35 + 0.45 * Math.sin(t * 3 + i));
        ctx.beginPath();
        ctx.moveTo(x - span, y - rise);
        ctx.lineTo(x, y);
        ctx.lineTo(x + span, y - rise);
        ctx.stroke();
      }
    }
    let camera = 0,
      goal = 0,
      previous = 0;
    const backdrop = scene.querySelector<HTMLImageElement>(".range")!;
    let gate = 0.832;
    const foot = scene.querySelector<HTMLElement>(".skyFoot")!;
    function update() {
      goal = reduced.matches
        ? 0
        : Math.min(
            1,
            Math.max(
              0,
              -el.getBoundingClientRect().top /
                Math.max(1, el.offsetHeight - h),
            ),
          );
      if (!camera && goal !== p) camera = requestAnimationFrame(move);
    }
    function move(now: number) {
      const dt = previous ? Math.min(now - previous, 50) : 16;
      previous = now;
      p += (goal - p) * (1 - Math.exp(-dt / 75));
      if (Math.abs(goal - p) < 0.001 || reduced.matches) {
        p = goal;
        camera = 0;
        previous = 0;
      } else camera = requestAnimationFrame(move);

      const top = el.getBoundingClientRect().top;
      const reveal = Math.min(1, Math.max(0, (p - 0.44) / 0.34));
      // Pan to the doorway without exposing the right edge of the photograph.
      const approach = Math.min(
        1,
        4.5 * p * p * Math.min(0.68, (1 - gate) / (gate - 0.5)),
      );
      scene.style.setProperty("--zoom", String(1 + 4.5 * p * p));
      scene.style.setProperty("--approach", String(approach));
      scene.style.setProperty(
        "--pan-to-gate",
        (50 - gate * 100) * approach + "%",
      );
      scene.style.setProperty("--controls", String(Math.max(0, 1 - p * 3)));
      foot.inert = p > 0.33;
      scene.style.setProperty("--fade", String(Math.max(0, 1 - p * 3)));
      scene.style.setProperty("--reveal", String(reveal));
      scene.style.setProperty("--progress", String(p));
      const counter = scene.querySelector(".journey span");
      if (counter)
        counter.textContent = p < 0.33 ? "01" : p < 0.67 ? "02" : "03";
      if (!frame && top <= innerHeight && p < 0.78 && !reduced.matches)
        frame = requestAnimationFrame(draw);
    }
    function resize() {
      canvas.width = w = scene.clientWidth;
      canvas.height = h = scene.clientHeight;
      const crop = Math.max(0, (backdrop.clientHeight * (1672 / 941)) / w - 1);
      const alignment = w <= 700 ? 0.86 : 0.76;
      gate = Math.max(0.55, Math.min(0.96, 0.832 + (0.832 - alignment) * crop));
      backdrop.style.transformOrigin = gate * 100 + "% 40%";
      update();
      if (!camera) move(performance.now());
    }
    function pointer(e: PointerEvent) {
      pan = e.clientX / w - 0.5;
      scene.style.setProperty("--pan", pan * 3 + "px");
    }
    resize();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", resize);
    reduced.addEventListener("change", resize);
    scene.addEventListener("pointermove", pointer);
    return () => {
      cancelAnimationFrame(camera);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", resize);
      reduced.removeEventListener("change", resize);
      scene.removeEventListener("pointermove", pointer);
    };
  }, []);
  return (
    <div className="duskTrack" ref={track}>
      <div className="dusk">
        <img className="range" src="/dusk.webp" alt="" fetchPriority="high" />
        <canvas aria-hidden="true" />
        <div className="arrival">
          <div className="role">
            Full-stack Developer
            <span>
              <MapPin size={15} />
              Mohali, India
            </span>
          </div>
          <h1>Anurag Patial</h1>
        </div>
        <div className="projectGate" aria-hidden="true" />
        <div className="skyFoot">
          <a href="#work">
            <ArrowDown size={18} />
            Scroll to explore
          </a>
          <div className="journey" aria-hidden="true">
            <span>01</span> <i /> 03
          </div>
          <Wind />
        </div>
      </div>
    </div>
  );
}
