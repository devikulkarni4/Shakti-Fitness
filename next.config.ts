import type { NextConfig } from "next";

const config: NextConfig = {
  // Lets a phone on the home Wi-Fi load the development site.
  allowedDevOrigins: ["192.168.*.*"],
  // The development badge covers the Pause button on a phone.
  devIndicators: false,
  // Stops Next.js from adding its own AGENTS.md to this folder.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
