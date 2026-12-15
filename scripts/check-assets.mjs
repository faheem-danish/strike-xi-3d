#!/usr/bin/env node

/**
 * STRIKE XI — asset integrity check (REQ-ASSET-02).
 *
 * Scans app/, components/, hooks/ and lib/ for "/images/..." string
 * literals, then verifies every referenced asset under public/:
 *
 *   1. the file exists
 *   2. the file is not empty
 *   3. .svg files are well-formed (root <svg> element, closed)
 *
 * app/icon.svg (the Next.js metadata favicon) is validated the same
 * way. Files under public/images that no source file references are
 * reported as warnings (shipped weight, never loaded).
 *
 * Exits 1 on any failure. Run via `npm run check:assets` — also the
 * first stage of `npm test`.
 */

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const SOURCE_DIRS = ["app", "components", "hooks", "lib"];
const SOURCE_EXTENSIONS = new Set([".js", ".mjs", ".ts", ".tsx"]);
const ASSET_PATTERN = /["'`](\/images\/[A-Za-z0-9._/-]+)["'`]/g;

/** Recursively collect source files, skipping node_modules and dot-dirs. */
function collectSourceFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectSourceFiles(full, out);
    else if (SOURCE_EXTENSIONS.has(path.extname(entry.name))) out.push(full);
  }
  return out;
}

/** Extract deduplicated, sorted /images/... references from source files. */
function extractAssetRefs(files) {
  const refs = new Set();
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(ASSET_PATTERN)) refs.add(match[1]);
  }
  return [...refs].sort();
}

/** Returns an error message for a malformed SVG, or null when valid. */
function validateSvg(filePath) {
  const source = readFileSync(filePath, "utf8").trim();
  if (!/<svg[\s>]/.test(source)) return "missing <svg> root element";
  if (!source.includes("</svg>")) return "missing closing </svg> tag";
  return null;
}

/** Returns an error string describing why `webPath` is invalid, or null. */
function checkPublicAsset(webPath) {
  const filePath = path.join(PUBLIC_DIR, webPath.replace(/^\//, ""));
  if (!existsSync(filePath)) return "missing file";
  const stats = statSync(filePath);
  if (!stats.isFile()) return "not a regular file";
  if (stats.size === 0) return "empty file";
  if (filePath.endsWith(".svg")) {
    const svgError = validateSvg(filePath);
    if (svgError) return `invalid SVG: ${svgError}`;
  }
  return null;
}

/** Recursively list files under a public/ subdirectory. */
function listFiles(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) listFiles(full, out);
    else out.push(full);
  }
  return out;
}

function formatBytes(bytes) {
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
}

// --- Report -----------------------------------------------------------------

const sourceFiles = SOURCE_DIRS.flatMap((dir) => {
  const full = path.join(ROOT, dir);
  return existsSync(full) ? collectSourceFiles(full) : [];
});

const assetRefs = extractAssetRefs(sourceFiles);
const failures = [];
const warnings = [];

console.log("STRIKE XI — asset integrity check\n");

for (const ref of assetRefs) {
  const error = checkPublicAsset(ref);
  if (error) {
    failures.push(`${ref} — ${error}`);
    console.log(`  FAIL ${ref} — ${error}`);
  } else {
    const size = statSync(path.join(PUBLIC_DIR, ref.replace(/^\//, ""))).size;
    console.log(`  ok   ${ref} (${formatBytes(size)})`);
  }
}

// Next.js metadata icon — served automatically, never referenced by path.
const iconPath = path.join(ROOT, "app", "icon.svg");
if (!existsSync(iconPath)) {
  failures.push("app/icon.svg — missing file");
  console.log("  FAIL app/icon.svg — missing file");
} else if (statSync(iconPath).size === 0) {
  failures.push("app/icon.svg — empty file");
  console.log("  FAIL app/icon.svg — empty file");
} else {
  const svgError = validateSvg(iconPath);
  if (svgError) {
    failures.push(`app/icon.svg — invalid SVG: ${svgError}`);
    console.log(`  FAIL app/icon.svg — invalid SVG: ${svgError}`);
  } else {
    console.log(`  ok   app/icon.svg (${formatBytes(statSync(iconPath).size)})`);
  }
}

// Orphaned assets — shipped but never referenced (warning only).
const referenced = new Set(assetRefs);
for (const file of listFiles(path.join(PUBLIC_DIR, "images"))) {
  const webPath = `/${path.relative(PUBLIC_DIR, file).split(path.sep).join("/")}`;
  if (!referenced.has(webPath)) warnings.push(webPath);
}

console.log("");
if (warnings.length > 0) {
  console.log(`  warn  ${warnings.length} unreferenced file(s) under public/images:`);
  for (const warning of warnings) console.log(`        ${warning}`);
  console.log("");
}

const total = assetRefs.length + 1; // + app/icon.svg
if (failures.length > 0) {
  console.error(`FAILED — ${failures.length} of ${total} asset check(s) invalid.`);
  process.exit(1);
}
console.log(`OK — ${total} asset check(s) valid, ${warnings.length} warning(s).`);