/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pwzbmvzzmekpuabebrzn.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/item-photos/**",
        search: "",
      },
    ],
  },
};

module.exports = nextConfig;
