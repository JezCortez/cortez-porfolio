// @ts-nocheck
export default function ToolkitGrid({ toolGroups }) {
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      {toolGroups.map((group) => (
        <article key={group.title} className="tool-group-card h-full">
          <h3 className="font-display text-2xl text-skin-title">{group.title}</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {group.tools.map((tool) => (
              <a
                key={tool.name}
                href={tool.href}
                target="_blank"
                rel="noreferrer"
                className="stack-chip"
              >
                {tool.name}
              </a>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}
