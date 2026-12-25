import type { NextConfig } from "next";

const isDevelopment =
  process.env.NODE_ENV === "development";

/**
 * What pages may load and do. Next.js puts small scripts
 * into its pages, so inline scripts have to be allowed.
 */
const contentRules = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDevelopment ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  // Nobody can put the approval page into their own page.
  "frame-ancestors 'none'",
].join("; ");

/** Without it, lock files in folders above are considered. */
const projectFolder = import.meta.dirname;

const nextConfiguration: NextConfig = {
  outputFileTracingRoot: projectFolder,
  turbopack: { root: projectFolder },
  poweredByHeader: false,
  // The badge covers the account menu. Errors still show.
  devIndicators: false,
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        {
          key: "Content-Security-Policy",
          value: contentRules,
        },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "same-origin" },
        {
          key: "Permissions-Policy",
          value: "camera=(), microphone=(), geolocation=()",
        },
        {
          key: "Strict-Transport-Security",
          value: "max-age=31536000",
        },
      ],
    },
  ],
};

export default nextConfiguration;
