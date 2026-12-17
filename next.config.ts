import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{
      source: "/:path*",
      has: [{ type: "host", value: "sathishkumarv\\.dev" }],
      destination: "https://www.sathishkumarv.dev/:path*",
      permanent: true,
    }];
  },
};

export default nextConfig;
