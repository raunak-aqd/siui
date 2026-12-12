import { readFileSync } from "node:fs"
import { join } from "node:path"
import { expect, test } from "@playwright/test"

// Plain CSS :hover must sit inside @media (hover: hover) so touch devices never
// keep a sticky hover after a tap. Tailwind hover: variants are already gated.
const files = [
  "app/globals.css",
  "components/ui/accordion.css",
  "components/ui/alert.css",
  "components/ui/checkbox.module.css",
  "components/ui/code-block.module.css",
  "components/ui/radio-group.css",
  "components/ui/scroll-area.module.css",
  "components/ui/tabs.module.css",
  "components/ui/toggle-group.module.css",
  "components/ui/typeset.css",
  "components/specimens/button-group.module.css",
  "components/specimens/card.module.css",
  "components/specimens/collapsible.module.css",
  "components/specimens/marker.module.css",
]

function ungatedHoverRules(css: string) {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const stack: string[] = []
  const found: string[] = []
  let prelude = ""
  for (const char of source) {
    if (char === "{") {
      const rule = prelude.trim()
      const gated = stack.some((entry) => /^@media\b[^{]*\(\s*hover\s*:\s*hover\s*\)/.test(entry))
      if (!rule.startsWith("@") && /:hover\b/.test(rule) && !gated) found.push(rule)
      stack.push(rule)
      prelude = ""
    } else if (char === "}") {
      stack.pop()
      prelude = ""
    } else if (char === ";") {
      prelude = ""
    } else {
      prelude += char
    }
  }
  return found
}

test("gates every plain CSS hover behind a hover-capable pointer", () => {
  const offenders = files.flatMap((file) =>
    ungatedHoverRules(readFileSync(join(__dirname, "..", file), "utf8")).map((rule) => `${file}: ${rule}`)
  )
  expect(offenders).toEqual([])
  // The parser catches an ungated rule.
  expect(ungatedHoverRules("a:hover { color: red }")).toEqual(["a:hover"])
  expect(ungatedHoverRules("@media (hover: hover) { a:hover { color: red } }")).toEqual([])
})
