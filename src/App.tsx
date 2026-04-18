// @ts-nocheck
import { useEffect, useMemo, useState } from "react";
import {
  FaFacebookF,
  FaGithub,
  FaLinkedinIn,
} from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import AnimatedPinDemo from "./components/3d-pin-demo";
import Dither from "./components/Dither";
import StaggeredMenu from "./components/StaggeredMenu";
import TextFlippingBoardDemo from "./components/text-flipping-board-demo";
import TextTerrainCanvas from "./components/TextTerrainCanvas";
import ToolkitGrid from "./components/ToolkitGrid";
import { CardStack } from "./components/ui/card-stack";

const showcaseTabs = [
  {
    key: "terrain",
    label: "Text Terrain",
    type: "react",
  },
  {
    key: "cube",
    label: "Rubik's Cube",
    type: "iframe",
    src: "/demos/cube/cube.html",
  },
  {
    key: "algo",
    label: "Algo Visual",
    type: "iframe",
    src: "/demos/algovisual/algovisual.html",
  },
];

const toolGroups = [
  {
    title: "Languages",
    tools: [
      { name: "Dart", href: "https://dart.dev" },
      { name: "CSS", href: "https://www.w3.org/Style/CSS/" },
      { name: "HTML", href: "https://developer.mozilla.org/docs/Web/HTML" },
      { name: "JavaScript", href: "https://developer.mozilla.org/docs/Web/JavaScript" },
      { name: "LaTeX", href: "https://www.latex-project.org/" },
      { name: "Markdown", href: "https://daringfireball.net/projects/markdown/" },
      { name: "Python", href: "https://www.python.org/" },
      { name: "TypeScript", href: "https://www.typescriptlang.org/" },
    ],
  },
  {
    title: "Frameworks",
    tools: [
      { name: "Bootstrap", href: "https://getbootstrap.com/" },
      { name: "Flutter", href: "https://flutter.dev/" },
      { name: "npm", href: "https://www.npmjs.com/" },
      { name: "Node.js", href: "https://nodejs.org/" },
      { name: "pnpm", href: "https://pnpm.io/" },
      { name: "React", href: "https://react.dev/" },
      { name: "Tailwind CSS", href: "https://tailwindcss.com/" },
      { name: "Tauri", href: "https://tauri.app/" },
      { name: "Vite", href: "https://vite.dev/" },
    ],
  },
  {
    title: "Databases",
    tools: [
      { name: "MySQL", href: "https://www.mysql.com/" },
      { name: "PostgreSQL", href: "https://www.postgresql.org/" },
      { name: "SQLite", href: "https://sqlite.org/" },
      { name: "Supabase", href: "https://supabase.com/" },
    ],
  },
  {
    title: "Design",
    tools: [
      { name: "After Effects", href: "https://www.adobe.com/products/aftereffects.html" },
      { name: "Photoshop", href: "https://www.adobe.com/products/photoshop.html" },
      { name: "Premiere Pro", href: "https://www.adobe.com/products/premiere.html" },
      { name: "Blender", href: "https://www.blender.org/" },
      { name: "Canva", href: "https://www.canva.com/" },
      { name: "Figma", href: "https://www.figma.com/" },
    ],
  },
  {
    title: "Other",
    tools: [
      { name: "Arduino", href: "https://www.arduino.cc/" },
      { name: "TensorFlow", href: "https://www.tensorflow.org/" },
      { name: "Git", href: "https://git-scm.com/" },
      { name: "GitHub", href: "https://github.com/" },
      { name: "Obsidian", href: "https://obsidian.md/" },
    ],
  },
];

const services = [
  {
    title: "Web Development",
    desc: "Conversion-focused websites and apps with fast performance and clean architecture.",
  },
  {
    title: "UI Engineering",
    desc: "Reusable components and polished interactions that feel premium and stay maintainable.",
  },
  {
    title: "Mobile Development",
    desc: "Cross-platform mobile builds focused on smooth user flow and practical delivery speed.",
  },
  {
    title: "Creative Support",
    desc: "Motion-ready interface direction and visual support for a cohesive digital presence.",
  },
];

const aboutBentoCards = [
  {
    title: "UI Engineering",
    description: "Design-minded development across web apps, interfaces, and practical product workflows.",
    label: "Craft",
  },
  {
    title: "10+ Projects Shipped",
    description: "Delivered production work from concept to launch with performance and polish in mind.",
    label: "Delivery",
  },
  {
    title: "4+ Years Building",
    description: "Reusable component systems and interaction patterns that scale cleanly. Design-minded development across web apps, interfaces, and practical product workflows.",
    label: "Experience",
  },
  {
    title: "Web + Mobile",
    description: "Balanced implementation across responsive websites and cross-platform mobile apps.",
    label: "Range",
  },
  {
    title: "Design-to-Code",
    description: "Converts visual direction into maintainable, performant interfaces with polish.",
    label: "Execution",
  },
  {
    title: "Fast Iteration",
    description: "Short feedback loops and dependable delivery from prototype to production.",
    label: "Workflow",
  },
];

const aboutBoardMessages = aboutBentoCards.map(
  (card) => `${card.label}\n${card.title}\n${card.description}`
);

const serviceCards = services.map((service, index) => ({
  id: index,
  name: service.title,
  designation: "Service",
  content: <p>{service.desc}</p>,
}));

const socials = [
  { href: "https://github.com/JezCortez", label: "GitHub", icon: FaGithub },
  {
    href: "https://www.linkedin.com/in/jez-kendrick-cortez-8b7580338",
    label: "LinkedIn",
    icon: FaLinkedinIn,
  },
  { href: "https://facebook.com", label: "Facebook", icon: FaFacebookF },
  { href: "mailto:jezcortez31@gmail.com", label: "Gmail", icon: MdEmail },
];

function App() {
  const [activeShowcase, setActiveShowcase] = useState("terrain");
  const [activeSection, setActiveSection] = useState("hero");
  const [isLoading, setIsLoading] = useState(true);
  const [loaderCount, setLoaderCount] = useState(0);

  const activeTab = useMemo(
    () => showcaseTabs.find((tab) => tab.key === activeShowcase) || showcaseTabs[0],
    [activeShowcase]
  );

  useEffect(() => {
    let count = 0;
    const ticker = window.setInterval(() => {
      count = Math.min(count + Math.floor(Math.random() * 12) + 4, 100);
      setLoaderCount(count);
      if (count >= 100) window.clearInterval(ticker);
    }, 55);

    const done = window.setTimeout(() => {
      setLoaderCount(100);
      setIsLoading(false);
    }, 1700);

    const failsafe = window.setTimeout(() => {
      setLoaderCount(100);
      setIsLoading(false);
    }, 4200);

    return () => {
      window.clearInterval(ticker);
      window.clearTimeout(done);
      window.clearTimeout(failsafe);
    };
  }, []);

  useEffect(() => {
    const sectionIds = ["hero", "about", "stack", "showcase", "services", "contact"];
    const observed = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { threshold: 0.5 }
    );

    observed.forEach((el) => observer.observe(el));
    return () => {
      observed.forEach((el) => observer.unobserve(el));
      observer.disconnect();
    };
  }, []);

  const menuItems = [
    { label: "Hero", ariaLabel: "Go to hero section", link: "#hero" },
    { label: "About", ariaLabel: "Go to about section", link: "#about" },
    { label: "Tools", ariaLabel: "Go to toolkit section", link: "#stack" },
    { label: "Work", ariaLabel: "Go to showcase section", link: "#showcase" },
    { label: "Services", ariaLabel: "Go to services section", link: "#services" },
  ];

  const socialItems = socials
    .filter((item) => item.href.startsWith("http"))
    .map((item) => ({ label: item.label, link: item.href }));

  return (
    <div className="relative min-h-screen text-skin-text selection:bg-white selection:text-black">
      <div className="page-noise z-[2]" aria-hidden="true" />

      <div className={`loader-overlay ${isLoading ? "" : "hidden"}`}>
        <div className="loader-orb" aria-hidden="true" />
        <div className="loader-brand-wrap">
          <img className="loader-logo" src="/JClogo.svg" alt="Jez Cortez logo" />
        </div>
        <span className="loader-label">Loading Portfolio</span>
        <span className="loader-count">{String(loaderCount).padStart(3, "0")}</span>
      </div>

      <StaggeredMenu
        isFixed
        position="right"
        items={menuItems}
        socialItems={socialItems}
        displaySocials
        displayItemNumbering
        menuButtonColor="#f5f5f5"
        openMenuButtonColor="#111111"
        changeMenuColorOnOpen
        colors={["#f2f2f2", "#dedede"]}
        logoUrl="/JClogo.svg"
        accentColor="#111111"
      />

      <main className="relative z-10">
        <section id="hero" className="relative isolate min-h-screen overflow-hidden transition-opacity duration-700">
          <div className={`pointer-events-none absolute inset-0 z-0 transition-opacity duration-1000 ${activeSection === "hero" ? "opacity-100" : "opacity-0"}`}>
            <Dither
              waveColor={[0.76, 0.76, 0.76]}
              disableAnimation={false}
              enableMouseInteraction={true}
              mouseRadius={0.3}
              colorNum={3}
              waveAmplitude={0.24}
              waveFrequency={8}
              waveSpeed={0.03}
              pixelSize={3}
            />
          </div>
          <div className={`relative z-10 mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 py-28 transition-all duration-700 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 ${activeSection === "hero" ? "opacity-100" : "opacity-70"}`}>
            <div className="space-y-5">
              <div className="w-fit rounded-full border border-white/25 bg-white/5 px-4 py-2 backdrop-blur-md">
                <p className="section-label">Web, UI, and Mobile Development</p>
              </div>
              <h1 className="font-display text-[clamp(3.2rem,11vw,8rem)] leading-[0.85] tracking-tight text-white">
                JEZ
                <br />
                CORTEZ
              </h1>
              <div className="max-w-2xl rounded-2xl border border-white/20 bg-white/5 p-5 backdrop-blur-md">
                <p className="text-base leading-8 text-neutral-200 md:text-lg">
                  Minimal interfaces, practical product thinking, and dependable implementation from concept to launch.
                </p>
              </div>
            </div>
            <AnimatedPinDemo />
          </div>
        </section>

        <section id="about" className="min-h-screen transition-opacity duration-700">
          <div className={`mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 py-24 transition-all duration-700 sm:px-6 lg:px-10 ${activeSection === "about" ? "opacity-100" : "opacity-70"}`}>
          <div className="max-w-3xl space-y-3">
            <p className="section-label">About</p>
            <h2 className="section-title">Design-Minded Development.</h2>
            <p className="leading-8 text-skin-muted">
              I turn rough ideas into interfaces that are clear, fast, and practical in the real world.
              My workflow balances engineering rigor with visual polish so every screen feels intentional.
            </p>
          </div>

          <div className="mt-10">
              <div className="flex h-full w-full items-center justify-center">
                <TextFlippingBoardDemo messages={aboutBoardMessages} intervalMs={6500} />
              </div>
            </div>
          </div>
        </section>

        <section id="stack" className="min-h-screen transition-opacity duration-700">
          <div className={`mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 py-24 transition-all duration-700 sm:px-6 lg:px-10 ${activeSection === "stack" ? "opacity-100" : "opacity-70"}`}>
            <p className="section-label">Toolkit</p>
            <h2 className="section-title">Tools I Use.</h2>
            <ToolkitGrid toolGroups={toolGroups} />
          </div>
        </section>

        <section id="showcase" className="min-h-screen transition-opacity duration-700">
          <div className={`mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 py-24 transition-all duration-700 sm:px-6 lg:px-10 ${activeSection === "showcase" ? "opacity-100" : "opacity-70"}`}>
          <p className="section-label">Interactive Experiments</p>
          <h2 className="section-title">Showcase.</h2>

          <div className="mt-8 flex flex-wrap gap-2 rounded-3xl border border-skin-border bg-black/55 p-2">
            {showcaseTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveShowcase(tab.key)}
                className={`rounded-2xl px-4 py-2 text-xs uppercase tracking-[0.18em] transition sm:px-5 ${
                  activeShowcase === tab.key
                    ? "bg-white text-black"
                    : "text-neutral-300 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-4 overflow-hidden rounded-3xl border border-skin-border bg-black/50">
            {activeTab.type === "react" ? (
              <div>
                <TextTerrainCanvas />
              </div>
            ) : (
              <iframe
                src={activeTab.src}
                title={activeTab.label}
                className="h-[78vh] w-full"
                loading="lazy"
              />
            )}
          </div>
          </div>
        </section>

        <section id="services" className="min-h-screen transition-opacity duration-700">
          <div className={`mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 py-24 transition-all duration-700 sm:px-6 lg:px-10 ${activeSection === "services" ? "opacity-100" : "opacity-70"}`}>
          <p className="section-label">How I Can Help</p>
          <h2 className="section-title">Services.</h2>
          <div className="relative mt-12 flex items-center justify-center">
            <CardStack items={serviceCards} />
          </div>
          </div>
        </section>

        <section id="contact" className="min-h-screen transition-opacity duration-700">
          <div className={`mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center px-4 py-16 text-center transition-all duration-700 sm:px-6 lg:px-10 ${activeSection === "contact" ? "opacity-100" : "opacity-70"}`}>
          <p className="section-label">Get In Touch</p>
          <h2 className="font-display text-[clamp(2.8rem,10vw,7rem)] leading-[0.84] text-skin-title">
            LET&apos;S BUILD.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-skin-muted sm:text-base">
            Open to freelance projects, full-time roles, and interesting product conversations.
          </p>
          <div className="mt-8 inline-block rounded-full border border-skin-border bg-black/55 px-7 py-3">
              <a
                href="mailto:jezcortez31@gmail.com"
                className="inline-flex font-mono text-xs uppercase tracking-[0.2em] text-skin-title transition hover:-translate-y-0.5"
              >
                jezcortez31@gmail.com
              </a>
          </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-skin-muted">
            © 2026 Jez Cortez
          </span>

          <div className="flex items-center gap-3">
            {socials.map(({ href, label, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noreferrer" : undefined}
                aria-label={label}
                className="social-icon"
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
