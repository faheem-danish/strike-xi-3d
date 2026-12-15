/**
 * STRIKE XI — typed content module.
 * The ONLY place where user-facing copy lives (design C12, spec §6.4).
 * Every string is exact brand copy; nothing here may be rephrased.
 */

export type SectionId = "home" | "equipment" | "collection" | "story" | "contact" | "inspection";

export const brand = {
  name: "STRIKE XI",
  tagline: "Built for the Game. Engineered for Greatness.",
} as const;

export const nav: ReadonlyArray<{ id: SectionId; label: string }> = [
  { id: "home", label: "Home" },
  { id: "equipment", label: "The Bat" },
  { id: "collection", label: "Collection" },
  { id: "story", label: "Our Story" },
  { id: "contact", label: "Explore" },
];

export const navigation = {
  primaryLabel: "Primary",
  mobileLabel: "Mobile",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  menu: "Menu",
  skipLabel: "Skip to content",
  inspectLabel: "Inspect in 3D",
} as const;

export const hero = {
  eyebrow: "PERFORMANCE CRICKET EQUIPMENT",
  headline: "OWN THE CREASE.",
  supporting: "Engineered for performance. Built for those who play to win.",
  primaryCta: { label: "Explore the collection", target: "collection" },
  secondaryCta: { label: "Meet the bat", target: "equipment" },
  art: "/images/campaign/hero.webp",
  mobileArt: "/images/campaign/hero-mobile.webp",
  scrollLabel: "The craft",
  productLabel: "SXB–01 / ENGLISH WILLOW",
} as const;

export type AnnotationId = "willow" | "sweetSpot" | "grip" | "balance";

/** The four synchronized technical annotations of the scroll reveal. */
export const revealAnnotations: Record<AnnotationId, string> = {
  willow: "Precision Willow.",
  sweetSpot: "Engineered Sweet Spot.",
  grip: "Superior Grip.",
  balance: "Balanced Performance.",
};

export const revealHeading = {
  kicker: "THE CRAFT / SXB–01",
  title: "ENGINEERED TO THE LAST MILLIMETRE.",
  poster: "/images/equipment/bat-inspection.webp",
  inspectLabel: "Inspect the bat",
} as const;

export const revealSteps = [
  { at: 0, title: "The willow blade", description: "Straight grain, a broad face and a hand-finished profile." },
  { at: 0.50, title: "The hitting zone", description: "A pronounced spine puts more willow behind the point of contact." },
  { at: 0.64, title: "The grip", description: "Textured rubber over cane gives the handle a firm, responsive feel." },
  { at: 0.78, title: "The hand-stitched seam", description: "Raised stitching holds four panels of lacquered red leather together." },
] as const;

export const collection = {
  kicker: "MATCH EQUIPMENT",
  title: "THE COLLECTION.",
  intro: "From the first ball to the final over. Explore the equipment built for every part of your game.",
  categoriesLabel: "Equipment categories",
} as const;

export type CollectionItemId =
  | "bats"
  | "balls"
  | "gloves"
  | "pads"
  | "helmets"
  | "shoes"
  | "bags"
  | "kits";

export interface CollectionItem {
  id: CollectionItemId;
  title: string;
  code: string;
  description: string;
  /** Original campaign photograph under /images/campaign. */
  art: string;
}

export const collectionItems: ReadonlyArray<CollectionItem> = [
  {
    id: "bats",
    title: "Cricket Bats",
    code: "SXB-01",
    description: "Hand-graded English willow, pressed and finished for a full striking profile.",
    art: "/images/campaign/bat.webp",
  },
  {
    id: "balls",
    title: "Cricket Balls",
    code: "SXB-02",
    description: "Four-piece construction. Hand-stitched seams with lacquered finish.",
    art: "/images/campaign/ball.webp",
  },
  {
    id: "gloves",
    title: "Batting Gloves",
    code: "SXG-03",
    description: "High-density padding with a second-skin feel across the knuckle line.",
    art: "/images/campaign/gloves.webp",
  },
  {
    id: "pads",
    title: "Batting Pads",
    code: "SXP-04",
    description: "Lightweight foam channels that move with the stroke, not against it.",
    art: "/images/campaign/pads.webp",
  },
  {
    id: "helmets",
    title: "Helmets",
    code: "SXH-05",
    description: "Fixed grille geometry with impact-dispersing shell engineering.",
    art: "/images/campaign/helmet.webp",
  },
  {
    id: "shoes",
    title: "Cricket Shoes",
    code: "SXS-06",
    description: "Low-profile traction soles tuned for crease work and quick singles.",
    art: "/images/campaign/shoes.webp",
  },
  {
    id: "bags",
    title: "Kit Bags",
    code: "SXK-07",
    description: "Full-kit wheelie and duffle formats with isolated bat sleeves.",
    art: "/images/campaign/bag.webp",
  },
  {
    id: "kits",
    title: "Complete Cricket Kits",
    code: "SXK-08",
    description: "The full armoury, matched and balanced as a single system.",
    art: "/images/campaign/kit.webp",
  },
];

export const viewer = {
  kicker: "THE INSPECTION",
  title: "EVERY ANGLE.\nEVERY DETAIL.",
  modelLabel: "SXB–01 / ENGLISH WILLOW",
  poster: "/images/equipment/bat-inspection.webp",
  fallbackAlt: "Front view of the STRIKE XI English willow bat",
  interactionLabel: "3D cricket bat",
  interactionHelp: "Drag to rotate. Pinch or use the zoom controls. Use the arrow keys when the model is focused.",
  rotateLeftLabel: "Rotate left",
  rotateRightLabel: "Rotate right",
  zoomInLabel: "Zoom in",
  zoomOutLabel: "Zoom out",
  hotspotListLabel: "Points of engineering",
  resetLabel: "Reset view",
} as const;

export interface Hotspot {
  id: AnnotationId;
  label: string;
  detail: string;
}

/** Viewer hotspot annotations — anchored to 3D regions (see choreography). */
export const viewerHotspots: ReadonlyArray<Hotspot> = [
  {
    id: "willow",
    label: revealAnnotations.willow,
    detail: "Straight-grained willow, pressed for a resilient, controlled strike.",
  },
  {
    id: "sweetSpot",
    label: revealAnnotations.sweetSpot,
    detail: "Mass concentrated low-centre for a driven, balanced pickup.",
  },
  {
    id: "grip",
    label: revealAnnotations.grip,
    detail: "Ribbed rubber compound over cane — grip without tension.",
  },
  {
    id: "balance",
    label: revealAnnotations.balance,
    detail: "Pickup and swing weight tuned so the blade disappears in the hands.",
  },
];

export const stadium = {
  kicker: "UNDER THE LIGHTS",
  headline: "THE GAME DEMANDS MORE.",
  lines: ["THE GAME", "DEMANDS MORE."],
  supporting: "Every delivery. Every boundary. Every moment.",
  art: "/images/campaign/stadium.webp",
} as const;

export const story = {
  kicker: "OUR STORY",
  headline: "BUILT FOR THOSE WHO PLAY TO WIN.",
  paragraphs: [
    "STRIKE XI exists for the hours nobody sees. The winter nets, the third session in the sun, the bowler who keeps running in when the ball is old and the game is long.",
    "That work deserves equipment made with the same care. We grade the willow, stitch the leather and shape each piece around the way you play.",
  ],
  art: "/images/campaign/gloves.webp",
  artAlt: "Ivory cricket batting gloves resting on a stone plinth",
} as const;

export const closing = {
  headline: "TAKE THE CREASE.",
  cta: { label: "Explore equipment", target: "collection" },
} as const;

export const footer = {
  backToTop: "Back to top",
} as const;
