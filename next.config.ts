import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: [
        "localhost:3000",
        "127.0.0.1:3000",
        "*.devtunnels.ms",
        "*.inc1.devtunnels.ms",
        "7pc9qslr-3000.inc1.devtunnels.ms",
        "*.app.github.dev",
        "*.ngrok-free.app",
        "*.trycloudflare.com",
        "192.168.29.125:3000",
        "192.168.29.125",
      ],
    },
  },
  allowedDevOrigins: [
    "localhost:3000",
    "127.0.0.1:3000",
    "*.devtunnels.ms",
    "*.inc1.devtunnels.ms",
    "7pc9qslr-3000.inc1.devtunnels.ms",
    "*.app.github.dev",
    "*.ngrok-free.app",
    "*.trycloudflare.com",
    "192.168.29.125:3000",
    "192.168.29.125",
  ],
  async rewrites() {
    if (process.env.USE_EXTERNAL_EXPRESS === "true") {
      return [
        {
          source: "/api/:path*",
          destination: `${process.env.EXPRESS_API_URL || "http://localhost:4000"}/api/:path*`,
        },
      ];
    }
    return [];
  },
};

export default nextConfig;
