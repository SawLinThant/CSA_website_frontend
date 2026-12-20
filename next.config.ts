import type { NextConfig } from "next";

function backendUploadPattern() {
  const apiBaseUrl = process.env.API_BASE_URL;
  if (!apiBaseUrl) return [];

  try {
    const url = new URL(apiBaseUrl);
    const protocol = url.protocol.replace(":", "");
    if (protocol !== "http" && protocol !== "https") return [];

    return [
      {
        protocol: protocol as "http" | "https",
        hostname: url.hostname,
        ...(url.port ? { port: url.port } : {}),
        pathname: "/upload/**",
      },
    ];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    serverActions: {
      bodySizeLimit: "5mb",
    },
  },
  images: {
    // Next.js blocks optimization of images hosted on local IPs unless this is enabled.
    // remotePatterns below limits local requests to /upload on the backend at port 4000.
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "hyttogquyukmgowygxfe.supabase.co",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "4000",
        pathname: "/upload/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "4000",
        pathname: "/upload/**",
      },
      ...backendUploadPattern(),
    ],
  },
  async headers() {
    // CSP is set per-request in `src/middleware.ts` (nonce + strict-dynamic) so Next.js inline scripts work.
    const commonHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      {
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
      },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
    ];

    return [
      {
        source: "/(.*)",
        headers: commonHeaders,
      },
    ];
  },
};

export default nextConfig;
