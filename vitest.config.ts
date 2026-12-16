import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

// `npm test` never reaches a hosted project. The *.supabase.test.ts files
// write rows through the Data API of whatever project .env.local names, so
// they only run through `npm run test:supabase`, never in the default run.
const HOSTED = "tests/**/*.supabase.test.ts";
const hosted = process.env.npm_lifecycle_event === "test:supabase";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    include: hosted ? [HOSTED] : ["tests/**/*.test.ts"],
    exclude: hosted ? configDefaults.exclude : [...configDefaults.exclude, HOSTED],
    testTimeout: 30_000,
  },
});
