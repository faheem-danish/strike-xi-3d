"use client";

import { ArrowUp } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { brand, footer } from "@/lib/content";
import { useSectionNav } from "@/hooks/useSectionNav";

export default function Footer() {
  const navigate = useSectionNav();
  return (
    <footer className="campaign-footer">
      <div className="wrap campaign-footer__inner">
        <a href="#home" aria-label={brand.name} onClick={(event) => { event.preventDefault(); navigate("home"); }}>
          <Logo />
        </a>
        <p>{brand.tagline}</p>
        <button type="button" data-testid="back-to-top" className="campaign-link"
          onClick={() => navigate("top")}>
          {footer.backToTop}<ArrowUp size={17} aria-hidden />
        </button>
      </div>
    </footer>
  );
}
