
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  reactCompiler: true,

  ...(process.env.NODE_ENV === "production"
    ? {
        basePath: "/Menna/fujairah-photography-award",
      }
    : {}),

  images: {
    unoptimized: true,
  },
};

export default nextConfig;
