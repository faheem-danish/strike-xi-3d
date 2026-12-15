/**
 * STRIKE XI — GSAP registration singleton (TASK-039).
 * The ONLY place GSAP and ScrollTrigger are registered. Import gsap
 * and ScrollTrigger from here everywhere else.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };