import type { NextConfig } from "next";

const corsHeaders = [
  { key: "Access-Control-Allow-Origin", value: "*" },
  { key: "Access-Control-Allow-Methods", value: "GET,POST,OPTIONS" },
  { key: "Access-Control-Allow-Headers", value: "Content-Type" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/.well-known/solana-actions.json",
        headers: corsHeaders,
      },
      {
        source: "/api/actions/:path*",
        headers: corsHeaders,
      },
    ];
  },
};

export default nextConfig;
