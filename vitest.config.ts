import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

// `npm test` never reaches a hosted project: the *.supabase.test.ts files
// write rows through the Data API, so they're always excluded here. They run
// only through `npm run test:supabase` (vitest.supabase.config.ts), which
// refuses to start unless it's pointed at a separate test project.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    exclude: [...configDefaults.exclude, "tests/**/*.supabase.test.ts"],
    testTimeout: 30_000,
    // Hooks start an in-process Postgres per file, several at once: slow on a busy machine.
    hookTimeout: 30_000,
  },
});
