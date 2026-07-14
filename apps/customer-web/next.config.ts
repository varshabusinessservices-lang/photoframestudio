import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@hpc/types", "@hpc/ui"],
};

export default nextConfig;

