import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parse } from "dotenv";
import { defineConfig } from "vitest/config";
import { hostedTestTarget } from "./tests/helpers/hosted-target";

// `npm run test:supabase`: the *.supabase.test.ts files, against a separate
// Supabase test project only. Checked here, before any test file loads, and
// again inside the test file. The shell's values win over .env.local, as with
// dotenv in the test file.
const file = fileURLToPath(new URL(".env.local", import.meta.url));
const local = existsSync(file) ? parse(readFileSync(file)) : {};
// Throws, with the reason, unless SUPABASE_TEST_URL names another project.
hostedTestTarget({ ...local, ...process.env });

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    include: ["tests/**/*.supabase.test.ts"],
    testTimeout: 30_000,
  },
});
