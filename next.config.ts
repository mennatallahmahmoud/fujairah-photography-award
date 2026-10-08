// import type { NextConfig } from "next";

// const nextConfig: NextConfig = {
//   output: "export",
//   trailingSlash: true,
//   reactCompiler: true,

//   basePath: "/Menna/fujairah-photography-award",

//   images: {
//     unoptimized: true,
//   },
// };

// export default nextConfig;
import type { NextConfig } from "next";

const isProduction = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  reactCompiler: true,

  ...(isProduction && {
    basePath: "/Menna/fujairah-photography-award",
  }),

  images: {
    unoptimized: true,
  },
};

export default nextConfig;