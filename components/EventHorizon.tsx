import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, Pause, Play } from "lucide-react";
import "./horizon.css";

function ease(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

export default function EventHorizon({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const pause = useRef(false);
  const wake = useRef(() => {});
  useEffect(() => {
    const wrapper = root.current!,
      stage = wrapper.querySelector<HTMLElement>(".eventSky")!;
    const canvas = stage.querySelector("canvas")!;
    const intro = stage.querySelector<HTMLElement>(".eventInvite")!;
    const runway = wrapper.querySelector<HTMLElement>(".eventRun")!;
    const about = document.querySelector<HTMLElement>("#about");
    const polar = about?.querySelector<HTMLElement>(".polarStage");
    const reduced = matchMedia(
      "(prefers-reduced-motion: reduce), (max-height:550px)",
    );
    let sky: ReturnType<typeof import("./blackHole").createHole>;
    let visible = false,
      loading = false,
      disposed = false,
      id = 0,
      last = 0,
      time = 0,
      x = 0,
      pan = 0,
      typing = false;
    function schedule() {
      if (visible && !id && !document.hidden && !reduced.matches)
        id = requestAnimationFrame(draw);
    }
    wake.current = schedule;
    function draw(now: number) {
      id = 0;
      const dt = last ? Math.min(80, now - last) : 16;
      last = now;
      const p =
        -wrapper.getBoundingClientRect().top / Math.max(1, runway.offsetHeight);
      const overlap = about?.dataset.layout === "film";
      const entry = overlap ? ease(p / 0.165) : 1;
      const flight = typing ? 1 : Math.max(0, Math.min(1, p / 0.84));
      const shift = typing ? 1 : ease((p - 0.69) / 0.29);
      const reveal =
        entry *
        (sky || !wrapper.hasAttribute("data-static")
          ? ease((flight - 0.66) / 0.07)
          : 1) *
        (1 - ease((p - (stage.clientWidth <= 800 ? 0.65 : 0.69)) / 0.06)) *
        (typing ? 0 : 1);
      stage.style.opacity = String(entry);
      stage.toggleAttribute("data-form", p > 0.74);
      stage.inert = entry < 0.5;
      stage.style.setProperty("--shift", String(shift));
      intro.style.opacity = String(reveal);
      intro.inert = reveal < 0.5;
      if (polar && overlap) {
        polar.style.setProperty("--departure", String(ease(p / 0.1)));
        polar.toggleAttribute("data-exiting", p > 0.1);
      } else clearExit();
      if (!pause.current) {
        time += dt * 0.001 * (typing ? 0.16 : 1);
        pan += (x - pan) * (1 - Math.exp(-dt / 240));
      }
      if (entry > 0) sky?.draw(time, flight, shift, pan, dt);
      if (sky && entry > 0 && !pause.current) schedule();
    }
    function clearExit() {
      polar?.style.removeProperty("--departure");
      polar?.removeAttribute("data-exiting");
    }
    function sync() {
      cancelAnimationFrame(id);
      id = 0;
      last = 0;
      if (!visible || document.hidden || reduced.matches) {
        clearExit();
        if (reduced.matches) {
          stage.removeAttribute("style");
          intro.inert = true;
        }
        return;
      }
      if (!loading) {
        loading = true;
        import("./blackHole")
          .then(({ createHole }) => {
            if (disposed) return;
            sky = createHole(canvas);
            if (sky) {
              wrapper.dataset.live = "true";
              schedule();
            } else {
              wrapper.dataset.static = "true";
              schedule();
            }
          })
          .catch(() => {
            if (!disposed) {
              wrapper.dataset.static = "true";
              schedule();
            }
          });
      }
      schedule();
    }
    function pointer(e: PointerEvent) {
      if (e.pointerType === "mouse") x = e.clientX / innerWidth - 0.5;
    }
    function focus(e: FocusEvent) {
      const target = e.type === "focusin" ? e.target : e.relatedTarget;
      typing =
        target instanceof HTMLElement &&
        wrapper.contains(target) &&
        target.matches("input,textarea,select");
      schedule();
    }
    const observer = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        sync();
      },
      { rootMargin: "0px 0px 100% 0px" },
    );
    observer.observe(wrapper);
    // Earlier scenes can switch layouts when a keyboard changes viewport height.
    const size = new ResizeObserver(() => {
      schedule();
      const field = document.activeElement;
      if (typing && field && wrapper.contains(field)) {
        const rect = field.getBoundingClientRect();
        if (rect.top < 0 || rect.bottom > innerHeight)
          field.scrollIntoView({ block: "center", behavior: "instant" });
      }
    });
    size.observe(wrapper.parentElement!);
    const initialHash = requestAnimationFrame(() => {
      if (location.hash === "#contact")
        wrapper
          .querySelector("#contact")
          ?.scrollIntoView({ behavior: "instant" });
    });
    size.observe(runway);
    size.observe(stage);
    wrapper.addEventListener("pointermove", pointer);
    wrapper.addEventListener("focusin", focus);
    wrapper.addEventListener("focusout", focus);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      disposed = true;
      observer.disconnect();
      size.disconnect();
      cancelAnimationFrame(initialHash);
      cancelAnimationFrame(id);
      sky?.dispose();
      clearExit();
      wrapper.removeEventListener("pointermove", pointer);
      wrapper.removeEventListener("focusin", focus);
      wrapper.removeEventListener("focusout", focus);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("scroll", schedule);
    };
  }, []);
  return (
    <div className="horizon" ref={root}>
      <div className="eventSky">
        <canvas aria-hidden="true" />
        <div className="eventInvite">
          <span>Contact</span>
          <h2>
            Let’s build <em>something.</em>
          </h2>
          <p>
            Have a project in mind, a question, or a role you’re hiring for?
          </p>
          <a href="#contact">
            Start a conversation <ArrowDown size={16} />
          </a>
        </div>
        <button
          className="eventPause"
          aria-label={paused ? "Resume black hole" : "Pause black hole"}
          onClick={() => {
            pause.current = !paused;
            setPaused(!paused);
            wake.current();
          }}
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </div>
      <div className="eventRun" aria-hidden="true" />
      {children}
    </div>
  );
}
