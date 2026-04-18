import { useEffect, useMemo, useState } from "react";

export default function BorderGlow({
  edgeSensitivity = 30,
  glowColor = "40 80 80",
  backgroundColor = "#060010",
  borderRadius = 28,
  glowRadius = 40,
  glowIntensity = 1,
  colors,
  intro = false,
  introDelay = 0,
  introDuration = 520,
  children,
  className = "",
}) {
  const [pos, setPos] = useState({ x: 50, y: 50, active: false });
  const [entered, setEntered] = useState(!intro);

  useEffect(() => {
    if (!intro) return undefined;
    const timer = window.setTimeout(() => setEntered(true), 20 + introDelay);
    return () => window.clearTimeout(timer);
  }, [intro, introDelay]);

  const gradient = useMemo(() => {
    if (Array.isArray(colors) && colors.length > 1) {
      return `linear-gradient(135deg, ${colors.join(",")})`;
    }
    return `rgba(${glowColor} / ${0.85 * glowIntensity})`;
  }, [colors, glowColor, glowIntensity]);

  return (
    <div
      className={className}
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        const nearEdge =
          x < edgeSensitivity ||
          x > 100 - edgeSensitivity ||
          y < edgeSensitivity ||
          y > 100 - edgeSensitivity;
        setPos({ x, y, active: nearEdge });
      }}
      onMouseLeave={() => setPos((prev) => ({ ...prev, active: false }))}
      style={{
        position: "relative",
        isolation: "isolate",
        borderRadius,
        background: backgroundColor,
        overflow: "hidden",
        width: "100%",
        height: "100%",
        transform: entered ? "translateY(0px) scale(1)" : "translateY(10px) scale(0.985)",
        opacity: entered ? 1 : 0,
        transition: `transform ${introDuration}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${introDuration}ms ease`,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: -2,
          borderRadius,
          background: gradient,
          opacity: (pos.active ? glowIntensity : 0.2) * (entered ? 1 : 0),
          filter: `blur(${glowRadius}px)`,
          transform: `translate(${pos.x - 50}%, ${pos.y - 50}%) scale(${pos.active ? 1 : 0.6})`,
          transition: "opacity 280ms ease, transform 280ms ease",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          borderRadius: Math.max(0, borderRadius - 2),
          width: "100%",
          height: "100%",
        }}
      >
        {children}
      </div>
    </div>
  );
}
