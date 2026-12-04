import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { defineCommand } from "citty";
import { createEsbuildScriptBundler } from "@/adapters/esbuild/script-bundler";
import type { ScopeProblem } from "@/domain/scope";
import { buildScript } from "@/usecases/script/build";
import { readDashboardFile } from "./_helpers/dashboard-file";

export default defineCommand({
  meta: {
    name: "build",
    description:
      "Compile a dashboard definition into a script to run in the editor's console",
  },
  args: {
    definition: {
      type: "positional",
      description: "Path of the dashboard YAML",
      required: true,
    },
    output: {
      type: "string",
      alias: "o",
      description: "Path of the script to write",
      required: true,
    },
    only: {
      type: "string",
      description:
        "A part of the definition to build, in place of all of it: sources, settings, or page:<name>. Repeat it to build several",
    },
    log: {
      type: "boolean",
      description:
        "Have the script write every step to the console as it ends, with how long it took and what it waited for",
    },
  },
  run: async ({ args, rawArgs }) => {
    const file = await readDashboardFile(args.definition);
    if (!file.ok) {
      for (const issue of file.issues) {
        console.error(issue);
      }
      process.exitCode = 1;
      return;
    }
    const scriptBundler = createEsbuildScriptBundler({
      entry: fileURLToPath(new URL("../browser/main.ts", import.meta.url)),
      sourceRoot: fileURLToPath(new URL("..", import.meta.url)),
    });

    const built = await buildScript({
      deps: { scriptBundler },
      input: {
        dashboard: file.dashboard,
        only: partsNamed(rawArgs),
        log: args.log === true,
      },
    });
    if (!built.ok) {
      console.error(scopeFailureMessage(built.failure));
      process.exitCode = 1;
      return;
    }

    await writeFile(args.output, built.script, "utf8");
    console.info(`Wrote ${args.output}`);
  },
});

// The option may be given several times, and the parser keeps only the last
// of an option's values, so they are read from the arguments as typed.
function partsNamed(rawArgs: string[]): string[] {
  const parts: string[] = [];
  for (const [index, arg] of rawArgs.entries()) {
    if (arg === "--only") {
      parts.push(rawArgs[index + 1] ?? "");
    } else if (arg.startsWith("--only=")) {
      parts.push(arg.slice("--only=".length));
    }
  }
  return parts;
}

function scopeFailureMessage(failure: ScopeProblem): string {
  switch (failure.kind) {
    case "unknownPart":
      return `--only takes sources, settings or page:<name>, not "${failure.part}"`;
    case "noSuchPage":
      return `The definition has no page named ${failure.name}`;
  }
}
