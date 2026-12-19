import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  devIndicators: false,
  poweredByHeader: false,
  experimental: { optimizePackageImports: ["lucide-react", "radix-ui"] },
}
export default nextConfig
