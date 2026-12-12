import { expect, test } from "@playwright/test";

import { directionCookie, modeCookie } from "../../components/guide/navigation";

const titles = [
  "Executed services agreement",
  "Notice of termination",
  "Correspondence about delivery and receipt of the notice",
  "Schedule of losses",
];

test("previews a drop, commits the order, and restores it on cancellation", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/design/motion#motion-list-reorder");
  const example = page.getByRole("region", { name: "Manual list reorder" });
  const list = example.getByRole("list", { name: "Filing order" });
  const names = list.locator("[data-order-title]");
  const handle = list.getByRole("button", { name: `Reorder ${titles[0]}`, exact: true });
  await list.scrollIntoViewIfNeeded();
  await expect(names).toHaveText(titles);

  const first = (await handle.boundingBox())!;
  const last = (await list.getByRole("listitem").last().boundingBox())!;
  const x = first.x + first.width / 2;
  await page.mouse.move(x, first.y + first.height / 2);
  await page.mouse.down();
  await page.mouse.move(x, last.y + last.height / 2 + 8, { steps: 12 });
  await expect(list).toHaveAttribute("data-reordering", "");
  await expect(list.locator("[data-dragged]")).toContainText(titles[0]);
  await expect.poll(() => list.getByRole("listitem").nth(1).evaluate((row) =>
    row.getBoundingClientRect().top < row.parentElement!.getBoundingClientRect().top + 5,
  )).toBe(true);
  await expect(names).toHaveText(titles);

  await page.mouse.up();
  const reordered = [...titles.slice(1), titles[0]];
  await expect(names).toHaveText(reordered);
  await expect(handle).toBeFocused();
  await expect(example.getByRole("status")).toHaveText(`${titles[0]} moved to position 4 of 4.`);
  await expect(list).not.toHaveAttribute("data-reordering", "");
  await list.evaluate(async (element) => {
    await Promise.all(element.getAnimations({ subtree: true }).map((animation) => animation.finished));
  });

  const from = (await handle.boundingBox())!;
  const target = (await list.getByRole("listitem").first().boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2, target.y + target.height / 2 - 6, { steps: 12 });
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(list).not.toHaveAttribute("data-reordering", "");
  await expect(names).toHaveText(reordered);
  await expect(handle).toBeFocused();
});

test("moves wrapped rows by button and keyboard in RTL with reduced motion", async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 320, height: 812 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await context.addCookies([
    { name: directionCookie, value: "rtl", url: baseURL },
    { name: modeCookie, value: "dark", url: baseURL },
  ]);
  await page.goto("/design/motion#motion-list-reorder");
  const example = page.getByRole("region", { name: "Manual list reorder" });
  const list = example.getByRole("list", { name: "Filing order" });
  const names = list.locator("[data-order-title]");
  const up = list.getByRole("button", { name: `Move ${titles[2]} up`, exact: true });

  await up.click();
  await expect(names).toHaveText([titles[0], titles[2], titles[1], titles[3]]);
  await expect(up).toBeFocused();
  await expect(example.getByRole("status")).toHaveText(`${titles[2]} moved to position 2 of 4.`);

  const handle = list.getByRole("button", { name: `Reorder ${titles[2]}`, exact: true });
  await handle.press("ArrowUp");
  await expect(names).toHaveText([titles[2], titles[0], titles[1], titles[3]]);
  await expect(handle).toBeFocused();
  await expect(up).toHaveAttribute("aria-disabled", "true");
  await expect(example.getByRole("status")).toHaveText(`${titles[2]} moved to position 1 of 4.`);
  expect(await list.getByRole("listitem").evaluateAll((rows) => rows.flatMap((row) => row.getAnimations()).length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
