"use client";

/**
 * Animated mobile menu (TASK-028, REQ-NAV-03).
 * Full-screen overlay with staggered link entrance (Motion), ≥48px
 * touch targets, Escape to close, focus trapped while open.
 */

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { nav, navigation } from "@/lib/content";
import { useSectionNav } from "@/hooks/useSectionNav";

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const navigate = useSectionNav();
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Focus trap + Escape while open.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key === "Tab" && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled])",
        );
        if (focusables.length === 0) return;
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    panelRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="campaign-nav__mobile">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-label={open ? navigation.closeMenu : navigation.openMenu}
        onClick={() => setOpen((v) => !v)}
        className="flex h-12 w-12 items-center justify-center text-offwhite"
      >
        {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={navigation.menu}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex flex-col bg-obsidian"
          >
            <div className="flex h-16 items-center justify-end px-5">
              <button
                type="button"
                aria-label={navigation.closeMenu}
                onClick={() => {
                  setOpen(false);
                  toggleRef.current?.focus();
                }}
                className="flex h-12 w-12 items-center justify-center text-offwhite"
              >
                <X size={22} aria-hidden />
              </button>
            </div>
            <nav aria-label={navigation.mobileLabel} className="flex flex-1 flex-col justify-center px-8">
              <ul className="space-y-2">
                {([...nav, { id: "inspection", label: navigation.inspectLabel }] as const).map(({ id, label }, i) => (
                  <motion.li
                    key={id}
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 + i * 0.06, duration: 0.4 }}
                  >
                    <a
                      href={`#${id}`}
                      className="flex min-h-[48px] items-center type-display text-4xl text-offwhite hover:text-lime"
                      onClick={(e) => {
                        e.preventDefault();
                        setOpen(false);
                        navigate(id);
                      }}
                    >
                      {label}
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
