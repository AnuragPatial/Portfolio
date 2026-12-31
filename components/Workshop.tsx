import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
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
