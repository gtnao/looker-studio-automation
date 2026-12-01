import { readFile } from "node:fs/promises";
import { parse } from "yaml";
import { type Dashboard, dashboardSchema } from "@/domain/dashboard";

export type DashboardFile =
  | { ok: true; dashboard: Dashboard }
  | { ok: false; issues: string[] };

export async function readDashboardFile(path: string): Promise<DashboardFile> {
  const parsed = dashboardSchema.safeParse(parse(await readFile(path, "utf8")));
  if (parsed.success) {
    return { ok: true, dashboard: parsed.data };
  }
  return {
    ok: false,
    issues: parsed.error.issues.map(
      (issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`,
    ),
  };
}
