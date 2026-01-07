/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["puppeteer"],
  experimental: {
    instrumentationHook: true,
  },
  images: {
    domains: ["logo.clearbit.com"],
  },
};

export default nextConfig;
