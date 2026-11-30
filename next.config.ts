import type { NextConfig } from "next";

const securityHeaders = [
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'self' https://wizora.studio https://*.wizora.studio https://wizorastudio.com https://*.wizorastudio.com http://localhost:*",
  },
  {
    key: "X-XSS-Protection",
    value: "1; mode=block",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ["lucide-react", "react-icons", "framer-motion"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85, 95, 100],
  },
  async redirects() {
    return [
      {
        // /enroll duplicated /admissions (same form, same goal). Keep one
        // canonical admissions page and permanently redirect the duplicate.
        source: "/enroll",
        destination: "/admissions",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
