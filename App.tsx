import InteractiveHoverButton from "./components/InteractiveHoverButton";
import React, { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useScroll } from "motion/react";
import {
  ArrowUpRight,
  ArrowDown,
  Menu,
  X,
  Github,
  Linkedin,
  Check,
  Copy,
  Globe,
  Workflow,
  ShoppingBag,
  Play,
  Plus,
} from "lucide-react";
import emailjs from "@emailjs/browser";
import LayeredProjectVisual from "./components/LayeredProjectVisual";
import Dusk from "./components/Dusk";
import { Assembly } from "./components/Workshop";
import "./index.css";
import "./workshop.css";
import "./components/dusk.css";
const EMAIL = "patyalanurag222@gmail.com";
const projects = [
  {
    id: "01",
    name: "Street Bill",
    category: "SNEAKER & STREETWEAR COMMERCE",
    type: "Commerce",
    text: "Shoppers can start with a sneaker brand or browse a collection to find shoes and streetwear in this Danish store.",
    stack: "E-commerce / Product discovery",
    url: "https://street-bill.dk/",
    github: "",
    visual: "street",
  },
  {
    id: "02",
    name: "Hike Summit",
    category: "OUTDOOR CLOTHING & EQUIPMENT",
    type: "Commerce",
    text: "Hikers can browse by activity to find footwear, clothing and equipment for the same trip.",
    stack: "E-commerce / Catalog experience",
    url: "https://hike-summit.com/",
    github: "",
    visual: "hike",
  },
  {
    id: "03",
    name: "Burgertech",
    category: "ORDERING EXPERIENCE",
    type: "Websites",
    text: "Customers choose a meal, check their order and pay at a self-service kiosk.",
    stack: "React / Node.js / Payments",
    url: "https://burgertech-kiosk.vercel.app",
    github: "https://github.com/AnuragPatial/burgertech-kiosk",
    visual: "burger",
  },
  {
    id: "04",
    name: "Cognitive Focus",
    category: "INTERACTIVE WEB APP",
    type: "Websites",
    text: "Watch the sequence, repeat it from memory and see how long you can keep up.",
    stack: "React / Interactive UI",
    url: "https://cognitive-focus.vercel.app/",
    github: "",
    visual: "focus",
  },
  {
    id: "05",
    name: "Connected operations",
    category: "ILLUSTRATIVE WORKFLOW",
    type: "Automations",
    text: "See how a website inquiry can become a qualified CRM record and a follow-up task. An interactive example of the workflows I build with n8n.",
    stack: "n8n / APIs / CRM",
    url: "",
    github: "",
    visual: "flow",
  },
  {
    id: "06",
    name: "Restaurant experience",
    category: "RESPONSIVE WEBSITE",
    type: "Websites",
    text: "A restaurant menu built from reusable React components, with layouts for phones and larger screens.",
    stack: "React / JavaScript / CSS",
    url: "https://restaurant-s-website.vercel.app",
    github: "https://github.com/AnuragPatial/Restaurant-s-Website",
    visual: "restaurant",
  },
  {
    id: "07",
    name: "FocusGuard",
    category: "OFFLINE ANDROID APP",
    type: "Mobile",
    text: "Set daily limits for individual apps and a shared break for Reels and Shorts. Usage data stays on the device.",
    stack: "Kotlin / Jetpack Compose / Room",
    url: "",
    github: "https://github.com/AnuragPatial/FocusGuard",
    visual: "guard",
  },
];
function Reveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ type: "spring", stiffness: 100, damping: 24 }}
    >
      {children}
    </motion.div>
  );
}
function WorkflowDemo() {
  const [step, setStep] = useState(-1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const run = () => {
    timers.current.forEach(clearTimeout);
    setStep(0);
    [1, 2, 3].forEach((n) =>
      timers.current.push(setTimeout(() => setStep(n), n * 650)),
    );
  };
  return (
    <div className="flow-demo">
      <div className="flow-caption">
        <span>INQUIRY → FOLLOW-UP</span>
        <span>DEMO / NO DATA SENT</span>
      </div>
      <div className="flow-nodes">
        {["New inquiry", "Qualify lead", "Update CRM", "Follow-up"].map(
          (label, i) => (
            <React.Fragment key={label}>
              <div className={`flow-node ${step >= i ? "complete" : ""}`}>
                <span>
                  {step >= i ? <Check size={16} /> : ["↗", "⌘", "▤", "↗"][i]}
                </span>
                <small>{label}</small>
              </div>
              {i < 3 && (
                <div className={`connector ${step > i ? "complete" : ""}`} />
              )}
            </React.Fragment>
          ),
        )}
      </div>
      <button
        className="run-flow"
        onClick={run}
        disabled={step >= 0 && step < 3}
      >
        <Play size={13} />
        {step === 3 ? "Run again" : "Run the workflow"}
      </button>
      <span role="status" className="flow-status">
        {step === 3
          ? "All four demo steps complete."
          : step >= 0
            ? "Running illustrative workflow…"
            : "An example, not a client result."}
      </span>
    </div>
  );
}
function MemoryTrial() {
  const [sequence, setSequence] = useState<number[]>([]);
  const [cursor, setCursor] = useState(0);
  const [mode, setMode] = useState<"ready" | "watch" | "repeat" | "miss">(
    "ready",
  );
  useEffect(() => {
    if (mode !== "watch") return;
    const timer = setTimeout(() => {
      if (cursor === sequence.length - 1) {
        setCursor(0);
        setMode("repeat");
      } else setCursor((i) => i + 1);
    }, 850);
    return () => clearTimeout(timer);
  }, [cursor, mode, sequence]);
  function next(previous: number[]) {
    const last = previous[previous.length - 1];
    const choices = [1, 2, 3, 4].filter((i) => i !== last);
    setSequence([
      ...previous,
      choices[Math.floor(Math.random() * choices.length)],
    ]);
    setCursor(0);
    setMode("watch");
  }
  function attempt(n: number) {
    if (mode !== "repeat") return;
    if (n !== sequence[cursor]) setMode("miss");
    else if (cursor === sequence.length - 1) next(sequence);
    else setCursor((i) => i + 1);
  }
  return (
    <div className="trial">
      <strong aria-live="polite">
        {mode === "watch"
          ? "Watch · " + sequence[cursor]
          : mode === "repeat"
            ? "Repeat · " + (cursor + 1) + " / " + sequence.length
            : mode === "miss"
              ? "Score · " + (sequence.length - 1)
              : "Remember the sequence"}
      </strong>
      <div>
        {[1, 2, 3, 4].map((n) => (
          <button
            key={n}
            disabled={mode !== "repeat"}
            data-active={mode === "watch" && sequence[cursor] === n}
            onClick={() => attempt(n)}
          >
            {n}
          </button>
        ))}
      </div>
      <button onClick={() => next([])}>
        {mode === "ready" ? "Start demo" : "Restart"}
      </button>
    </div>
  );
}
function ProjectVisual({ kind }: { kind: string }) {
  if (kind === "street" || kind === "hike")
    return <LayeredProjectVisual kind={kind} />;
  if (kind === "guard")
    return (
      <div className="guard-art">
        <div>
          <small>FocusGuard</small>
          <strong>15:00</strong>
          <span>Short-form session</span>
        </div>
      </div>
    );
  if (kind === "flow") return <WorkflowDemo />;
  if (kind === "burger")
    return (
      <div className="kiosk-preview">
        <div className="mock-nav">
          burgertech<span>MENU ↗</span>
        </div>
        <div className="kiosk-body">
          <div>
            <small>GOOD FOOD. ZERO WAIT.</small>
            <strong>
              Made to
              <br />
              hit the spot.
            </strong>
            <span className="mock-pill">Explore the menu ↗</span>
          </div>
          <div className="burger-art">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
        <div className="mock-foot">
          FRESHLY MADE <span>CLICK. ORDER. ENJOY.</span>
        </div>
      </div>
    );
  if (kind === "focus") return <MemoryTrial />;
  return (
    <div className="restaurant-preview">
      <div className="mock-nav">
        THE TABLE <span>RESERVATIONS ↗</span>
      </div>
      <div className="restaurant-center">
        <small>A PLACE TO SLOW DOWN</small>
        <strong>
          Good food.
          <br />
          <em>Better company.</em>
        </strong>
        <span className="plate">
          <i />
          <i />
          <i />
        </span>
      </div>
    </div>
  );
}
function Contact({
  focus,
  onFocusChange,
}: {
  focus: string;
  onFocusChange: (value: string) => void;
}) {
  const service = focus;
  const setService = onFocusChange;
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const configured = !!(
    import.meta.env.VITE_EMAILJS_SERVICE_ID &&
    import.meta.env.VITE_EMAILJS_TEMPLATE_ID &&
    import.meta.env.VITE_EMAILJS_PUBLIC_KEY
  );
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const subject = `${service} project inquiry from ${data.get("name")}`;
    const message = `Service: ${service}\nBudget: ${data.get("budget")}\n\n${data.get("message")}`;
    if (!configured) {
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Name: ${data.get("name")}\nEmail: ${data.get("email")}\n${message}`)}`;
      setStatus(
        "Your email app has been requested. Send the draft there to complete your inquiry, or copy my email below.",
      );
      return;
    }
    setSending(true);
    setStatus("");
    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          from_name: data.get("name"),
          from_email: data.get("email"),
          subject,
          message,
          to_email: EMAIL,
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
      );
      setStatus("Message sent. Thank you for sharing your project.");
      form.reset();
    } catch {
      setStatus(
        "The message could not be sent. Please email me directly using the link below.",
      );
    } finally {
      setSending(false);
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setStatus(`You can email me at ${EMAIL}`);
    }
  };
  return (
    <section id="contact" className="contact-section">
      <div className="section-marker">
        <span>04 / CONTACT</span>
        <span>MOHALI, INDIA</span>
      </div>
      <div className="contact-grid">
        <Reveal>
          <h2>
            Get in <em>touch.</em>
          </h2>
          <p>Send a project brief, a question or a role you’re hiring for.</p>
          <a className="email-link" href={`mailto:${EMAIL}`}>
            {EMAIL}
            <ArrowUpRight size={18} />
          </a>
          <button className="copy-email" onClick={copy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}{" "}
            {copied ? "Copied" : "Copy email"}
          </button>
        </Reveal>
        <Reveal>
          <form
            onSubmit={submit}
            action={`mailto:${EMAIL}`}
            method="post"
            encType="text/plain"
          >
            <fieldset>
              <legend>What can I help with?</legend>
              <div className="service-options">
                {["Website", "Commerce", "Automation"].map((x) => (
                  <button
                    type="button"
                    aria-pressed={service === x}
                    onClick={() => setService(x)}
                    key={x}
                    className={service === x ? "selected" : ""}
                  >
                    {x}
                    <Plus size={13} />
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="form-row">
              <label>
                Your name
                <input
                  name="name"
                  autoComplete="name"
                  placeholder="Alex Smith"
                  required
                  maxLength={120}
                />
              </label>
              <label>
                Email address
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="alex@company.com"
                  required
                />
              </label>
            </div>
            <label>
              Project budget
              <select name="budget" defaultValue="Let's discuss">
                <option>Let's discuss</option>
                <option>Under $500</option>
                <option>$500–$1,500</option>
                <option>$1,500–$5,000</option>
                <option>$5,000+</option>
              </select>
            </label>
            <label>
              A little about your project
              <textarea
                name="message"
                rows={3}
                placeholder="What does your business do, where are you getting stuck, and what would a better outcome look like?"
                required
                minLength={15}
                maxLength={5000}
              />
            </label>
            <InteractiveHoverButton type="submit" disabled={sending}>
              {sending
                ? "Sending…"
                : configured
                  ? "Send project inquiry"
                  : "Prepare project email"}
            </InteractiveHoverButton>
            <p className="form-note">
              {configured
                ? "Delivered directly to my inbox."
                : "Opens your email app with your project brief. You send it from there."}
            </p>
            <p role="status" className="form-status">
              {status}
            </p>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
export default function App() {
  const [archive, setArchive] = useState(false);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState("");
  useEffect(() => {
    const sections =
      document.querySelectorAll<HTMLElement>("main > section[id]");
    const update = () => {
      let current = "";
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= 100) current = section.id;
      }
      setActive(current);
    };
    const desktop = matchMedia("(min-width: 701px)");
    const close = () => setMenu(false);
    update();
    desktop.addEventListener("change", close);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      desktop.removeEventListener("change", close);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  const [inquiryFocus, setInquiryFocus] = useState("Website");
  const [filter, setFilter] = useState("All");
  const { scrollYProgress } = useScroll();
  const scaleX = scrollYProgress;
  useEffect(() => {
    const revealHash = () => {
      if (["#workflow", "#guard"].includes(location.hash)) {
        setFilter("All");
        setArchive(true);
        requestAnimationFrame(() =>
          document
            .querySelector(location.hash === "#guard" ? "#guard" : "#workflow")
            ?.scrollIntoView(),
        );
      }
    };
    const repeatLink = (event: MouseEvent) => {
      const anchor =
        event.target instanceof Element ? event.target.closest("a") : null;
      if (anchor?.hash && anchor.hash === location.hash) revealHash();
    };
    document.addEventListener("click", repeatLink);
    revealHash();
    window.addEventListener("hashchange", revealHash);
    return () => {
      document.removeEventListener("click", repeatLink);
      window.removeEventListener("hashchange", revealHash);
    };
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <motion.div className="scroll-progress" style={{ scaleX }} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header
        className="skyHeader"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setMenu(false);
            e.currentTarget.querySelector("button")?.focus();
          }
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
        }}
      >
        <div className="skyIsland">
          <a href="#" aria-label="Anurag Patial home" className="skyLogo">
            <svg
              width="54"
              height="36"
              viewBox="0 0 54 36"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M0 34 16 2h7L7 34zm12 0 11-22 4 8-4 8h6l3 6zm14-32h17a10 10 0 0 1 0 20h-6l6 12h-8L20 4l1-2h3l7 14h12a4 4 0 0 0 0-8H29z" />
            </svg>
          </a>
          <button
            aria-expanded={menu}
            aria-controls="skyLinks"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X size={18} /> : <Menu size={18} />}{" "}
            {menu ? "Close" : "Menu"}
          </button>
          <nav
            id="skyLinks"
            className={menu ? "open" : ""}
            aria-label="Main navigation"
          >
            {["Work", "Engineering", "Services", "About"].map((name) => (
              <a
                key={name}
                href={"#" + name.toLowerCase()}
                aria-current={
                  active === name.toLowerCase() ? "location" : undefined
                }
                onClick={() => setMenu(false)}
              >
                {name}
                <ArrowUpRight size={16} />
              </a>
            ))}
          </nav>
        </div>
        <a
          className="skyContact"
          href="#contact"
          onClick={() => setMenu(false)}
        >
          Get in touch <ArrowUpRight size={17} />
        </a>
      </header>
      <main id="main">
        <Dusk />
        <section id="work" className="work-section">
          <div className="section-marker">
            <span>SELECTED WORK</span>
            <span>01 / PROJECT JOURNAL</span>
          </div>
          <div className="section-heading">
            <Reveal>
              <h2>
                Project <em>journal</em>
              </h2>
            </Reveal>
            <div className="work-intro">
              <p>
                Browse a sneaker catalog, try a restaurant kiosk, or follow a
                sales inquiry into a CRM.
              </p>
              <div className="filters" aria-label="Filter projects">
                {["All", "Commerce", "Websites", "Automations", "Mobile"].map(
                  (x) => (
                    <button
                      aria-pressed={filter === x}
                      className={filter === x ? "active" : ""}
                      onClick={() => {
                        setFilter(x);
                        setArchive(x !== "All");
                      }}
                      key={x}
                    >
                      {x}
                    </button>
                  ),
                )}
              </div>
            </div>
          </div>
          <div
            className={"project-grid" + (archive ? " expanded" : "")}
            key={filter}
          >
            {projects
              .filter((p) => filter === "All" || p.type === filter)
              .map((p) => (
                <Reveal
                  key={p.id}
                  className={`project-card project-${p.visual}`}
                >
                  <div
                    className="project-visual"
                    id={
                      p.visual === "flow"
                        ? "workflow"
                        : p.visual === "guard"
                          ? "guard"
                          : undefined
                    }
                  >
                    <ProjectVisual kind={p.visual} />
                  </div>
                  <div className="project-meta">
                    <span>
                      {p.id} / {p.category}
                    </span>
                    <span>{p.stack}</span>
                  </div>
                  <div className="project-title">
                    <h3>{p.name}</h3>
                    {p.url && (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Visit ${p.name}`}
                      >
                        <ArrowUpRight />
                      </a>
                    )}
                  </div>
                  <p>{p.text}</p>
                  <div className="project-links">
                    {p.url && (
                      <a href={p.url} target="_blank" rel="noreferrer">
                        Visit live site <ArrowUpRight size={14} />
                      </a>
                    )}
                    {p.github && (
                      <a href={p.github} target="_blank" rel="noreferrer">
                        View code <Github size={13} />
                      </a>
                    )}
                  </div>
                  {!["flow", "street", "hike", "focus"].includes(p.visual) && (
                    <span className="preview-note">INTERFACE STUDY</span>
                  )}
                </Reveal>
              ))}
          </div>
          {filter === "All" && (
            <button
              className="archive"
              aria-expanded={archive}
              onClick={() => setArchive(!archive)}
            >
              {archive ? "Featured projects" : "Browse all seven projects"}{" "}
              <ArrowDown size={16} />
            </button>
          )}
        </section>
        <Assembly />
        <section id="services" className="services-section">
          <div className="section-marker">
            <span>SERVICES</span>
            <span>WEB / COMMERCE / AUTOMATION</span>
          </div>
          <Reveal className="services-heading">
            <h2>Services</h2>
          </Reveal>
          <div className="service-list">
            {[
              {
                icon: Globe,
                no: "01",
                name: "Business websites",
                body: "Make your offer easier to understand and your business easier to contact. Strategy, page structure, and a responsive website built around your customer’s next decision.",
                tags: "WEBSITE STRATEGY / CUSTOMER JOURNEY / IMPLEMENTATION",
                service: "Website",
                path: "/services/business-websites/",
              },
              {
                icon: ShoppingBag,
                no: "02",
                name: "Shopify stores",
                body: "Bring clarity to product discovery, strengthen the shopping experience, and adapt your storefront to how your business works. From custom Shopify sections to commerce integrations.",
                tags: "COMMERCE / PRODUCT DISCOVERY / STOREFRONT SYSTEMS",
                service: "Commerce",
                path: "/services/shopify-development/",
              },
              {
                icon: Workflow,
                no: "03",
                name: "Workflow automation",
                body: "Connect the tools your team already uses. Map the process, automate repeated steps, and make exceptions visible so important work does not disappear between systems.",
                tags: "WORKFLOW DESIGN / AUTOMATION / SYSTEM INTEGRATION",
                service: "Automation",
                path: "/services/workflow-automation/",
              },
            ].map((s) => (
              <Reveal key={s.no}>
                <a className="service-item" href={s.path}>
                  <span className="service-number">{s.no}</span>
                  <s.icon size={27} strokeWidth={1.3} />
                  <div>
                    <h3>{s.name}</h3>
                    <p>{s.body}</p>
                    <small>{s.tags}</small>
                  </div>
                  <ArrowUpRight className="service-arrow" />
                </a>
              </Reveal>
            ))}
          </div>
        </section>
        <section id="about" className="about-section">
          <div className="section-marker">
            <span>03 / FIELD NOTES</span>
            <span>ANURAG PATIAL</span>
          </div>
          <div className="about-grid">
            <Reveal>
              <div className="monogram-art" aria-hidden="true">
                a<span>p</span>
                <small>
                  ANURAG PATIAL
                  <br />
                  FIELD NOTES / 2023 — NOW
                </small>
                <i>↗</i>
              </div>
            </Reveal>
            <Reveal>
              <span className="eyebrow">
                ANURAG PATIAL / WEB, COMMERCE & AUTOMATION
              </span>
              <h2>
                About
                <br />
                <em>Anurag Patial.</em>
              </h2>
              <p>
                I’m Anurag Patial. I help businesses build storefronts and
                connect customer orders and inquiries to the systems their teams
                use. I work in Mohali, India.
              </p>
              <div className="experience-lines">
                <div>
                  <span>2026 — NOW</span>
                  <strong>Salesforce Developer</strong>
                  <small>Growbiz Solutions Inc.</small>
                </div>
                <div>
                  <span>2025 — 2026</span>
                  <strong>Associate Web Developer</strong>
                  <small>KasWebtech Solutions</small>
                </div>
                <div>
                  <span>2024 — 2025</span>
                  <strong>Software Developer Intern</strong>
                  <small>Raymach Technologies</small>
                </div>
                <div>
                  <span>2023</span>
                  <strong>Apprentice Developer</strong>
                  <small>Antier Solutions</small>
                </div>
              </div>
              <a
                className="text-link"
                href="/Anurag_Patial_Resume.pdf"
                target="_blank"
                rel="noreferrer"
              >
                Read my résumé <ArrowUpRight size={16} />
              </a>
            </Reveal>
          </div>
        </section>
        <Contact focus={inquiryFocus} onFocusChange={setInquiryFocus} />
      </main>
      <footer>
        <a href="#" className="wordmark">
          ap<span>✳</span>
        </a>
        <span>© {new Date().getFullYear()} Anurag Patial</span>
        <div>
          <a
            href="https://github.com/AnuragPatial"
            target="_blank"
            rel="noreferrer"
          >
            GitHub <Github size={14} />
          </a>
          <a
            href="https://linkedin.com/in/anuragpatial"
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn <Linkedin size={14} />
          </a>
          <a href="#main">Back to top ↑</a>
        </div>
      </footer>
    </MotionConfig>
  );
}
