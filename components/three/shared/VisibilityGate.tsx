"use client";

/**
 * VisibilityGate (TASK-055, §4.1.4) — wraps a scene canvas and switches
 * the R3F frameloop to "never" when its section leaves the viewport
 * (zero off-screen GPU/CPU work) and back to "always" on re-entry.
 */

import { useEffect, useRef, useState, type ReactNode } from "react";

export default function VisibilityGate({
  children,
}: {
  children: (visible: boolean, entered: boolean) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setEntered(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        const inRange = entry?.isIntersecting ?? true;
        setVisible(inRange);
        if (inRange) setEntered(true);
      },
      { rootMargin: "120px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative h-full w-full">
      {children(visible, entered)}
    </div>
  );
}
