import type { NextConfig } from "next";
import { MEDIA_RIGHTS_HEADERS } from "./lib/ai-policy";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The admin assistants read these documents at request time (lib/admin-ai.ts).
  outputFileTracingIncludes: {
    "/admin/api/*": ["./docs/brand-voice.md", "./docs/landing-rules.md"],
  },
  experimental: {
    globalNotFound: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // 75 is the default; 85 is for photos where softness shows (the service cards).
    qualities: [75, 85],
    // Media already published on the owner's portfolio (Supabase Storage, public bucket "Media").
    remotePatterns: [
      { protocol: "https", hostname: "obnmzsdhleaspbylrxrg.supabase.co", pathname: "/storage/v1/object/public/Media/**" },
    ],
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async headers() {
    return [
      // Every page: images on it are reserved from AI training. Text carries no
      // restriction, so assistants and search can still read it.
      { source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noimageai" }] },
      // Media: no AI training of any kind (Spawning/DeviantArt "noai" and the
      // W3C TDM Reservation Protocol). Audio is also covered in its own route.
      ...["/images/:path*", "/brand/:path*", "/media/:path*", "/_next/image"].map((source) => ({
        source,
        headers: MEDIA_RIGHTS_HEADERS,
      })),
      // An app's raw editor files (public/apps/{slug}/) are only ever shown
      // framed in /{locale}/apps/{slug}/editor; the details page is what gets indexed.
      {
        source: "/apps/:slug/:file(.*\\..*)",
        headers: [{ key: "X-Robots-Tag", value: "noindex, noimageai" }],
      },
    ];
  },
};

export default nextConfig;
