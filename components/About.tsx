import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import "./about.css";

const roles = [
  ["2026 — Present", "Salesforce Developer", "Growbiz Solutions Inc."],
  ["2025 — 2026", "Associate Web Developer", "KasWebtech Solutions"],
  ["2024 — 2025", "Software Developer Intern", "Raymach Technologies"],
  ["2023", "Apprentice Developer", "Antier Solutions"],
];

function landscape(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d");
  if (!c) return;
  let seed = 296;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const w = (canvas.width = 1800),
    h = (canvas.height = 1000);
  for (let i = 0; i < 2400; i++) {
    c.fillStyle = "rgba(223,255,251," + (0.12 + rand() ** 3 * 0.75) + ")";
    c.beginPath();
    c.arc(rand() * w, rand() * h, 0.42 + rand() ** 7 * 1.4, 0, Math.PI * 2);
    c.fill();
  }
  for (let j = 0; j < 3; j++) {
    c.beginPath();
    c.moveTo(0, h);
    const ridge = (x: number, y: number, width: number, end: number) => {
      if (width < 2) {
        c.lineTo(x + width, end);
        return;
      }
      const mid = (y + end) / 2 + (rand() - 0.5) * width ** 0.81;
      ridge(x, y, width / 2, mid);
      ridge(x + width / 2, mid, width / 2, end);
    };
    const height = (i: number) =>
      876 + j * 41 + Math.sin(i * 2.2 + j) * 29 + Math.sin(i * 0.8) * 19;
    c.lineTo(0, height(0));
    for (let i = 0; i < 12; i++) ridge(i * 150, height(i), 150, height(i + 1));
    c.lineTo(w, h);
    c.fillStyle = ["#0b2331cf", "#06141e", "#030c12"][j];
    c.fill();
  }
}

const smooth = (v: number) => {
  const x = Math.min(1, Math.max(0, v));
  return x * x * (3 - 2 * x);
};

export default function About() {
  const root = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);
  const pause = useRef(false);
  const wake = useRef(() => {});
  function journey() {
    const section = root.current!;
    window.scrollBy({
      top:
        section.getBoundingClientRect().top +
        0.65 * (section.offsetHeight - section.firstElementChild!.clientHeight),
      behavior: "smooth",
    });
  }
  useEffect(() => {
    const section = root.current!,
      stage = section.firstElementChild as HTMLElement;
    const intro = stage.querySelector<HTMLElement>(".polarIntro")!,
      history = stage.querySelector<HTMLElement>(".polarHistory")!;
    const canvas = stage.querySelector<HTMLCanvasElement>(".polarLight")!;
    landscape(stage.querySelector<HTMLCanvasElement>(".polarLandscape")!);
    const services = document.querySelector<HTMLElement>(".orbitStage");
    const reduced = matchMedia(
      "(prefers-reduced-motion: reduce), (max-height:550px)",
    );
    let sky: ReturnType<typeof import("./aurora").createAurora>;
    let disposed = false,
      previous = NaN,
      loading = false,
      visible = false,
      stack = false,
      id = 0,
      time = 0,
      last = 0,
      x = 0,
      pointer = 0,
      career = false;
    function request() {
      if (visible && !stack && !document.hidden && !id)
        id = requestAnimationFrame(draw);
    }
    wake.current = request;
    function draw(now: number) {
      id = 0;
      const elapsed = last ? Math.min(100, now - last) : 16;
      last = now;
      const top = section.getBoundingClientRect().top;
      const travel = section.offsetHeight - stage.clientHeight;
      const progress = -top / Math.max(1, travel);
      // The last 60svh of Services is shared with this sky.
      const entry = 1 + progress * 3;
      const alpha = smooth((entry - 0.13) / 0.76);
      const show = smooth((entry - 0.68) / 0.32);
      const pan = smooth((progress - 0.17) / 0.56);
      if (progress !== previous) {
        previous = progress;
        stage.style.opacity = String(alpha);
        stage.style.setProperty("--pan", String(pan));
        stage.style.setProperty("--show", String(show));
        services?.style.setProperty(
          "--depart",
          String(1 - smooth(entry / 0.32)),
        );
        if (services) services.toggleAttribute("data-departed", entry > 0.32);
        stage.inert = show < 0.4;
        const focusHistory = intro.contains(document.activeElement);
        career = progress > (career ? 0.345 : 0.39);
        intro.inert = career;
        history.inert = !career;
        stage.dataset.scene = career ? "history" : "intro";
        if (career && focusHistory)
          history.querySelector("h3")?.focus({ preventScroll: true });
      }
      if (!pause.current) {
        time += elapsed * 0.001;
        pointer += (x - pointer) * (1 - Math.exp(-elapsed / 250));
      }
      if (alpha > 0 && progress < 1) sky?.draw(time, pan, pointer, elapsed);
      if (sky && alpha > 0 && progress < 1 && !pause.current) request();
    }
    function sync() {
      cancelAnimationFrame(id);
      id = 0;
      last = 0;
      previous = NaN;
      if (stack || !visible || document.hidden) {
        if (stack || section.getBoundingClientRect().top > 0) {
          services?.style.removeProperty("--depart");
          services?.removeAttribute("data-departed");
        }
        if (stack) {
          stage.inert = intro.inert = history.inert = false;
          stage.removeAttribute("style");
          delete stage.dataset.scene;
        }
        return;
      }
      if (!loading) {
        loading = true;
        import("./aurora")
          .then(({ createAurora }) => {
            if (disposed) return;
            sky = createAurora(canvas);
            if (sky) {
              section.dataset.live = "true";
              request();
            }
          })
          .catch(() => {
            /* The local still remains visible if WebGL fails. */
          });
      }
      request();
    }
    function measure() {
      // Content measurements are independent of the pinned stage, including at large text sizes.
      stack =
        reduced.matches ||
        Math.max(intro.offsetHeight, history.offsetHeight) + 130 >
          window.innerHeight;
      section.dataset.layout = stack ? "stack" : "film";
      sync();
    }
    function move(e: PointerEvent) {
      if (e.pointerType === "mouse") x = e.clientX / innerWidth - 0.5;
    }
    const sizes = new ResizeObserver(measure);
    sizes.observe(intro);
    sizes.observe(history);
    const observer = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        sync();
      },
      { rootMargin: "0px 0px 120% 0px" },
    );
    observer.observe(section);
    measure();
    stage.addEventListener("pointermove", move);
    reduced.addEventListener("change", measure);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      disposed = true;
      cancelAnimationFrame(id);
      sky?.dispose();
      sizes.disconnect();
      observer.disconnect();
      services?.removeAttribute("data-departed");
      services?.style.removeProperty("--depart");
      stage.removeEventListener("pointermove", move);
      reduced.removeEventListener("change", measure);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", measure);
    };
  }, []);
  return (
    <section id="about" ref={root} aria-label="About Anurag Patial">
      <div className="polarStage">
        <div className="polarSky" aria-hidden="true">
          <canvas className="polarLight" />
          <canvas className="polarLandscape" />
        </div>
        <div className="polarIntro">
          <span>About me</span>
          <h2>
            Anurag <em>Patial.</em>
          </h2>
          <strong>Full-stack developer based in Mohali, India.</strong>
          <p>
            I’m Anurag Patial. I help businesses build storefronts and connect
            customer orders and inquiries to the systems their teams use.
          </p>
          <p>
            I’m particularly interested in what happens after someone clicks a
            button. Where the information goes, how it gets processed, and who
            needs it next.
          </p>
          <button onClick={journey}>
            My journey <ArrowDown size={16} />
          </button>
        </div>
        <div className="polarHistory">
          <span>Experience</span>
          <h3 tabIndex={-1}>
            Along the <em>way.</em>
          </h3>
          <ol>
            {roles.map(([date, role, company]) => (
              <li key={company}>
                <small>{date}</small>
                <div>
                  <strong>{role}</strong>
                  <span>{company}</span>
                </div>
              </li>
            ))}
          </ol>
          <a href="/Anurag_Patial_Resume.pdf" target="_blank" rel="noreferrer">
            Read my résumé <ArrowUpRight size={16} />
          </a>
        </div>
        <button
          className="polarPause"
          aria-label={
            paused ? "Resume northern lights" : "Pause northern lights"
          }
          onClick={() => {
            pause.current = !paused;
            setPaused(!paused);
            wake.current();
          }}
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </div>
    </section>
  );
}
