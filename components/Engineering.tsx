import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ArrowDown, Pause, Play } from "lucide-react";
import "./engineering.css";

const chapters = [
  {
    name: "Frontend",
    title: "Engineering",
    accent: "in motion.",
    copy: "For Synergy LGSF, I used Three.js to turn molten steel into a structural beam as you scroll.",
    label: "Experience Synergy LGSF",
    href: "https://synergy-lgsf-lemon.vercel.app/",
    image: "synergy",
  },
  {
    name: "Integration",
    title: "From plans",
    accent: "to a quote.",
    copy: "The quote form checks the project details, sends them through Web3Forms and tells the visitor whether the request went through.",
    label: "View the form code",
    href: "https://github.com/AnuragPatial/LGSF/blob/main/src/components/ContactView.tsx",
    image: "quote",
  },
  {
    name: "Data",
    title: "Built to",
    accent: "remember.",
    copy: "FocusGuard keeps app limits and preferences on your Android device. Room and DataStore let those rules work offline.",
    label: "Explore FocusGuard",
    href: "https://github.com/AnuragPatial/FocusGuard",
  },
  {
    name: "Automation",
    title: "One inquiry.",
    accent: "Three steps.",
    copy: "In this workflow demo, an inquiry gets qualified, added to a CRM and scheduled for follow-up.",
    label: "Run the workflow",
    href: "#workflow",
  },
];
const stops = [0, 0.245, 0.425, 0.605, 0.785];
const clamp = (x: number) => Math.max(0, Math.min(1, x));

// A deterministic sky and three distant ridges remain visible without WebGL.
function landscape(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d");
  if (!c) return;
  let seed = 43;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const w = (canvas.width = 1800),
    h = (canvas.height = 1000);
  for (let i = 0; i < 1900; i++) {
    const x = random() * w,
      y = random() * h * 0.87;
    c.fillStyle = "rgba(233,242,255," + (random() ** 3 * 0.78 + 0.12) + ")";
    c.beginPath();
    c.arc(x, y, 0.4 + random() ** 6 * 1.35, 0, Math.PI * 2);
    c.fill();
  }
  for (let j = 0; j < 3; j++) {
    const ridge = (a: number, b: number, start: number, end: number) => {
      if (b - a <= 1) {
        c.lineTo(b, end);
        return;
      }
      const mid = (start + end) / 2 + (random() - 0.5) * Math.pow(b - a, 0.72);
      ridge(a, (a + b) / 2, start, mid);
      ridge((a + b) / 2, b, mid, end);
    };
    c.beginPath();
    c.moveTo(0, h);
    const base = 793 + j * 63;
    c.lineTo(0, base);
    for (let i = 0; i < 9; i++) {
      const height = (k: number) =>
        base + Math.sin(k * 2.3 + j) * 34 + Math.sin(k * 0.8) * 24;
      ridge(i * 200, (i + 1) * 200, height(i), height(i + 1));
    }
    c.lineTo(w, h);
    c.fillStyle = ["#111d2aba", "#0a111cee", "#06090e"][j];
    c.fill();
  }
}

export default function Engineering() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  function jump(i: number) {
    const el = root.current!;
    const top = el.getBoundingClientRect().top + scrollY;
    window.scrollTo({
      top:
        top + stops[i] * (el.offsetHeight - el.firstElementChild!.clientHeight),
      behavior: "smooth",
    });
  }
  useEffect(() => {
    const section = root.current!,
      stage = section.firstElementChild as HTMLElement;
    const list = document.querySelector<HTMLElement>("#work .storyList")!;
    const canvas = stage.querySelector<HTMLCanvasElement>(".meteorCanvas")!;
    landscape(stage.querySelector<HTMLCanvasElement>(".ridges")!);
    const staticView = matchMedia(
      "(prefers-reduced-motion: reduce), (max-height: 550px)",
    );
    let sky: ReturnType<typeof import("./meteorSky").createSky> | undefined;
    let visible = false,
      disposed = false,
      loading = false,
      frame = 0,
      last = 0,
      time = 0,
      p = -2,
      x = 0,
      y = 0,
      px = 0,
      py = 0;
    function request() {
      if (visible && !document.hidden && !staticView.matches && !frame)
        frame = requestAnimationFrame(tick);
    }
    function tick(now: number) {
      frame = 0;
      const dt = Math.min(60, now - last);
      last = now;
      // One pinned viewport before the Engineering anchor belongs to both scenes.
      const top = section.getBoundingClientRect().top;
      const height = stage.clientHeight;
      const target = top > 0 ? -clamp(top / height) : clamp(-top / (section.offsetHeight - height));
      p =
        p === -2 || Math.abs(target - p) < 0.0003
          ? target
          : p + (target - p) * (1 - Math.exp(-dt / 68));
      const dissolve = (start: number, end: number) => {
        const t = clamp((1 + p - start) / (end - start));
        return t * t * (3 - 2 * t);
      };
      const exit = dissolve(0, 0.49);
      const entry = dissolve(0.12, 0.82);
      const reveal = dissolve(0.53, 1);
      list.style.setProperty("--exit", String(exit));
      if (list.inert !== (exit > 0.6)) list.inert = exit > 0.6;
      stage.inert = reveal < 0.4 || p > 0.896;
      stage.style.setProperty("--entry", String(entry));
      stage.style.setProperty("--reveal", String(reveal));
      const index =
        p < 0.155 ? 0 : Math.min(4, 1 + Math.floor((p - 0.155) / 0.18));
      setActive(index);
      const fade =
        index === 0
          ? clamp((0.155 - p) / 0.04)
          : clamp((0.09 - Math.abs(stops[index] - Math.min(0.785, p))) / 0.038);
      stage.style.setProperty("--ink-alpha", String(0.12 + 0.88 * fade));
      const lift = clamp((p - 0.84) / 0.16);
      stage.style.setProperty("--lift", String(lift));
      stage.style.setProperty("--depart", String(1 - clamp(lift * 3)));

      stage.style.setProperty("--drift", String(-4 * p) + "%");
      stage.style.setProperty(
        "--cool",
        String(clamp(1 - Math.abs(p - 0.605) / 0.18)),
      );
      if (!pausedRef.current) {
        time += dt * 0.001;
        px += (x - px) * 0.07;
        py += (y - py) * 0.07;
      }
      sky?.paint(time, p, px, py);
      if (p !== target || (sky && !pausedRef.current)) request();
    }
    function sync() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (staticView.matches) {
        list.inert = stage.inert = false;
        return;
      }
      if (!visible || document.hidden) return;
      if (!sky && !loading) {
        loading = true;
        import("./meteorSky")
          .then(({ createSky }) => {
            if (disposed) return;
            if (
              !canvas.getContext("webgl2", {
                alpha: true,
                powerPreference: "low-power",
              })
            ) {
              section.dataset.sky = "static";
              return;
            }
            sky = createSky(canvas);
            request();
          })
          .catch(() => {
            section.dataset.sky = "static";
          });
      }
      p = -2;
      request();
    }
    function point(e: PointerEvent) {
      x = e.clientX / innerWidth - 0.5;
      y = e.clientY / innerHeight - 0.5;
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      // A jump to an earlier project can skip the entire reverse transition.
      if (!visible && entry.boundingClientRect.top > 0) {
        list.style.removeProperty("--exit");
        list.inert = false;
        stage.style.removeProperty("--entry");
        stage.inert = true;
      }
      sync();
    }, { rootMargin: "0px 0px 150% 0px" });
    observer.observe(section);
    staticView.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    stage.addEventListener("pointermove", point);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    stage.addEventListener("resume", request);
    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      sky?.dispose();
      staticView.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      stage.removeEventListener("pointermove", point);
      stage.removeEventListener("resume", request);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);
  return (
    <section id="engineering" ref={root} aria-label="Engineering">
      <div className="nightStage">
        <div className="nightSky" aria-hidden="true">
          <canvas className="meteorCanvas" />
          <canvas className="ridges" />
        </div>
        <div className="nightIntro" data-current={active === 0}>
          <span>Engineering</span>
          <h2>
            Behind the <em>interface.</em>
          </h2>
          <button onClick={() => jump(1)}>
            Explore <ArrowDown size={17} />
          </button>
        </div>
        {chapters.map((chapter, i) => (
          <article
            className="nightChapter"
            key={chapter.name}
            data-current={i + 1 === active}
          >
            <div>
              <span>
                0{i + 1} / {chapter.name}
              </span>
              <h3>
                {chapter.title} <em>{chapter.accent}</em>
              </h3>
              <p>{chapter.copy}</p>
              <a
                href={chapter.href}
                target={i === 3 ? undefined : "_blank"}
                rel="noreferrer"
              >
                {chapter.label}{" "}
                {i === 3 ? <ArrowDown size={17} /> : <ArrowUpRight size={17} />}
              </a>
            </div>
            {chapter.image && (
              <a
                className="synergyShot"
                href={chapter.href}
                target="_blank"
                rel="noreferrer"
                tabIndex={-1}
              >
                <img
                  src={"/engineering/" + chapter.image + ".webp"}
                  alt={
                    i
                      ? "Synergy project quotation form"
                      : "Synergy LGSF website"
                  }
                  loading="lazy"
                />
              </a>
            )}
          </article>
        ))}
        <div
          className="starSteps"
          role="group"
          aria-label="Engineering chapters"
        >
          {chapters.map((c, i) => (
            <button
              key={c.name}
              aria-label={c.name}
              title={c.name}
              aria-pressed={active === i + 1}
              onClick={() => jump(i + 1)}
            />
          ))}
        </div>
        <div className="nightBar">
          <span>{active ? "0" + active + " / 04" : "01 — 04"}</span>
          <button
            aria-label={paused ? "Resume meteor shower" : "Pause meteor shower"}
            onClick={() => {
              pausedRef.current = !paused;
              setPaused(!paused);
              root.current?.firstElementChild?.dispatchEvent(
                new Event("resume"),
              );
            }}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        </div>
      </div>
    </section>
  );
}
