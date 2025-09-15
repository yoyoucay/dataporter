import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false, 
  basePath: process?.env?.NEXT_PUBLIC_BASEPATH?.slice(0,-1), // Set your desired base path
  assetPrefix: process?.env?.NEXT_PUBLIC_BASEPATH,
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/,
      use: ["@svgr/webpack"],
    });
    return config;
  },
};

export default nextConfig;
