import type { NextConfig } from "next";

// The Cloudflare-only route.ts is discovered by vinext, never by Next on Vercel.
const nextConfig: NextConfig = process.env.LAB_TARGET === "browser" || process.env.VERCEL === "1" ? {
  pageExtensions: ["tsx", "jsx"],
  env: { NEXT_PUBLIC_LAB_BROWSER: "1" }
} : {};

export default nextConfig;
