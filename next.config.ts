import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // No upgrade reminders in `next dev`/`next build`, and no upgrade block in
    // AGENTS.md telling coding agents to act on them. Security fixes are
    // tracked with `npm audit` instead.
    agentUpgrade: false,
  },
};

export default nextConfig;
