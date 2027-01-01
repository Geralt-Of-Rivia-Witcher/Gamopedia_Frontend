"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export default function MediaRail({ children, label }: { children: ReactNode; label: string }) {
  const railRef = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState(false);
  const updateOverflow = useCallback(() => {
    const rail = railRef.current;
    setCanScroll(Boolean(rail && rail.scrollWidth > rail.clientWidth + 1));
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    updateOverflow();
    const observer = new ResizeObserver(updateOverflow);
    observer.observe(rail);
    window.addEventListener("resize", updateOverflow);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateOverflow);
    };
  }, [updateOverflow, children]);

  const scroll = (direction: -1 | 1) => {
    const rail = railRef.current;
    if (rail) rail.scrollBy({ left: direction * rail.clientWidth * 0.78, behavior: "smooth" });
  };

  return (
    <div className="media-rail-shell">
      <div className="media-rail" ref={railRef} role="region" aria-label={label}>
        {children}
      </div>
      {canScroll && (
        <div className="media-rail-controls">
          <button type="button" onClick={() => scroll(-1)} aria-label={`Scroll ${label} left`}>
            ←
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label={`Scroll ${label} right`}>
            →
          </button>
        </div>
      )}
    </div>
  );
}
