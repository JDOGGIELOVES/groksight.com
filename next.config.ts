import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/game",
        destination: "/game/farm",
        permanent: false,
      },
      {
        source: "/farm",
        destination: "/game/farm",
        permanent: false,
      },
      {
        source: "/cyber",
        destination: "/cyberpunk",
        permanent: false,
      },
      {
        source: "/underwater",
        destination: "/ocean",
        permanent: false,
      },
      {
        source: "/prehistoric",
        destination: "/dino",
        permanent: false,
      },
      {
        source: "/dinosaurs",
        destination: "/dino",
        permanent: false,
      },
      {
        source: "/jungle",
        destination: "/safari",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
