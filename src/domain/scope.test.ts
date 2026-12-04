import { describe, expect, it } from "vitest";
import type { Dashboard } from "./dashboard";
import { readScope } from "./scope";

const dashboard: Dashboard = {
  pages: [
    { name: "Sales", components: [] },
    { name: "Targets", components: [] },
  ],
};

describe("readScope", () => {
  it("is everything when no part is named", () => {
    expect(readScope([], dashboard)).toEqual({ ok: true, scope: [] });
  });

  it("puts the parts in the definition's order, each once", () => {
    expect(
      readScope(
        ["page:Targets", "settings", "page:Sales", "sources", "page:Targets"],
        dashboard,
      ),
    ).toEqual({
      ok: true,
      scope: [
        { kind: "sources" },
        { kind: "settings" },
        { kind: "page", name: "Sales" },
        { kind: "page", name: "Targets" },
      ],
    });
  });

  it("refuses a part it does not know", () => {
    expect(readScope(["pages"], dashboard)).toEqual({
      ok: false,
      problem: { kind: "unknownPart", part: "pages" },
    });
    expect(readScope(["page:"], dashboard)).toEqual({
      ok: false,
      problem: { kind: "unknownPart", part: "page:" },
    });
  });

  it("refuses a page the definition does not have", () => {
    expect(readScope(["page:Costs"], dashboard)).toEqual({
      ok: false,
      problem: { kind: "noSuchPage", name: "Costs" },
    });
  });
});
