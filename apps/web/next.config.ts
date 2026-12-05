import type { NextConfig } from "next";

// На стенде /api маршрутизирует Caddy. Локально web и api живут на разных
// портах, поэтому в dev проксируем /api сами, чтобы cookie сессии оставалась
// на одном origin.
const apiDevOrigin = process.env.API_DEV_ORIGIN;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async rewrites() {
    if (!apiDevOrigin) return [];
    return [{ source: "/api/:path*", destination: `${apiDevOrigin}/api/:path*` }];
  },
};

export default nextConfig;
