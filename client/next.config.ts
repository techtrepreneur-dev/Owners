import type { NextConfig } from 'next'

// The frontend is a client of the Express API (NEXT_PUBLIC_API_BASE_URL): no server actions,
// no API routes, no secrets here.
const nextConfig: NextConfig = {
  images: {
    minimumCacheTTL: 86400, // 24 hours
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.amazonaws.com",
        port: "",
        pathname: "/**",
      },
      {
        // R2 public bucket (NEXT_PUBLIC_R2_PUBLIC_URL)
        protocol: "https",
        hostname: "*.r2.dev",
        pathname: "/**",
      }
    ],
  },
}

export default nextConfig
