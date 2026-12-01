import { defineCommand, runMain } from "citty";

runMain(
  defineCommand({
    meta: { name: "looker-studio-automation" },
    subCommands: {
      build: () => import("./build").then((module) => module.default),
    },
  }),
);
