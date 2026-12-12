import * as React from "react"
import {
  createHighlighterCore,
  getTokenStyleObject,
  type GrammarState,
  type HighlighterCore,
  type ThemeRegistration,
} from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"

// Add the languages you need. Each one loads the first time it is used.
const languages = {
  bash: () => import("shiki/langs/shellscript.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  diff: () => import("shiki/langs/diff.mjs"),
  html: () => import("shiki/langs/html.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  jsx: () => import("shiki/langs/jsx.mjs"),
  markdown: () => import("shiki/langs/markdown.mjs"),
  python: () => import("shiki/langs/python.mjs"),
  sql: () => import("shiki/langs/sql.mjs"),
  tsx: () => import("shiki/langs/tsx.mjs"),
  typescript: () => import("shiki/langs/typescript.mjs"),
  yaml: () => import("shiki/langs/yaml.mjs"),
}

const aliases: Record<string, keyof typeof languages> = {
  js: "javascript",
  md: "markdown",
  py: "python",
  sh: "bash",
  shell: "bash",
  shellscript: "bash",
  ts: "typescript",
  yml: "yaml",
  zsh: "bash",
}

let highlighter: Promise<HighlighterCore> | undefined

const codeTheme = {
  name: "siui",
  type: "dark",
  colors: {
    "editor.foreground": "var(--foreground)",
    "editor.background": "var(--background)",
  },
  tokenColors: [
    { scope: "comment", settings: { foreground: "var(--muted-foreground)", fontStyle: "italic" } },
    { scope: ["keyword", "storage", "markup.bold", "markup.heading"], settings: { fontStyle: "bold" } },
    { scope: ["markup.italic", "string.quoted.docstring"], settings: { fontStyle: "italic" } },
    { scope: ["markup.underline", "markup.changed"], settings: { fontStyle: "underline" } },
    { scope: "markup.inserted", settings: { fontStyle: "bold" } },
    { scope: "markup.deleted", settings: { fontStyle: "strikethrough" } },
  ],
} satisfies ThemeRegistration

function getHighlighter() {
  highlighter ??= createHighlighterCore({
    themes: [codeTheme],
    langs: [],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  })

  return highlighter
}

function getLanguage(language: string) {
  const name = language.toLowerCase()

  if (name === "ansi") {
    return name
  }

  if (name in languages) {
    return name as keyof typeof languages
  }

  return aliases[name] ?? null
}

// Loads a language and returns a highlighter for it, or null for a language
// that is not listed.
export async function loadHighlighter(language: string) {
  const lang = getLanguage(language)

  if (!lang) {
    return null
  }

  const shiki = await getHighlighter()

  if (lang !== "ansi" && !shiki.getLoadedLanguages().includes(lang)) {
    await shiki.loadLanguage(languages[lang])
  }

  return {
    // Returns one React node per line, and the grammar state after the last
    // line. Pass that state back to continue where the code left off.
    highlight(code: string, state?: GrammarState) {
      const tokenize = (text: string) =>
        shiki.codeToTokens(text, {
          lang,
          theme: codeTheme.name,
          grammarState: state,
        }).tokens

      // ANSI has no grammar state, so each line is tokenized on its own and
      // gets the same colors whether it arrives in one piece or streams.
      const tokens =
        lang === "ansi"
          ? code.split("\n").flatMap((line) => tokenize(line))
          : tokenize(code)

      return {
        lines: tokens.map((line) =>
          line.map((token, index) => {
            const style = getTokenStyleObject(token)

            return (
              <span
                key={index}
                style={{
                  // Terminal output can contain arbitrary RGB escapes. Keep emphasis and
                  // represent any ANSI background with the same neutral surface token.
                  color: lang === "ansi" ? undefined : style.color,
                  backgroundColor: lang === "ansi" && token.bgColor ? "var(--muted)" : undefined,
                  fontStyle: style["font-style"],
                  fontWeight: style["font-weight"],
                  textDecoration: style["text-decoration"],
                }}
              >
                {token.content}
              </span>
            )
          })
        ),
        state: shiki.getLastGrammarState(tokens),
      }
    },
  }
}

// Returns one React node per line, or null for a language that is not listed.
export async function highlightCode(code: string, language: string) {
  const highlighter = await loadHighlighter(language)

  return highlighter ? highlighter.highlight(code).lines : null
}
