import { test, expect, type Page } from "@playwright/test";

/**
 * STRIKE XI — landing page suite (TASK-037).
 *
 * Covers: campaign load, section inventory, anchor navigation,
 * viewport overflow (320 → 1920), mobile menu, reduced-motion
 * fallbacks, and screenshot capture for visual review.
 *
 * Page scrolling uses window.scrollTo / scrollIntoViewIfNeeded —
 * never mouse.wheel — because the Viewer canvas intentionally
 * captures wheel events for camera zoom (REQ-VIW-03).
 */

const VIEWPORTS = [
  { name: "mobile-sm", width: 320, height: 568 },
  { name: "mobile", width: 375, height: 667 },
  { name: "mobile-lg", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "laptop", width: 1024, height: 768 },
  { name: "desktop", width: 1440, height: 900 },
  { name: "wide", width: 1920, height: 1080 },
] as const;

const SECTION_TESTIDS = [
  "hero",
  "scroll-reveal",
  "collection",
  "viewer",
  "stadium",
  "story",
  "final-cta",
] as const;

const ANCHOR_IDS = ["equipment", "collection", "story", "contact"] as const;

/** Collect console errors + uncaught page errors for later assertion. */
function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(`console.error: ${message.text()}`);
    }
  });
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  return errors;
}

/** Wait for the campaign to be visible after navigation. */
async function waitForCampaign(page: Page) {
  await expect(page.getByTestId("hero")).toBeVisible();
}

/** Wait until a section anchor reaches the upper half of the viewport. */
async function waitForAnchorReached(page: Page, id: string) {
  await page.waitForFunction(
    (anchorId) => {
      const el = document.getElementById(anchorId);
      if (el === null) return false;
      const rect = el.getBoundingClientRect();
      const reachedEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      return rect.bottom > 0 && (rect.top < window.innerHeight * 0.5 || (reachedEnd && rect.top < window.innerHeight));
    },
    id,
    { timeout: 30_000 },
  );
}

test.describe("STRIKE XI landing", () => {
  test("hero and campaign artwork load without browser errors", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    await waitForCampaign(page);

    await expect(page.getByTestId("hero")).toBeVisible();
    await expect(page.locator("#hero-heading")).toContainText("OWN THE CREASE.");
    await expect(page.locator(".campaign-hero__image")).toHaveJSProperty("complete", true);
    expect(await page.locator(".campaign-hero__image").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await expect(page.getByTestId("navbar")).toBeVisible();
    await expect(page.getByTestId("scroll-progress")).toBeAttached();

    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("all sections and collection inventory present", async ({ page }) => {
    await page.goto("/");
    await waitForCampaign(page);

    for (const id of SECTION_TESTIDS) {
      await expect(page.getByTestId(id)).toBeAttached();
    }
    await expect(page.locator('[data-testid^="collection-"]')).toHaveCount(8);
    await expect(page.getByTestId("viewer-hotspots")).toBeAttached();
    await expect(page.getByTestId("viewer-reset")).toBeAttached();
    await expect(page.getByTestId("back-to-top")).toBeAttached();
  });

  test("anchor navigation reaches every in-page section", async ({ page }) => {
    await page.goto("/");
    await waitForCampaign(page);

    for (const id of ANCHOR_IDS) {
      await page.locator(`nav[aria-label="Primary"] > ul a[href="#${id}"]`).click();
      await waitForAnchorReached(page, id);
    }
  });

  test("scroll journey reaches the closing CTA and back-to-top returns home", async ({ page }) => {
    await page.goto("/");
    await waitForCampaign(page);

    // Native scroll — avoids the viewer canvas wheel-capture.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(page.getByTestId("final-cta")).toBeInViewport({ timeout: 30_000 });

    await page.getByTestId("back-to-top").click();
    await page.waitForFunction(
      () => window.scrollY < 10,
      null,
      { timeout: 30_000 },
    );
  });

  test.describe("touch navigation", () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 667 } });

    test("mobile menu opens and navigates at 375px", async ({ page }) => {
      await page.goto("/");
      await waitForCampaign(page);
      await page.waitForFunction(() => document.documentElement.dataset.webgl !== undefined);

      await page.getByRole("button", { name: "Open menu" }).tap();
      const mobileNav = page.getByRole("navigation", { name: "Mobile" });
      await expect(mobileNav).toBeVisible();
      await mobileNav.locator("a[href='#collection']").tap();
      await waitForAnchorReached(page, "collection");
    });
  });

  test("reduced motion: static craft artwork replaces the animated handoff", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await waitForCampaign(page);

    await expect(page.getByTestId("hero")).toBeVisible();
    // Static (unpinned) reveal variant with the same heading copy.
    await expect(page.getByTestId("scroll-reveal")).toContainText("ENGINEERED");
    await expect(page.getByTestId("scroll-reveal")).toHaveAttribute("data-static", "true");
    await expect(page.getByTestId("product-stage")).toHaveCount(0);
  });

  test("equipment categories switch to their own image and description", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const collection = page.getByTestId("collection");
    const categories = collection.getByRole("button");
    const labels = await categories.allTextContents();
    for (const [index, label] of labels.entries()) {
      await categories.nth(index).click();
      await expect(categories.nth(index)).toHaveAttribute("aria-pressed", "true");
      const product = collection.getByRole("img", { name: label, exact: true });
      await expect(product).toBeVisible();
      await expect.poll(() => product.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    }
  });

  for (const viewport of VIEWPORTS) {
    test(`no horizontal overflow at ${viewport.width}x${viewport.height}`, async ({ page }) => {
      const errors = trackErrors(page);
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto("/");
      await waitForCampaign(page);

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1);
      expect(errors, errors.join("\n")).toEqual([]);
    });
  }

  test("capture section screenshots for visual review", async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await waitForCampaign(page);

    const shots: Array<[string, string]> = [
      ["hero", "01-hero"],
      ["scroll-reveal", "02-reveal"],
      ["collection", "03-collection"],
      ["viewer", "04-viewer"],
      ["stadium", "05-stadium"],
      ["story", "06-story"],
      ["final-cta", "07-final-cta"],
    ];
    for (const [testid, name] of shots) {
      await page.getByTestId(testid).scrollIntoViewIfNeeded();
      await page.waitForTimeout(1_500); // let entrance reveals settle
      await page.screenshot({ path: testInfo.outputPath(`${name}-1440.png`) });
    }
  });
});
