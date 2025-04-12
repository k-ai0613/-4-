import type { NextConfig } from "next";
// @ts-ignore
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true
});

const config = {
  /* config options here */
  eslint: {
    // ESLintエラーがあってもビルドを続行
    ignoreDuringBuilds: true,
  },
  typescript: {
    // TypeScriptエラーがあってもビルドを続行
    ignoreBuildErrors: true,
  }
};

const nextConfig = withPWA(config);

export default nextConfig;
