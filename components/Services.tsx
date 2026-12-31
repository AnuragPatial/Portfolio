import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import "./services.css";

const offers = [
  {
    short: "Websites",
    name: "Business websites",
    title: "From first visit",
    accent: "to first inquiry.",
    body: "I build websites that explain what you do, showcase your work and make it easy for customers to get in touch.",
    cta: "Explore website development",
    slug: "business-websites",
  },
  {
    short: "Shopify",
    name: "Shopify stores",
    title: "From browsing",
    accent: "to checkout.",
    body: "I build Shopify storefronts with custom sections, clearer product discovery and integrations that fit how your store operates.",
    cta: "Explore Shopify development",
    slug: "shopify-development",
  },
  {
    short: "Automation",
    name: "Workflow automation",
    title: "Less repetition.",
    accent: "More time.",
    body: "I connect your forms, CRM and everyday tools so inquiries get recorded, follow-ups happen and your team spends less time copying information between systems.",
    cta: "Explore workflow automation",
    slug: "workflow-automation",
  },
];
const stops = [0, 0.265, 0.52, 0.78];
function smooth(a: number, b: number, v: number) {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export default function Services() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const pause = useRef(false);
  function go(i: number) {
    const el = root.current!;
    window.scrollBy({
      top:
        el.getBoundingClientRect().top +
        stops[i] * (el.offsetHeight - el.firstElementChild!.clientHeight),
      behavior: "smooth",
    });
  }
  useEffect(() => {
    const el = root.current!,
      stage = el.firstElementChild as HTMLElement;
    const canvas = stage.querySelector("canvas")!;
    const frames = Array.from(
      stage.querySelectorAll<HTMLElement>(".orbitFrame"),
    );
    const photo = stage.querySelector("img")!;
    const reduced = matchMedia(
      "(prefers-reduced-motion: reduce), (max-height:550px)",
    );
    let stars: ReturnType<typeof import("./galaxy").galaxy> | undefined;
    let visible = false,
      disposed = false,
      loading = false,
      id = 0,
      last = 0,
      time = 0,
      p = -1,
      x = 0,
      y = 0,
      px = 0,
      py = 0;
    function request() {
      if (!id && visible && !reduced.matches && !document.hidden)
        id = requestAnimationFrame(render);
    }
    function render(now: number) {
      id = 0;
      const dt = Math.min(100, now - last);
      last = now;
      const h = stage.clientHeight;
      const target = Math.max(
        -0.2,
        Math.min(1, -el.getBoundingClientRect().top / (el.offsetHeight - h)),
      );
      const changed = target !== p;
      p =
        p === -1 || Math.abs(target - p) < 0.0002
          ? target
          : p + (target - p) * (1 - Math.exp(-dt / 68));
      const first = smooth(0.085, 0.195, p),
        second = smooth(0.33, 0.46, p),
        third = smooth(0.59, 0.72, p);
      if (changed) {
        const enter = smooth(-0.155, -0.025, p),
          exit = smooth(0.884, 1, p);
        const show = smooth(-0.055, 0, p) * (1 - smooth(0.865, 0.96, p));
        const weights = [1 - first, first - second, second - third, third];
        const selected = weights.indexOf(Math.max(...weights));
        setActive(selected);
        stage.inert = show < 0.45;
        stage.style.opacity = String(enter);
        stage.style.setProperty("--haze", String(exit));
        stage.style.setProperty("--show", String(show));
        frames.forEach((frame, i) => {
          const alpha = weights[i] * show;
          frame.inert = i !== selected;
          frame.style.opacity = String(alpha);
          frame.style.visibility = alpha === 0 ? "hidden" : "visible";
          frame.style.transform =
            "scale(" +
            (1 + (p > stops[i] ? 1 : -1) * (1 - alpha) * 0.105) +
            ")";
          frame.style.filter =
            alpha > 0 && alpha < 1 ? "blur(" + (1 - alpha) * 7 + "px)" : "none";
        });
      }
      if (!pause.current) {
        time += dt / 1000;
        const follow = 1 - Math.exp(-dt / 220);
        px += (x - px) * follow;
        py += (y - py) * follow;
      }
      // A single slow push through the sky, independent of the text crossfades.
      const width = stage.clientWidth;
      const compact = width <= 760;
      const cx =
        (compact ? 0.55 - 0.1 * p : 0.61 - 0.19 * p) +
        px * 0.018 +
        Math.sin(time * 0.075) * 0.012;
      const cy = (compact ? 0.28 - 0.06 * p : 0.46 - 0.14 * p) + py * 0.018;
      const angle =
        ((-28 + 8 * p + Math.sin(time * 0.055) * 1.6) * Math.PI) / 180;
      const zoom = 1 + 0.25 * p;
      photo.style.transform = `translate(-50%, -50%) translate(${cx * width}px, ${cy * h}px) rotate(${angle}rad) scale(${zoom})`;
      stars?.draw(time, { cx, cy, angle, zoom, travel: p }, dt);
      if (p !== target || !pause.current) request();
    }
    function sync() {
      cancelAnimationFrame(id);
      id = 0;
      p = -1;
      if (reduced.matches) {
        stage.inert = false;
        stage.style.removeProperty("opacity");
        frames.forEach((f) => {
          f.inert = false;
          f.removeAttribute("style");
        });
        return;
      }
      if (!visible || document.hidden) return;
      if (!loading) {
        loading = true;
        import("./galaxy")
          .then(({ galaxy }) => {
            if (disposed) return;
            if (
              !canvas.getContext("webgl2", {
                alpha: true,
                powerPreference: "low-power",
              })
            )
              throw Error();
            stars = galaxy(canvas);
            request();
          })
          .catch(() => {
            el.dataset.fallback = "true";
            pause.current = true;
            request();
          });
      }
      request();
    }
    const observer = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        sync();
      },
      { rootMargin: "0px 0px 100% 0px" },
    );
    observer.observe(el);
    function move(e: PointerEvent) {
      x = e.clientX / innerWidth - 0.5;
      y = e.clientY / innerHeight - 0.5;
    }
    stage.addEventListener("pointermove", move);
    window.addEventListener("resize", request);
    window.addEventListener("scroll", request, { passive: true });
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    stage.addEventListener("resume", request);
    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(id);
      stars?.dispose();
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("resume", request);
      window.removeEventListener("resize", request);
      window.removeEventListener("scroll", request);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);
  return (
    <section id="services" aria-label="Services" ref={root}>
      <div className="orbitStage">
        <div className="orbitSpace" aria-hidden="true">
          <picture>
            <source
              media="(max-width:760px)"
              srcSet="/services/sky-2048.webp"
            />
            <img src="/services/sky-4096.webp" alt="" loading="lazy" />
          </picture>
          <canvas />
        </div>
        <div className="orbitFrame orbitIntro">
          <span>Services</span>
          <h2>
            What I can <em>build for you.</em>
          </h2>
          <button onClick={() => go(1)}>
            Explore <ArrowDown size={17} />
          </button>
        </div>
        {offers.map((o, i) => (
          <article className="orbitFrame" key={o.slug}>
            <span>
              0{i + 1} / {o.name}
            </span>
            <h3>
              {o.title} <em>{o.accent}</em>
            </h3>
            <p>{o.body}</p>
            <a href={"/services/" + o.slug + "/"}>
              {o.cta}
              <ArrowUpRight size={18} />
            </a>
          </article>
        ))}
        <div className="orbitNav" role="group" aria-label="Choose service">
          {offers.map((o, i) => (
            <button
              key={o.slug}
              onClick={() => go(i + 1)}
              aria-pressed={active === i + 1}
            >
              <small>0{i + 1}</small>
              {o.short}
            </button>
          ))}
          <button
            aria-label={paused ? "Resume galaxy" : "Pause galaxy"}
            onClick={() => {
              pause.current = !paused;
              setPaused(!paused);
              root.current!.firstElementChild!.dispatchEvent(
                new Event("resume"),
              );
            }}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        </div>
        <a
          className="orbitCredit"
          href="https://www.eso.org/public/images/eso0932a/"
          target="_blank"
          rel="noreferrer"
          title="Milky Way panorama, cropped and colour graded. CC BY 4.0"
        >
          ESO/S. Brunier ↗
        </a>
      </div>
    </section>
  );
}
