import { build } from "esbuild";
import type { ScriptBundler } from "@/ports/script-bundler";

type Config = {
  // The module whose exported `run(plan)` applies a plan in the page.
  entry: string;
  sourceRoot: string;
};

export function createEsbuildScriptBundler(config: Config): ScriptBundler {
  return {
    async bundle({ plan, log }) {
      const result = await build({
        entryPoints: [config.entry],
        alias: { "@": config.sourceRoot },
        bundle: true,
        write: false,
        format: "iife",
        globalName: runtimeGlobal,
        target: "es2022",
        // The editor's page is served as UTF-8, and the labels it is searched
        // for are easier to read in the output unescaped.
        charset: "utf8",
        // `void`, so a console the script is pasted into prints nothing for
        // the call, and a tool that evaluates it does not wait out the run.
        footer: {
          js: `void ${runtimeGlobal}.run(${JSON.stringify(plan)}, ${JSON.stringify({ log })});`,
        },
      });
      const output = result.outputFiles[0];
      if (output == null) {
        throw new Error("esbuild produced no output");
      }
      return output.text;
    },
  };
}

const runtimeGlobal = "lookerStudioAutomation";
