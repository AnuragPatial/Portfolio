import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
const items = [
  [
    "Monitor",
    "Selected work",
    "Explore storefronts, a self-service kiosk and a browser game.",
    "work",
  ],
  [
    "Controller",
    "Under the keys",
    "Separate the layers and see how I connect interfaces to business systems.",
    "engineering",
  ],
  [
    "Notebook",
    "Field notes",
    "Four roles, from software apprentice to Salesforce developer.",
    "about",
  ],
  [
    "Phone",
    "FocusGuard",
    "Explore the source for my offline Android screen-time app.",
    "guard",
  ],
  ["Card", "Get in touch", "Email me or send a project brief.", "contact"],
];
const layers = [
  [
    "Interface",
    "In Burgertech, the menu, basket and payment screen share one order. React keeps the customer’s selections visible through checkout.",
    "Burgertech",
    "https://burgertech-kiosk.vercel.app",
  ],
  [
    "Application",
    "The kiosk pairs a React interface with a Node.js backend. Trace how a menu selection becomes an order in the source.",
    "Kiosk source",
    "https://github.com/AnuragPatial/burgertech-kiosk",
  ],
  [
    "Data",
    "FocusGuard keeps usage limits and preferences on the device with Room and DataStore. It works without internet access.",
    "Android source",
    "https://github.com/AnuragPatial/FocusGuard",
  ],
  [
    "Automation",
    "A website inquiry can become a CRM record and a follow-up task. Run the n8n workflow example in Selected work.",
    "Workflow example",
    "#workflow",
  ],
];
function Model({
  assembly = false,
  split = 0,
  choose,
}: {
  assembly?: boolean;
  split?: number;
  choose: (n: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const callback = useRef(choose);
  useEffect(() => {
    callback.current = choose;
  }, [choose]);
  useEffect(() => {
    ref.current?.dispatchEvent(new Event("adjust"));
  }, [split]);
  useEffect(() => {
    const el = ref.current!;
    let cancelled = false,
      dispose: (() => void) | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("webgl2", {
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
        if (!context) {
          el.classList.add("static-model");
          return;
        }
        import("./workbench")
          .then(({ mount }) => {
            if (!cancelled)
              dispose = mount(
                el,
                assembly ? "assembly" : "cover",
                (i) => callback.current(i),
                canvas,
                context,
              );
          })
          .catch(() => el.classList.add("static-model"));
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      dispose?.();
    };
  }, [assembly]);
  return (
    <div ref={ref} data-split={split} className="model" aria-hidden="true">
      <img
        loading={assembly ? "lazy" : "eager"}
        src={assembly ? "/assembly.webp" : "/controller.webp"}
        alt=""
      />
    </div>
  );
}
export function Cover() {
  const reduced = useReducedMotion();
  const [item, setItem] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    function update() {
      const rect = el.getBoundingClientRect();
      const p =
        rect.height <= innerHeight + 1 ||
        innerHeight <= 590 ||
        el.classList.contains("still") ||
        el.querySelector(".static-model")
          ? 0
          : Math.max(
              0,
              Math.min(1, -rect.top / Math.max(1, rect.height - innerHeight)),
            );
      el.style.setProperty("--travel", String(p));
      const intro = el.querySelector<HTMLElement>(".intro");
      if (intro) intro.inert = p > 0.24;
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  function choose(i: number) {
    if (
      matchMedia(
        "(min-width:701px) and (max-width:1100px), (min-width:701px) and (pointer:coarse)",
      ).matches
    )
      setItem(i);
    else if (location.hash === "#" + items[i][3]) {
      window.dispatchEvent(new HashChangeEvent("hashchange"));
      document.getElementById(items[i][3])?.scrollIntoView();
    } else location.hash = items[i][3];
  }
  return (
    <div ref={ref} className={"track cover-track" + (reduced ? " still" : "")}>
      <div className="cover">
        <div className="intro">
          <div className="serial">
            <i /> MOHALI, INDIA
          </div>
          <h1>
            Anurag
            <br />
            <em>Patial</em>
            <span>.</span>
          </h1>
          <p>Salesforce &amp; full-stack developer</p>
          <a href="#work">
            Selected work <ArrowDown size={17} />
          </a>
        </div>
        <Model choose={choose} />
        <div className="desk-panel">
          <div>
            {items.map(([label], i) => (
              <button
                key={label}
                aria-pressed={item === i}
                onClick={() => setItem(i)}
              >
                {label}
              </button>
            ))}
          </div>
          <aside aria-live="polite">
            <strong>{items[item][1]}</strong>
            <p>{items[item][2]}</p>
            <a href={"#" + items[item][3]}>
              Open {items[item][0].toLowerCase()} <ArrowUpRight size={17} />
            </a>
          </aside>
        </div>
        <div className="cover-meta">
          <span>01 / THE WORKSHOP</span>
          <span>
            P—01 &nbsp; / &nbsp; <b>DRAG TO ROTATE</b>
          </span>
        </div>
      </div>
    </div>
  );
}
export function Assembly() {
  const [active, set] = useState(0);
  const [spread, adjust] = useState(85);
  const [name, body, label, url] = layers[active];
  return (
    <section id="engineering" className="track assembly">
      <div>
        <div className="serial">
          <i />
          02 / ENGINEERING
        </div>
        <h2>Under the keys</h2>
        <div className="layer-picker">
          {layers.map(([title], i) => (
            <button
              key={title}
              aria-pressed={active === i}
              onClick={() => {
                set(i);
                adjust(40 + i * 20);
              }}
            >
              {title}
            </button>
          ))}
        </div>
        <aside aria-live="polite">
          <h3>{name}</h3>
          <p>{body}</p>
          <a href={url}>
            {label} <ArrowUpRight size={16} />
          </a>
        </aside>
      </div>
      <div className="exploded">
        <Model
          assembly
          split={spread / 100}
          choose={() => adjust(spread ? 0 : 100)}
        />
        <label>
          Assemble
          <input
            aria-label="Layer separation"
            type="range"
            min="0"
            max="100"
            value={spread}
            onChange={(e) => adjust(+e.target.value)}
          />
          Separate
        </label>
      </div>
    </section>
  );
}
