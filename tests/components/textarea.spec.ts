import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/components/textarea");
  await expect(page.getByRole("heading", { level: 1, name: "Textarea" })).toBeVisible();
});

test("preserves native keyboard editing, selection, focus and resizing", async ({ page }) => {
  const preview = page.getByRole("region", { name: "Live preview" });
  const draft = preview.getByRole("textbox", { name: "Draft reviewer notes" });
  const submitted = preview.getByRole("textbox", { name: "Submitted reviewer notes" });
  const followUp = preview.getByRole("textbox", { name: "Follow-up notes" });

  await expect(draft).toHaveAccessibleDescription("Record any clauses that need a second review. 0 / 300 characters");
  await expect(submitted).toHaveAccessibleDescription("Read-only. You can select and copy these notes.");
  await expect(followUp).toHaveAccessibleDescription("Available when a follow-up review is assigned.");
  await expect(followUp).toBeDisabled();

  await preview.getByText("Draft reviewer notes", { exact: true }).click();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(draft).toBeFocused();
  await expect(draft).toHaveCSS("outline-width", "2px");
  await expect(draft).toHaveCSS("outline-style", "solid");
  await expect(draft).toHaveCSS("transition-property", "box-shadow");
  await expect(draft).toHaveCSS("transition-duration", "0.22s");
  await expect(draft).toHaveCSS("box-shadow", / 0px 0px 8px 1px$/);
  await page.keyboard.type("First");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Second");
  await expect(draft).toHaveValue("First\nSecond");
  await expect(preview.getByText("12 / 300 characters")).toBeVisible();

  await page.keyboard.press("Tab");
  await expect(submitted).toBeFocused();
  await expect(draft).toHaveCSS("box-shadow", "none");
  await expect(submitted).toHaveCSS("outline-width", "2px");
  await expect(submitted).toHaveAttribute("readonly", "");
  const original = await submitted.inputValue();
  await page.keyboard.press("ControlOrMeta+A");
  expect(await submitted.evaluate((field: HTMLTextAreaElement) => field.selectionEnd - field.selectionStart)).toBe(original.length);
  await page.keyboard.type("Changed");
  await expect(submitted).toHaveValue(original);
  await page.keyboard.press("Tab");
  await expect(followUp).not.toBeFocused();
  await expect(submitted).not.toBeFocused();

  await draft.scrollIntoViewIfNeeded();
  const before = (await draft.boundingBox())!;
  const grip = { x: before.x + before.width - 4, y: before.y + before.height - 4 };
  await page.mouse.move(grip.x, grip.y);
  await page.mouse.down();
  await page.mouse.move(grip.x + 40, grip.y + 48, { steps: 6 });
  await page.mouse.up();
  const after = (await draft.boundingBox())!;
  expect(after.height).toBeGreaterThan(before.height);
  expect(after.width).toBe(before.width);
  await expect(preview.getByText("12 / 300 characters")).toBeInViewport();
});

for (const width of [320, 375]) {
  test(`wraps long text and keeps feedback stable in RTL at ${width}px with reduced motion`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.getByRole("button", { name: "Right-to-left layout" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    const preview = page.getByRole("region", { name: "Live preview" });
    const draft = preview.getByRole("textbox", { name: "Draft reviewer notes" });
    const submitted = preview.getByRole("textbox", { name: "Submitted reviewer notes" });
    await preview.getByText("Draft reviewer notes", { exact: true }).click();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(draft).toBeFocused();
    await expect(draft).toHaveCSS("animation-name", "none");
    await expect(draft).toHaveCSS("outline-width", "2px");
    const before = await submitted.boundingBox();
    await page.keyboard.insertText("س".repeat(299));
    await page.keyboard.press("x");
    await page.keyboard.press("y");
    await expect(draft).toHaveValue("س".repeat(299) + "x");
    await expect(preview.getByRole("status")).toHaveText("Character limit reached");
    await expect(draft).toHaveAccessibleDescription(/300 \/ 300 characters Character limit reached/);
    expect(await submitted.boundingBox()).toEqual(before);
    expect(await draft.evaluate((field) => field.scrollWidth <= field.clientWidth && field.scrollHeight > field.clientHeight)).toBe(true);
    expect(await page.locator("html").evaluate((root) => root.scrollWidth)).toBe(width);

    await page.keyboard.press("Backspace");
    await expect(preview.getByRole("status")).toBeEmpty();
    await expect(draft).toHaveAccessibleDescription(/299 \/ 300 characters$/);
    expect(await submitted.boundingBox()).toEqual(before);
  });
}
