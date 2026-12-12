import { expect, test, type Locator } from "@playwright/test";

async function recordToggle(trigger: Locator, activate: () => Promise<void>) {
  const probe = await trigger.evaluateHandle((button) => {
    const slot = document.getElementById(button.getAttribute("aria-controls")!)!;
    const checklist = document.getElementById("motion-checklist")!;
    const chevron = button.querySelector("svg")!;

    function read() {
      return {
        expanded: button.getAttribute("aria-expanded"),
        hidden: slot.getAttribute("aria-hidden"),
        inert: slot.inert,
        focused: document.activeElement === button,
        status: button.parentElement!.querySelector('[role="status"]')!.textContent,
        landmarks: [button, slot, checklist].map((item) => item.getBoundingClientRect().toJSON()),
        scroll: [window.scrollX, window.scrollY],
        chevron: getComputedStyle(chevron).rotate,
        lines: Array.from(slot.children, (line) => {
          const style = getComputedStyle(line);
          return {
            opacity: Number(style.opacity),
            visibility: style.visibility,
            translate: style.translate,
            filter: style.filter,
            duration: style.transitionDuration.split(",")[0],
            delay: style.transitionDelay.split(",")[0],
            animations: line.getAnimations().length,
          };
        }),
      };
    }

    const before = read();
    const changes: ReturnType<typeof read>[] = [];
    const frames = new Promise<ReturnType<typeof read>[]>((resolve) => {
      const observer = new MutationObserver(() => {
        const change = read();
        changes.push(change);
        if (changes.length > 1) return;
        const entries = [change];
        let start: number | undefined;

        function sample(now: number) {
          start ??= now;
          const frame = read();
          entries.push(frame);
          if (now - start >= 260 && frame.lines.every((line) => line.animations === 0)) {
            observer.disconnect();
            resolve(entries);
          } else {
            requestAnimationFrame(sample);
          }
        }

        requestAnimationFrame(sample);
      });
      observer.observe(button, { attributes: true, attributeFilter: ["aria-expanded"] });
    });
    return { before, changes, frames };
  });

  try {
    await activate();
    return await probe.evaluate(async ({ before, changes, frames }) => ({ before, frames: await frames, changes }));
  } finally {
    await probe.dispose();
  }
}

for (const layout of [
  { direction: "ltr", width: 1280, height: 900, hasTouch: false },
  { direction: "rtl", width: 320, height: 812, hasTouch: true },
] as const) {
  test.describe(`text reveal at ${layout.width}px ${layout.direction}`, () => {
    test.use({ hasTouch: layout.hasTouch });

    for (const dark of [false, true]) {
      for (const reducedMotion of ["no-preference", "reduce"] as const) {
        test(`${dark ? "dark" : "light"}, ${reducedMotion}`, async ({ page }) => {
          const reduced = reducedMotion === "reduce";
          await page.setViewportSize({ width: layout.width, height: layout.height });
          await page.emulateMedia({ reducedMotion });
          await page.goto("/design/motion");
          if (layout.direction === "rtl") await page.getByRole("button", { name: "Right-to-left layout" }).click();
          if (dark) await page.getByRole("button", { name: "Dark mode" }).click();
          await expect(page.locator("html")).toHaveAttribute("dir", layout.direction);
          await expect(page.getByRole("button", { name: "Dark mode" })).toHaveAttribute("aria-pressed", String(dark));
          await page.evaluate(() => document.fonts.ready.then(() => undefined));

          const example = page.getByRole("region", { name: "Text reveal" });
          const trigger = example.getByRole("button", { name: "Review note" });
          const heading = example.getByRole("heading", { name: "Confirm the signing authority" });
          const supporting = example.getByRole("paragraph").filter({ hasText: "Check who can sign for each party" });
          await expect(heading).toHaveCount(0);
          await expect(supporting).toHaveCount(0);
          await trigger.scrollIntoViewIfNeeded();
          await trigger.focus();

          const entrance = await recordToggle(trigger, () => layout.hasTouch ? trigger.tap() : trigger.click());
          expect(entrance.before.lines.map((line) => [line.opacity, line.animations])).toEqual([[0, 0], [0, 0]]);
          expect(entrance.frames[0]).toMatchObject({
            expanded: "true", hidden: "false", inert: false, focused: true, status: "Review note available.",
            lines: [{ visibility: "visible" }, { visibility: "visible" }],
          });
          await expect(heading).toHaveCount(1);
          await expect(supporting).toHaveCount(1);
          expect(entrance.frames.at(-1)?.lines.map((line) => line.opacity)).toEqual([1, 1]);
          if (layout.hasTouch) {
            expect(await supporting.evaluate((line) => {
              const range = document.createRange();
              range.selectNodeContents(line);
              return range.getClientRects().length;
            })).toBeGreaterThan(1);
          }

          const exit = await recordToggle(trigger, () => trigger.press("Space"));
          expect(exit.frames[0]).toMatchObject({
            expanded: "false", hidden: "true", inert: true, focused: true, status: "",
          });
          await expect(heading).toHaveCount(0);
          await expect(supporting).toHaveCount(0);
          expect(exit.frames.at(-1)?.lines.map((line) => [line.opacity, line.visibility])).toEqual([[0, "hidden"], [0, "hidden"]]);

          for (const { before, frames } of [entrance, exit]) {
            for (const frame of frames) {
              expect(frame.landmarks).toEqual(before.landmarks);
              expect(frame.scroll).toEqual(before.scroll);
              expect(frame.focused).toBe(true);
            }
          }

          if (reduced) {
            expect(entrance.frames[0].lines.map((line) => [line.opacity, line.animations])).toEqual([[1, 0], [1, 0]]);
            expect(exit.frames[0].lines.map((line) => [line.opacity, line.animations])).toEqual([[0, 0], [0, 0]]);
            expect(entrance.frames[0].chevron).toBe("180deg");
            expect(exit.frames[0].chevron).toBe("none");
          } else {
            await expect(trigger.locator("svg")).toHaveCSS("transition-timing-function", "cubic-bezier(0.645, 0.045, 0.355, 1)");
            const [headline, description] = entrance.frames[0].lines;
            expect([headline.duration, headline.delay, description.duration, description.delay]).toEqual(["0.22s", "0s", "0.22s", "0.02s"]);
            expect(entrance.frames.some(({ lines: [first, second] }) =>
              first.opacity > 0.15 && first.opacity < 0.9 && first.opacity > second.opacity && first.translate !== "0px",
            )).toBe(true);
            expect(entrance.frames.some(({ chevron }) => chevron !== "none" && chevron !== "180deg")).toBe(true);
            expect(exit.frames[0].lines.map((line) => [line.duration, line.delay])).toEqual([["0.18s", "0s"], ["0.18s", "0s"]]);
            const fading = exit.frames.filter(({ lines }) => lines[0].opacity > 0.15 && lines[0].opacity < 0.9);
            expect(fading.length).toBeGreaterThan(0);
            for (const { lines } of fading) {
              expect(lines.map((line) => line.translate)).toEqual(["0px", "0px"]);
              expect(lines[1].filter).toBe("blur(0px)");
            }
          }

          const reversed = await recordToggle(trigger, async () => {
            await trigger.press("Enter");
            await trigger.press("Space");
            await trigger.press("Enter");
          });
          await expect(trigger).toHaveAttribute("aria-expanded", "true");
          await expect(trigger).toBeFocused();
          await expect(heading).toHaveCount(1);
          await expect(supporting).toHaveCount(1);
          expect(reversed.changes.map(({ expanded, inert }) => [expanded, inert]))
            .toEqual([["true", false], ["false", true], ["true", false]]);
          expect(reversed.frames.at(-1)?.lines.map((line) => line.opacity)).toEqual([1, 1]);
          expect(reversed.frames.at(-1)?.landmarks).toEqual(entrance.before.landmarks);
          expect(reversed.frames.at(-1)?.scroll).toEqual(entrance.before.scroll);
        });
      }
    }
  });
}
