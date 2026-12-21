import type { NextConfig } from "next";
import { totalmem } from "node:os";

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

// On low-memory Windows machines the dev cache compaction can compete
// with the compiler for RAM and disk for tens of seconds per edit.
const lowMemoryDev =
  process.env.NODE_ENV === "development" &&
  process.platform === "win32" &&
  totalmem() <= 12 * 1024 ** 3;

const nextConfig: NextConfig = {
  experimental: {
    ...(lowMemoryDev && {
      turbopackFileSystemCacheForDev: false,
      turbopackInputSourceMaps: false,
    }),
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  images: {
    // Serve AVIF first (smaller at equal visual quality), with WebP fallback.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
    qualities: [75, 85, 95, 100],
    // Cap delivered widths at the largest size any hero actually displays,
    // so large source files are not sent to browsers at full resolution.
    deviceSizes: [360, 480, 640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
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
      // Old blog slugs that Google still ranks/shows but now 404 because the
      // slug changed. Permanently redirect each old URL to its current post
      // so rankings and visitors are not lost (found via GSC 16 Dec 2026).
      {
        source: "/blog/how-to-learn-makharij-al-huroof",
        destination: "/blog/makharij-al-huroof-for-beginners",
        permanent: true,
      },
      {
        source: "/blog/best-age-to-start-hifz-for-kids",
        destination: "/blog/best-age-to-start-hifz",
        permanent: true,
      },
      {
        source: "/blog/how-long-does-it-take-to-memorize-quran",
        destination: "/blog/how-long-to-memorize-quran",
        permanent: true,
      },
      {
        source: "/blog/learn-noorani-qaida-online-beginners",
        destination: "/blog/learn-noorani-qaida-online-for-beginners",
        permanent: true,
      },
      {
        source: "/blog/quran-classes-for-sisters-guide",
        destination: "/blog/quran-classes-for-sisters-with-female-teacher",
        permanent: true,
      },
      {
        source: "/blog/ramadan-quran-routine-for-kids",
        destination: "/blog",
        permanent: true,
      },
      {
        source: "/book-trial",
        destination: "/free-trial",
        permanent: true,
      },
      {
        source: "/saudi-arabia",
        destination: "/online-quran-classes-saudi-arabia",
        permanent: true,
      },
      {
        source: "/courses/adults",
        destination: "/quran-classes-for-adults",
        permanent: true,
      },
      {
        source: "/courses/quranic-arabic",
        destination: "/courses/arabic",
        permanent: true,
      },
      {
        source: "/courses/urdu",
        destination: "/pricing",
        permanent: true,
      },
      // Additional old blog/course slugs returning 404 (4 reported + 1 removed
      // course found in git history commit e246558).
      {
        source: "/blog/how-long-does-it-take-to-memorize-the-quran",
        destination: "/blog/how-long-to-memorize-quran",
        permanent: true,
      },
      {
        source: "/blog/makharij-al-huroof",
        destination: "/blog/makharij-al-huroof-for-beginners",
        permanent: true,
      },
      {
        source: "/blog/daily-duas",
        destination: "/blog/daily-islamic-duas-and-salah-guide-for-kids",
        permanent: true,
      },
      {
        source: "/courses/hifz-program",
        destination: "/courses/hifz",
        permanent: true,
      },
      {
        source: "/courses/islamic-studies",
        destination: "/courses",
        permanent: true,
      },
      {
        source: "/blog/makharij-for-beginners",
        destination: "/blog/makharij-al-huroof-for-beginners",
        permanent: true,
      },
      {
        source: "/blog/madd-rules-in-tajweed",
        destination: "/blog/madd-rules-in-tajweed-for-beginners",
        permanent: true,
      },
      {
        source: "/blog/how-long-does-it-take-to-learn-quran",
        destination: "/blog/how-long-to-learn-to-read-quran",
        permanent: true,
      },
      // Redirect legacy local image extensions to their genuine PNG equivalents
      // so stale DB rows, social crawlers, and cached URLs never 404.
      {
        source: "/images/:path(.*)\\.webp",
        destination: "/images/:path.png",
        permanent: true,
      },
      {
        source: "/images/:path(.*)\\.avif",
        destination: "/images/:path.png",
        permanent: true,
      },
      {
        source: "/images/:path(.*)\\.jpg",
        destination: "/images/:path.png",
        permanent: true,
      },
      {
        source: "/images/:path(.*)\\.jpeg",
        destination: "/images/:path.png",
        permanent: true,
      },
      {
        source: "/og-image.jpg",
        destination: "/og-image.png",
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
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
