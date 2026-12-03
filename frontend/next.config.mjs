/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [],
  },
  async rewrites() {
    const backendUrl = process.env.BACKEND_URL;
    if (!backendUrl) {
      return [];
    }
    const normalizedBackendUrl = /^https?:\/\//i.test(backendUrl)
      ? backendUrl
      : `https://${backendUrl}`;

    return [
      {
        source: "/api/:path*",
        destination: `${normalizedBackendUrl.replace(/\/$/, "")}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
