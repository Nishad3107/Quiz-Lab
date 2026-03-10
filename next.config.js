/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  output: "standalone",
  experimental: {
    typedRoutes: true,
    optimizePackageImports: ["framer-motion", "@react-three/fiber", "@react-three/drei"]
  },
  images: {
    formats: ["image/avif", "image/webp"]
  }
};

module.exports = nextConfig;
