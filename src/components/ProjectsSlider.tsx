import { useState } from "react";

type ProjectItem = {
  name: string;
  status: string;
  summary: string;
  stack: string[];
  href?: string;
};

type ProjectCategory = {
  key: string;
  label: string;
  projects: ProjectItem[];
};

type ProjectsSliderProps = {
  categories: ProjectCategory[];
};

export default function ProjectsSlider({ categories }: ProjectsSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const prev = () => {
    setActiveIndex((current) => (current - 1 + categories.length) % categories.length);
  };

  const next = () => {
    setActiveIndex((current) => (current + 1) % categories.length);
  };

  return (
    <article className="overflow-hidden rounded-3xl border border-skin-border bg-black/50">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
        <div className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-black/45 p-2">
          {categories.map((category, index) => (
            <button
              key={category.key}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`rounded-xl px-3 py-2 font-mono text-[11px] uppercase tracking-[0.15em] transition sm:px-4 ${
                index === activeIndex
                  ? "bg-white text-black"
                  : "text-skin-muted hover:text-skin-title"
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous category"
            className="h-9 w-9 rounded-full border border-white/20 text-sm text-skin-title transition hover:-translate-x-0.5 hover:border-white/50"
          >
            ←
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next category"
            className="h-9 w-9 rounded-full border border-white/20 text-sm text-skin-title transition hover:translate-x-0.5 hover:border-white/50"
          >
            →
          </button>
        </div>
      </div>

      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {categories.map((category) => (
            <div key={category.key} className="w-full shrink-0 p-5 sm:p-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-skin-muted">
                {category.label}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {category.projects.map((project) => (
                  <article
                    key={project.name}
                    className="rounded-2xl border border-white/12 bg-black/35 p-4 transition hover:border-white/35"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-2xl leading-tight text-skin-title">{project.name}</h3>
                      <span className="rounded-full border border-white/20 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-skin-muted">
                        {project.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-skin-muted">{project.summary}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {project.stack.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-white/12 bg-white/5 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-skin-text"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                    {project.href ? (
                      <a
                        href={project.href}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-skin-title transition hover:text-white"
                      >
                        Visit project
                        <span aria-hidden="true">↗</span>
                      </a>
                    ) : null}
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
