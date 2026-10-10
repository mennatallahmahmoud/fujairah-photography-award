import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  reactCompiler: true,
  basePath: "/Menna/fujairah-photography-award",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;