import { useEffect, useRef, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import Lightning from "./Lightning";
import "./selected.css";

type Project = { visual: string; name: string; url: string; github: string };
const selection = [
  ["street", "E-commerce", "Sneakers and streetwear"],
  ["burger", "Web application", "Self-service ordering kiosk"],
  ["hike", "E-commerce", "Outdoor clothing and equipment"],
  ["guard", "Android", "Offline app limits and focus sessions"],
  ["focus", "Browser game", "A sequence memory challenge"],
  ["flow", "Automation", "From website inquiry to CRM follow-up"],
];
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - 4 * (1 - x) ** 3);
function useGather() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = root.current!;
    const stage = section.querySelector<HTMLElement>(".gather")!;
    const pin = stage.firstElementChild as HTMLElement;
    const grid = pin.querySelector<HTMLElement>(".contactSheet")!;
    const lead = pin.querySelector<HTMLElement>(".leadWork")!;
    const tiles = Array.from(grid.children) as HTMLElement[];
    const list = section.querySelector<HTMLElement>(".storyList")!;
    const rest = Array.from(
      section.querySelectorAll<HTMLElement>(".workStory"),
    );
    const reduced = matchMedia(
      "(prefers-reduced-motion: reduce), (max-height: 520px)",
    );
    let frame = 0;
    let offsets: { x: number; y: number }[] = [];
    let scale = 1;
    function measure() {
      list.style.setProperty("--list-height", list.offsetHeight + "px");
      // Grid offsets stay independent of the running transforms.
      offsets = tiles.map((tile) => ({
        x: (grid.clientWidth - tile.offsetWidth) / 2 - tile.offsetLeft,
        y: (grid.clientHeight - tile.offsetHeight) / 2 - tile.offsetTop,
      }));
      scale = lead.clientWidth / Math.max(1, tiles[0].offsetWidth);
      schedule();
    }
    function render() {
      frame = 0;
      if (reduced.matches) {
        pin.inert = false;
        return;
      }
      const rect = stage.getBoundingClientRect();
      const overlap = section.getBoundingClientRect().top - rect.top;
      const approach = clamp(-rect.top / Math.max(1, overlap));
      const progress = clamp(
        (-rect.top - overlap) /
          Math.max(1, rect.height - overlap - pin.clientHeight),
      );
      // Batch layout reads before changing tile transforms and inherited styles.
      const boxes = rect.bottom < innerHeight + 100
        ? rest.map((story) => story.getBoundingClientRect())
        : [];
      const gather = ease(clamp(progress / 0.3));
      const expand = ease(clamp((progress - 0.3) / 0.32));
      const ready = progress >= 0.62;
      // The pin starts at the top of Dusk. Open from a shared vanishing point.
      const entry = ease(clamp((approach - 0.4) / 0.56));
      section.style.setProperty(
        "--electric",
        String(clamp((approach - 0.24) / 0.48)),
      );
      if (pin.inert !== (entry < 0.5)) pin.inert = entry < 0.5;
      pin.style.setProperty("--entry", String(entry));
      grid.style.visibility = ready ? "hidden" : "inherit";
      pin.style.setProperty("--label", String(1 - gather));
      lead.style.visibility = ready ? "visible" : "hidden";
      lead.style.setProperty(
        "--caption",
        String(clamp((progress - 0.62) / 0.08)),
      );
      if (!ready)
        tiles.forEach((tile, i) => {
          const { x, y } = offsets[i];
          const convergence = 1 - entry + gather;
          const size = 0.12 + 0.88 * entry + (scale - 1) * expand;
          tile.style.transform = `translate3d(${x * convergence}px,${y * convergence}px,0) scale(${size})`;
          tile.style.visibility = i && progress >= 0.3 ? "hidden" : "inherit";
        });
      for (const [i, box] of boxes.entries()) {
        const story = rest[i];
        if (box.top > innerHeight + 100 || box.bottom < 0) continue;
        const amount = clamp(
          (innerHeight - box.top) / (innerHeight + box.height),
        );
        story.style.setProperty("--size", String(0.75 + 0.25 * amount));
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    const observer = new ResizeObserver(measure);
    [grid, lead, pin, list].forEach((node) => observer.observe(node));
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    reduced.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      reduced.removeEventListener("change", measure);
      cancelAnimationFrame(frame);
    };
  }, []);
  return root;
}

export default function SelectedWorks({
  projects,
  workflow,
  memory,
}: {
  projects: Project[];
  workflow: ReactNode;
  memory: ReactNode;
}) {
  const root = useGather();
  const find = (key: string) => projects.find((p) => p.visual === key)!;
  const cover = (key: string) => (
    <img
      src={`/projects/${key}.webp`}
      alt=""
      width="1536"
      height="1024"
      loading="lazy"
      decoding="async"
    />
  );
  function story([key, category, description]: string[], index: number) {
    const project = find(key);
    const link = project.url || project.github;
    const demo = key === "flow" ? workflow : key === "focus" ? memory : null;
    const caption = (
      <div className="workCaption">
        <strong>{project.name}</strong>
        <span>
          {category}
          <br />
          {description}
        </span>
        <small>0{index + 1} / 06</small>
        {link && <ArrowUpRight size={19} />}
      </div>
    );
    return (
      <article
        className={index ? "workStory" : "leadWork"}
        key={key}
        id={key === "flow" ? "workflow" : key}
      >
        {link ? (
          <a href={link} target="_blank" rel="noreferrer">
            <div className="workArt">{cover(key)}</div>
            {caption}
          </a>
        ) : null}
        {demo && (
          <details className="workDemo">
            <summary>
              {!link && <div className="workArt">{cover(key)}</div>}
              {!link && caption}
              <span>
                {key === "flow"
                  ? "Explore the workflow"
                  : "Try the memory game"}
              </span>
            </summary>
            {demo}
          </details>
        )}
        {project.url && project.github && (
          <a
            className="workCode"
            href={project.github}
            target="_blank"
            rel="noreferrer"
          >
            View code ↗
          </a>
        )}
      </article>
    );
  }
  return (
    <section ref={root} id="work" aria-label="Selected works">
      <Lightning />
      <div className="gather">
        <div className="workPin">
          <h2>
            Selected works <span>· 06</span>
          </h2>
          <div className="contactSheet">
            {selection.map(([key], i) => (
              <a
                href={
                  i ? "#" + (key === "flow" ? "workflow" : key) : find(key).url
                }
                key={key}
                aria-label={find(key).name}
              >
                {cover(key)}
              </a>
            ))}
          </div>
          {story(selection[0], 0)}
        </div>
      </div>
      <div className="storyList">
        {selection.slice(1).map((p, i) => story(p, i + 1))}
        <details className="workArchive">
          <summary>Project archive</summary>
          {projects.map((p) => (
            <div key={p.visual}>
              <a href={p.url || p.github || "#workflow"}>{p.name} ↗</a>
              {p.github && p.url && <a href={p.github}>Code ↗</a>}
            </div>
          ))}
        </details>
      </div>
    </section>
  );
}
