import { uiConfig } from "@joshadamsaus/vitest-config/ui";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig, mergeConfig } from "vitest/config";

export default mergeConfig(
  uiConfig,
  defineConfig({
    plugins: [react()],
    resolve: {
      // Mirrors the paths in tsconfig.json.
      alias: {
        "@joshadamsaus/ui": fileURLToPath(
          new URL("../ui/src", import.meta.url),
        ),
      },
    },
  }),
);
