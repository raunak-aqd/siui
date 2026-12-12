import { ArrowRight } from "@/lib/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { readdir } from "node:fs/promises";
import path from "node:path";

import { catalog, catalogGroups, componentHref } from "../../lib/catalog";

const hoverMotion = "motion-safe:transition-[background-color,color] motion-safe:duration-(--siui-duration-slow) motion-safe:ease-siui-in-out";

export const metadata: Metadata = {
  title: "Components",
  description: "Browse live components, interaction guidance, and upstream source files.",
};

export default async function ComponentsPage() {
  const liveFiles = new Set<string>(catalog.map(({ slug }) => `${slug}.tsx`));
  const vendored = await readdir(path.join(process.cwd(), "components", "ui"), {
    withFileTypes: true,
  });
  const upstream = vendored
    .filter((file) => file.isFile() && file.name.endsWith(".tsx") && !liveFiles.has(file.name))
    .map((file) => file.name)
    .sort();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-8 sm:py-16">
      <header className="max-w-2xl pb-10 sm:pb-14">
        <h1 className="font-display text-5xl tracking-tight wrap-anywhere sm:text-7xl">
          Components
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          <bdi>
            Try {catalog.length} live components and see where to use them, how
            they behave from the keyboard, and what changes with reduced motion
            or right-to-left layout.
          </bdi>
        </p>
      </header>

      <div className="space-y-10 sm:space-y-14">
        {catalogGroups.map((group, index) => (
          <section
            aria-labelledby={`catalog-group-${index}`}
            className="grid gap-4 border-t border-border pt-5 md:grid-cols-[minmax(10rem,1fr)_3fr] md:gap-8"
            key={group}
          >
            <h2 className="text-lg font-semibold" id={`catalog-group-${index}`}>
              {group}
            </h2>

            <ul className="-mt-1 grid gap-x-5 sm:grid-cols-2">
              {catalog
                .filter((entry) => entry.group === group)
                .map(({ slug, name, summary }) => (
                  <li className="min-w-0 border-b border-border" key={slug}>
                    <Link
                      className={`group grid h-full grid-cols-[minmax(0,1fr)_auto] items-start gap-3 rounded-md px-3 py-4 hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${hoverMotion}`}
                      href={componentHref(slug)}
                    >
                      <span>
                        <span className="block font-semibold">{name}</span>
                        <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                          <bdi>{summary}</bdi>
                        </span>
                      </span>
                      <ArrowRight
                        aria-hidden="true"
                        className="mt-1 size-4 text-muted-foreground group-hover:text-accent-foreground motion-safe:transition-[color] motion-safe:duration-(--siui-duration-slow) motion-safe:ease-siui-in-out rtl:rotate-180"
                      />
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}

        {upstream.length > 0 && (
          <section
            aria-labelledby="upstream-source"
            className="grid gap-4 border-t border-border pt-5 md:grid-cols-[minmax(10rem,1fr)_3fr] md:gap-8"
          >
            <h2 className="text-lg font-semibold" id="upstream-source">
              Upstream source only
            </h2>
            <details className="min-w-0 rounded-lg border border-border">
              <summary className={`cursor-pointer rounded-lg px-4 py-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${hoverMotion}`}>
                Browse {upstream.length} primitives on GitHub
              </summary>
              <ul className="grid grid-cols-2 gap-x-4 border-t border-border p-2 lg:grid-cols-3">
                {upstream.map((file) => (
                  <li className="min-w-0" key={file}>
                    <a
                      className={`block rounded-md px-2 py-2 font-mono text-sm wrap-anywhere hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${hoverMotion}`}
                      href={`https://github.com/raunak-aqd/siui/blob/main/components/ui/${encodeURIComponent(file)}`}
                    >
                      <bdi dir="ltr">{file.slice(0, -4)}</bdi>
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          </section>
        )}
      </div>
    </div>
  );
}
