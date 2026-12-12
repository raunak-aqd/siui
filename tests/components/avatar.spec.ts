import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

const previewSelector = 'section[aria-labelledby="live-preview"]';
const teamNames = ["Priya Shah", "Marcus O’Connell-Reyes", "ليلى حداد", "Oluwaseun", "3 more team members"];
const arabicInitials = "ل‌ح";

function livePreview(page: Page) {
  return page.getByRole("region", { name: "Live preview" });
}

/** Document-relative bounds of each avatar, the owner block, and the stable controls around them. */
async function geometry(page: Page) {
  return livePreview(page).evaluate((preview) => {
    const origin = preview.getBoundingClientRect();
    const targets = preview.querySelectorAll(
      '[data-slot="avatar"], [data-slot="avatar-group-count"], [data-owner-card], [role="radiogroup"], [role="switch"], [role="status"], li, section'
    );
    return Array.from(targets, (element) => {
      const box = element.getBoundingClientRect();
      return [box.x - origin.x, box.y - origin.y, box.width, box.height].map((value) => Math.round(value));
    });
  });
}

function expectSameGeometry(actual: number[][], expected: number[][]) {
  expect(actual.length).toBe(expected.length);
  actual.forEach((box, index) =>
    box.forEach((value, axis) => expect(Math.abs(value - expected[index][axis]), `target ${index} axis ${axis}`).toBeLessThanOrEqual(1))
  );
}

async function tabTo(page: Page, target: Locator) {
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    if (await target.evaluate((element) => element.matches(":focus"))) return;
  }
  throw new Error("Target was not reached with Tab");
}

function teamAvatar(page: Page, name: string) {
  return livePreview(page).getByRole("group", { name: "Matter team" }).getByRole("img", { name, exact: true });
}

function ownerCard(page: Page) {
  return livePreview(page).locator("[data-owner-card]");
}

test.describe("initial server render", () => {
  test("renders initials in the final avatar footprint before hydration", async ({ browser }) => {
    const viewport = { width: 1280, height: 1600 };
    const server = await browser.newContext({ javaScriptEnabled: false, viewport });
    const serverPage = await server.newPage();
    await serverPage.goto("/components/avatar");
    const serverPreview = livePreview(serverPage);

    await expect(serverPreview.locator('[data-slot="avatar-image"]')).toHaveCount(0);
    await expect(serverPreview.locator('[data-slot="avatar-fallback"]')).toHaveCount(15);
    await expect(ownerCard(serverPage).locator('[data-slot="avatar-fallback"]')).toHaveText("PS");
    for (const name of teamNames) {
      await expect(serverPreview.getByRole("group", { name: "Matter team" }).getByRole("img", { name, exact: true })).toBeVisible();
    }
    const serverGeometry = await geometry(serverPage);
    await server.close();

    const client = await browser.newContext({ viewport });
    const page = await client.newPage();
    await page.goto("/components/avatar");
    await expect(teamAvatar(page, "Priya Shah").locator('[data-slot="avatar-image"]')).toBeVisible();
    await page.waitForTimeout(300);
    expectSameGeometry(await geometry(page), serverGeometry);
    await client.close();
  });
});

test.describe("desktop light LTR", () => {
  test.use({ viewport: { width: 1280, height: 1600 } });

  test.beforeEach(async ({ page }) => {
    await page.goto("/components/avatar");
    await expect(page.getByRole("heading", { name: "Avatar", exact: true })).toBeVisible();
  });

  test("lifts the Matter team portraits with distance falloff and fixed hit areas", async ({ page }) => {
    const portrait = (name: string) => teamAvatar(page, name).locator(':scope > [aria-hidden="true"]');
    const active = portrait("Marcus O’Connell-Reyes");
    const neighbor = portrait("ليلى حداد");
    const farther = portrait("Oluwaseun");
    const before = await geometry(page);

    await teamAvatar(page, "Marcus O’Connell-Reyes").hover();
    await expect(active).toHaveCSS("translate", "0px -4px");
    await expect(active).toHaveCSS("scale", "1.05");
    await expect(active).toHaveCSS("will-change", "transform");
    // The lift enters with ease-out.
    await expect(active).toHaveCSS("transition-timing-function", "cubic-bezier(0.23, 1, 0.32, 1), cubic-bezier(0.23, 1, 0.32, 1)");
    await expect(neighbor).toHaveCSS("translate", "0px -1.8px");
    await expect(neighbor).toHaveCSS("scale", "1");
    await expect(farther).toHaveCSS("translate", "0px -0.81px");
    expectSameGeometry(await geometry(page), before);

    await teamAvatar(page, "ليلى حداد").hover();
    await expect(neighbor).toHaveCSS("translate", "0px -4px");
    await expect(active).toHaveCSS("translate", "0px -1.8px");
    await page.mouse.move(0, 0);
    await expect(neighbor).toHaveCSS("transition-duration", "0.28s, 0.28s");
    // The return settles on the spring.
    await expect(neighbor).toHaveCSS("transition-timing-function", "cubic-bezier(0.32, 1.2, 0.5, 1), cubic-bezier(0.32, 1.2, 0.5, 1)");
    await expect(neighbor).toHaveCSS("translate", "0px");
    expectSameGeometry(await geometry(page), before);
  });

  test("names people independently of their photos and falls back to caller initials", async ({ page }) => {
    const preview = livePreview(page);
    const team = preview.getByRole("group", { name: "Matter team" });

    await expect(team.getByRole("img")).toHaveCount(teamNames.length);
    for (const name of teamNames) await expect(team.getByRole("img", { name, exact: true })).toBeVisible();
    await expect(preview.getByRole("img")).toHaveCount(teamNames.length);

    const priya = teamAvatar(page, "Priya Shah").locator('[data-slot="avatar-image"]');
    await expect(priya).toHaveAttribute("alt", "");
    expect(await priya.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
    await expect(priya).toHaveCSS("animation-duration", "0.22s");
    await expect(priya).toHaveCSS("animation-name", "enter");

    // Missing and failed photos keep the caller-provided initials.
    await expect(teamAvatar(page, "Marcus O’Connell-Reyes").locator('[data-slot="avatar-image"]')).toHaveCount(0);
    await expect(teamAvatar(page, "Marcus O’Connell-Reyes")).toHaveText("MO");
    await expect(teamAvatar(page, "ليلى حداد").locator('[data-slot="avatar-image"]')).toHaveCount(0);
    await expect(teamAvatar(page, "ليلى حداد")).toHaveText(arabicInitials);
    await expect(team.getByRole("img", { name: "3 more team members" })).toHaveText("+3");

    // Avatars beside a visible name stay out of the accessibility tree.
    const decorative = preview.locator('[data-slot="avatar"][aria-hidden="true"]');
    await expect(decorative).toHaveCount(11);
    await expect(preview.getByRole("listitem").filter({ hasText: "Unassigned" }).locator('[data-slot="avatar-fallback"] svg')).toBeVisible();

    const badge = ownerCard(page).locator('[data-slot="avatar-badge"]');
    await expect(badge).toHaveCSS("background-color", "rgb(23, 23, 23)");
    await expect(badge).toHaveCSS("color", "rgb(252, 210, 24)");

    const audit = await new AxeBuilder({ page }).include(previewSelector).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
    expect(audit.violations).toEqual([]);
  });

  test("reassigns the owner and survives a photo outage with steady geometry", async ({ page }) => {
    const preview = livePreview(page);
    const status = preview.getByRole("status");
    const owner = ownerCard(page);
    await expect(teamAvatar(page, "Priya Shah").locator('[data-slot="avatar-image"]')).toBeVisible();
    await page.waitForTimeout(300);
    const before = await geometry(page);

    const priyaRadio = preview.getByRole("radio", { name: "Priya Shah" });
    await page.getByRole("link", { name: "Skip to content" }).press("Enter");
    await tabTo(page, priyaRadio);
    await expect(priyaRadio).toBeChecked();
    await page.keyboard.press("ArrowDown");

    const marcusRadio = preview.getByRole("radio", { name: "Marcus O’Connell-Reyes" });
    await expect(marcusRadio).toBeFocused();
    await expect(marcusRadio).toBeChecked();
    await expect(owner.locator('[data-current="true"]')).toContainText("Marcus O’Connell-Reyes");
    await expect(owner.locator('[data-slot="avatar-fallback"]')).toHaveText("MO");
    await expect(owner.locator('[data-slot="avatar-badge"]')).toHaveCount(0);
    await expect(status).toHaveText("Matter owner changed to Marcus O’Connell-Reyes.");
    await expect(preview.getByRole("listitem").first().locator('[data-current="true"]')).toContainText("Marcus O’Connell-Reyes");
    expectSameGeometry(await geometry(page), before);
    await page.waitForTimeout(300);
    expectSameGeometry(await geometry(page), before);

    const outage = preview.getByRole("switch", { name: "Photo service unavailable" });
    await tabTo(page, outage);
    await page.keyboard.press("Space");
    await expect(outage).toBeChecked();
    await expect(status).toHaveText("Profile photos are unavailable. Initials identify each person.");
    await expect(preview.locator('[data-slot="avatar-image"]')).toHaveCount(0);
    await expect(teamAvatar(page, "Priya Shah")).toHaveText("PS");
    await expect(teamAvatar(page, "Oluwaseun")).toHaveText("O");
    for (const name of teamNames) await expect(teamAvatar(page, name)).toBeVisible();
    expectSameGeometry(await geometry(page), before);

    await page.keyboard.press("Space");
    await expect(outage).not.toBeChecked();
    await expect(status).toHaveText("Profile photos restored.");
    await expect(teamAvatar(page, "Priya Shah").locator('[data-slot="avatar-image"]')).toBeVisible();
    await page.waitForTimeout(300);
    expectSameGeometry(await geometry(page), before);
    await expect(outage).toBeFocused();
  });

  test("swaps the owner summary, confirmation, and worklist text on the same selection", async ({ page }) => {
    const preview = livePreview(page);
    const marcus = preview.getByRole("radio", { name: "Marcus O’Connell-Reyes" });
    const layla = preview.getByRole("radio", { name: "ليلى حداد" });
    const status = preview.getByRole("status");
    await preview.locator("label").filter({ hasText: "Marcus O’Connell-Reyes" }).click();
    await expect(status).toHaveText("Matter owner changed to Marcus O’Connell-Reyes.");
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await preview.evaluate(async (element) => {
      await Promise.all(element.getAnimations({ subtree: true }).map((animation) => animation.finished));
    });
    const before = await geometry(page);

    const probe = await preview.evaluateHandle((scope) => ({
      midSwap: new Promise<Array<{ incomingY: number; outgoingY: number; incomingOpacity: number; outgoingOpacity: number }>>((resolve) => {
        function capture(event: Event) {
          const target = event.target as HTMLElement;
          if ((event as TransitionEvent).propertyName !== "opacity" || target.dataset.current !== "true" || !target.closest("[data-owner-card]")) return;
          scope.removeEventListener("transitionrun", capture);
          resolve(Array.from(scope.querySelectorAll("[data-owner-text-swap]"), (slot) => {
            const incoming = slot.querySelector('[data-current="true"]')!;
            const outgoing = slot.querySelector('[data-outgoing]')!;
            for (const copy of [incoming, outgoing]) {
              copy.getAnimations().forEach((animation) => { animation.currentTime = 70; });
            }
            const entering = getComputedStyle(incoming);
            const leaving = getComputedStyle(outgoing);
            return {
              incomingY: Number.parseFloat(entering.translate.split(" ")[1]),
              outgoingY: Number.parseFloat(leaving.translate.split(" ")[1]),
              incomingOpacity: Number(entering.opacity),
              outgoingOpacity: Number(leaving.opacity),
            };
          }));
        }
        scope.addEventListener("transitionrun", capture);
      }),
    }));

    await marcus.press("ArrowDown");
    await expect(layla).toBeChecked();
    await expect(layla).toBeFocused();
    await expect(status).toHaveText("Matter owner changed to ليلى حداد.");
    await expect(ownerCard(page).locator('[data-current="true"]')).toContainText("Out of office until Monday");
    await expect(preview.locator('[data-outgoing][aria-hidden="true"]')).toHaveCount(3);

    const frames = await probe.evaluate(({ midSwap }) => midSwap);
    await probe.dispose();
    expect(frames).toHaveLength(3);
    for (const frame of frames) {
      expect(frame.incomingY).toBeGreaterThan(0);
      expect(frame.outgoingY).toBeLessThan(0);
      expect(frame.incomingOpacity).toBeGreaterThan(0);
      expect(frame.incomingOpacity).toBeLessThan(1);
      expect(frame.outgoingOpacity).toBeGreaterThan(0);
      expect(frame.outgoingOpacity).toBeLessThan(1);
    }
    expectSameGeometry(await geometry(page), before);

    await layla.press("ArrowDown");
    await expect(status).toHaveText("Matter owner changed to Oluwaseun.");
    await expect(preview.getByRole("listitem").first().locator('[data-current="true"]')).toHaveText("Oluwaseun");
    expectSameGeometry(await geometry(page), before);
  });
});

test.describe("narrow dark RTL with reduced motion", () => {
  test.use({ viewport: { width: 375, height: 1800 }, reducedMotion: "reduce" });

  test("keeps badges and overlap logical, shows photos immediately, and holds layout", async ({ page }) => {
    await page.goto("/components/avatar");
    await page.getByRole("button", { name: /^Right-to-left layout\b/ }).click();
    await page.getByRole("button", { name: "Dark mode", exact: true }).click();
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    const preview = livePreview(page);
    const owner = ownerCard(page);

    const image = teamAvatar(page, "Priya Shah").locator('[data-slot="avatar-image"]');
    await expect(image).toBeVisible();
    await expect(image).toHaveCSS("animation-name", "none");
    await teamAvatar(page, "Marcus O’Connell-Reyes").hover();
    await expect(teamAvatar(page, "Marcus O’Connell-Reyes").locator(':scope > [aria-hidden="true"]')).toHaveCSS("translate", "none");

    // The badge sits at inline end (left in RTL) and keeps a gold fill on the dark surface.
    const avatar = owner.locator('[data-slot="avatar"]');
    const badge = owner.locator('[data-slot="avatar-badge"]');
    await expect(badge).toHaveCSS("background-color", "rgb(252, 210, 24)");
    const [avatarBox, badgeBox] = [await avatar.boundingBox(), await badge.boundingBox()];
    expect(Math.abs(badgeBox!.x - avatarBox!.x)).toBeLessThanOrEqual(1);

    // Owner avatar sits at inline start (right) of its name.
    const nameBox = await owner.getByText("Priya Shah").last().boundingBox();
    expect(avatarBox!.x).toBeGreaterThan(nameBox!.x + nameBox!.width - 1);

    // Grouped avatars advance toward inline end and overlap their predecessor.
    const groupBoxes = await preview
      .getByRole("group", { name: "Matter team" })
      .locator(':scope > [data-slot="avatar"], :scope > [data-slot="avatar-group-count"]')
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON() as DOMRect));
    for (let i = 1; i < groupBoxes.length; i++) {
      expect(groupBoxes[i].right).toBeLessThan(groupBoxes[i - 1].right);
      expect(groupBoxes[i].right).toBeGreaterThan(groupBoxes[i - 1].left);
    }
    await expect(teamAvatar(page, "3 more team members").locator("span")).toHaveCSS("direction", "ltr");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

    const before = await geometry(page);
    const priyaRadio = preview.getByRole("radio", { name: "Priya Shah" });
    await page.getByRole("link", { name: "Skip to content" }).press("Enter");
    await tabTo(page, priyaRadio);
    await page.keyboard.press("ArrowDown");
    await expect(preview.getByRole("radio", { name: "Marcus O’Connell-Reyes" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(preview.getByRole("radio", { name: "ليلى حداد" })).toBeChecked();
    await expect(owner.locator('[data-current="true"]')).toContainText("ليلى حداد");
    await expect(owner.locator('[data-slot="avatar-fallback"]')).toHaveText(arabicInitials);
    const message = preview.getByRole("status");
    await expect(message).toHaveText("Matter owner changed to ليلى حداد.");
    const currentCopies = await preview.locator('[data-owner-text-swap] [data-current="true"]').all();
    expect(currentCopies).toHaveLength(3);
    for (const copy of currentCopies) {
      await expect(copy).toHaveCSS("transition-property", "none");
      await expect(copy).toHaveCSS("opacity", "1");
    }
    expectSameGeometry(await geometry(page), before);

    const outage = preview.getByRole("switch", { name: "Photo service unavailable" });
    await tabTo(page, outage);
    await page.keyboard.press("Space");
    await expect(preview.locator('[data-slot="avatar-image"]')).toHaveCount(0);
    await expect(teamAvatar(page, "Oluwaseun")).toHaveText("O");
    expectSameGeometry(await geometry(page), before);

    const audit = await new AxeBuilder({ page }).include(previewSelector).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
    expect(audit.violations).toEqual([]);
  });
});
