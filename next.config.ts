import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/game",
        destination: "/game/farm/",
        permanent: false,
      },
      {
        source: "/farm",
        destination: "/game/farm/",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
