import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { defineCommand } from "citty";
import { createEsbuildScriptBundler } from "@/adapters/esbuild/script-bundler";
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
  },
  run: async ({ args }) => {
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

    const { script } = await buildScript({
      deps: { scriptBundler },
      input: { dashboard: file.dashboard },
    });

    await writeFile(args.output, script, "utf8");
    console.info(`Wrote ${args.output}`);
  },
});
