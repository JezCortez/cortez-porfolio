// @ts-nocheck
import { useMemo } from "react";

export default function LogoLoop({
  logos = [],
  speed = 100,
  direction = "left",
  width = "100%",
  logoHeight = 56,
  gap = 48,
  hoverSpeed = 0,
  pauseOnHover,
  scaleOnHover = false,
  fadeOut = true,
  fadeOutColor = "#070f16",
  ariaLabel = "Logo loop",
  className = "",
  style,
}) {
  const pair = useMemo(() => [...logos, ...logos], [logos]);
  const duration = Math.max(8, 220 / Math.max(30, Math.abs(speed)));

  const shouldPauseOnHover =
    pauseOnHover === true || (pauseOnHover === undefined && hoverSpeed === 0);

  const mask =
    fadeOut
      ? "linear-gradient(to right, transparent, black 10%, black 90%, transparent)"
      : "none";

  return (
    <div
      aria-label={ariaLabel}
      className={`relative overflow-hidden ${className}`.trim()}
      style={{ width, maskImage: mask, WebkitMaskImage: mask, ...style }}
    >
      <div
        className="logo-loop-track"
        style={{
          display: "flex",
          alignItems: "center",
          gap,
          width: "max-content",
          willChange: "transform",
          animation: `logoLoop ${duration}s linear infinite`,
          animationDirection: direction === "left" ? "normal" : "reverse",
        }}
      >
        {pair.map((logo, idx) => {
          const content = logo.node ? (
            <span style={{ fontSize: logoHeight * 0.56 }}>{logo.node}</span>
          ) : (
            <img
              src={logo.src}
              alt={logo.alt || logo.title || "logo"}
              style={{ height: logoHeight }}
              loading="lazy"
              decoding="async"
            />
          );

          return (
            <a
              key={`${logo.title || logo.alt || "logo"}-${idx}`}
              href={logo.href || "#"}
              target={logo.href ? "_blank" : undefined}
              rel={logo.href ? "noreferrer noopener" : undefined}
              className="inline-flex items-center justify-center rounded-2xl border border-skin-border bg-skin-glass px-6 py-3 text-skin-title transition"
              style={{ minWidth: logoHeight * 2.2 }}
              onMouseEnter={(event) => {
                if (scaleOnHover) event.currentTarget.style.transform = "scale(1.08)";
                if (shouldPauseOnHover) {
                  const track = event.currentTarget.closest(".logo-loop-track");
                  if (track) track.style.animationPlayState = "paused";
                }
              }}
              onMouseLeave={(event) => {
                if (scaleOnHover) event.currentTarget.style.transform = "scale(1)";
                if (shouldPauseOnHover) {
                  const track = event.currentTarget.closest(".logo-loop-track");
                  if (track) track.style.animationPlayState = "running";
                }
              }}
              title={logo.title || logo.alt}
              aria-label={logo.title || logo.alt || "logo"}
            >
              {content}
            </a>
          );
        })}
      </div>

      {fadeOut && (
        <>
          <div
            aria-hidden="true"
            style={{
              pointerEvents: "none",
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: "10%",
              background: `linear-gradient(to right, ${fadeOutColor}, transparent)`,
            }}
          />
          <div
            aria-hidden="true"
            style={{
              pointerEvents: "none",
              position: "absolute",
              right: 0,
              top: 0,
              bottom: 0,
              width: "10%",
              background: `linear-gradient(to left, ${fadeOutColor}, transparent)`,
            }}
          />
        </>
      )}
    </div>
  );
}
