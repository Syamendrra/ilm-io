import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pptxgenjs", "mammoth"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
