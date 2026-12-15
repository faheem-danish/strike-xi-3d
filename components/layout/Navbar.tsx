"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Logo from "@/components/ui/Logo";
import MobileMenu from "@/components/layout/MobileMenu";
import { brand, nav, navigation, type SectionId } from "@/lib/content";
import { useSectionNav } from "@/hooks/useSectionNav";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<SectionId>("home");
  const navigate = useSectionNav();

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 30);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(entry.target.id as SectionId);
      }
    }, { rootMargin: "-15% 0px -75% 0px" });
    for (const { id } of nav) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    const inspection = document.getElementById("inspection");
    if (inspection) observer.observe(inspection);
    return () => observer.disconnect();
  }, []);

  return (
    <header className="campaign-header" data-scrolled={scrolled} data-testid="navbar">
      <nav aria-label={navigation.primaryLabel} className="campaign-nav wrap">
        <a className="campaign-nav__logo" href="#home" aria-label={brand.name} onClick={(event) => {
          event.preventDefault();
          navigate("home");
        }}><Logo /></a>
        <ul>
          {nav.filter(({id}) => id !== "home").map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={active === id ? "location" : undefined}
                onClick={(event) => { event.preventDefault(); navigate(id); }}>
                {label}
              </a>
            </li>
          ))}
        </ul>
        <a className="campaign-nav__inspect" href="#inspection" aria-current={active === "inspection" ? "location" : undefined}
          onClick={(event) => { event.preventDefault(); navigate("inspection"); }}>
          {navigation.inspectLabel}<ArrowUpRight size={15} aria-hidden />
        </a>
        <MobileMenu />
      </nav>
    </header>
  );
}
