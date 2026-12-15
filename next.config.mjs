/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  images: {
    // Campaign imagery is compressed offline and served directly as WebP.
    unoptimized: true,
  },
};

export default nextConfig;
