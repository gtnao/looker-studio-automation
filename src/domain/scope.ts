import type { Dashboard } from "./dashboard";

// A part of a definition a build can be limited to. A report is seldom made
// in one go: its settings change, and pages are added to it, long after the
// first build.
export type Part =
  // The data sources the definition lists, added to the report and set up.
  | { kind: "sources" }
  // What the definition says of the report as a whole.
  | { kind: "settings" }
  // One page, added to the report as a new page after its last.
  | { kind: "page"; name: string };

// The parts a build applies, in the order they are applied. With no part
// named, a build applies the whole definition to an empty report.
export type Scope = Part[];

export type ScopeProblem =
  | { kind: "unknownPart"; part: string }
  | { kind: "noSuchPage"; name: string };

export type ScopeResult =
  | { ok: true; scope: Scope }
  | { ok: false; problem: ScopeProblem };

const pagePrefix = "page:";

// Reads the parts as they are written on the command line: `sources`,
// `settings`, or `page:` and the name of one of the definition's pages.
export function readScope(parts: string[], dashboard: Dashboard): ScopeResult {
  const named: Part[] = [];
  for (const part of parts) {
    if (part === "sources") {
      named.push({ kind: "sources" });
    } else if (part === "settings") {
      named.push({ kind: "settings" });
    } else if (part.startsWith(pagePrefix) && part.length > pagePrefix.length) {
      const name = part.slice(pagePrefix.length);
      if (!dashboard.pages.some((page) => page.name === name)) {
        return { ok: false, problem: { kind: "noSuchPage", name } };
      }
      named.push({ kind: "page", name });
    } else {
      return { ok: false, problem: { kind: "unknownPart", part } };
    }
  }
  // Whatever order the parts were named in, they are applied in the
  // definition's: the data sources, the settings, then the pages as the definition lists them.
  const pages = dashboard.pages.flatMap((page) =>
    named.some((part) => part.kind === "page" && part.name === page.name)
      ? [{ kind: "page", name: page.name } as const]
      : [],
  );
  return {
    ok: true,
    scope: [
      ...(named.some((part) => part.kind === "sources")
        ? [{ kind: "sources" } as const]
        : []),
      ...(named.some((part) => part.kind === "settings")
        ? [{ kind: "settings" } as const]
        : []),
      ...(pages as Part[]),
    ],
  };
}
