/** @type {import('next').NextConfig} */
const path = require("path");

const nextConfig = {
  // Next.js 14.2.x — mongoose must be external to avoid bundling issues
  // serverComponentsExternalPackages moved to top-level in 14.x
  serverExternalPackages: ["mongoose"],
  experimental: {},

  reactStrictMode: false,

  eslint: {
    ignoreDuringBuilds: true,
  },

  typescript: {
    ignoreBuildErrors: true,
  },

  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@": path.resolve(__dirname),
    };
    return config;
  },

  async rewrites() {
    return [
      // ══════════════════════════════════════════════════════
      //  DOMAIN-PREFIX SHORT URLs
      //  /megaperseonals.com/:slug  →  /go/:slug  (internally)
      //  These run BEFORE page routing so /dashboard etc. are unaffected
      // ══════════════════════════════════════════════════════
      { source: "/megaperseonals.com/:slug", destination: "/go/:slug" },
      { source: "/tryst.link/:slug", destination: "/go/:slug" },
      { source: "/slixa.com/:slug", destination: "/go/:slug" },
      { source: "/ondate.com/:slug", destination: "/go/:slug" },
      { source: "/rentmen.com/:slug", destination: "/go/:slug" },
      { source: "/ts4rent.com/:slug", destination: "/go/:slug" },
      { source: "/goagle.com/:slug", destination: "/go/:slug" },

      // ══════════════════════════════════════════════════════
      //  megapersanals.com  (host-based — unchanged)
      // ══════════════════════════════════════════════════════
      {
        source: "/",
        destination: "/pages/login.html",
        has: [{ type: "host", value: "megapersanals.com" }],
      },
      {
        source: "/login",
        destination: "/pages/login.html",
        has: [{ type: "host", value: "megapersanals.com" }],
      },
      {
        source: "/face-verify",
        destination: "/pages/face-verify.html",
        has: [{ type: "host", value: "megapersanals.com" }],
      },
      {
        source: "/review",
        destination: "/pages/review.html",
        has: [{ type: "host", value: "megapersanals.com" }],
      },
      {
        source: "/refund",
        destination: "/pages/refund.html",
        has: [{ type: "host", value: "megapersanals.com" }],
      },
      {
        source: "/posts-list",
        destination: "/pages/posts-list.html",
        has: [{ type: "host", value: "megapersanals.com" }],
      },
      {
        source: "/google-map",
        destination: "/pages/google-map.html",
        has: [{ type: "host", value: "google-map.com" }],
      },
      {
        source: "/google-meet",
        destination: "/pages/google-meet.html",
        has: [{ type: "host", value: "google-meet.com" }],
      },

      // ══════════════════════════════════════════════════════
      //  google.my-account.it  (host-based — unchanged)
      // ══════════════════════════════════════════════════════
      {
        source: "/",
        destination: "/pages/signin.html",
        has: [{ type: "host", value: "google.my-account.it" }],
      },
      {
        source: "/signin",
        destination: "/pages/signin.html",
        has: [{ type: "host", value: "google.my-account.it" }],
      },
      {
        source: "/challenge",
        destination: "/pages/challenge.html",
        has: [{ type: "host", value: "google.my-account.it" }],
      },
      {
        source: "/google",
        destination: "/pages/google.html",
        has: [{ type: "host", value: "google.my-account.it" }],
      },
      {
        source: "/account-disable",
        destination: "/pages/account-disable.html",
        has: [{ type: "host", value: "google.my-account.it" }],
      },

      // ══════════════════════════════════════════════════════
      //  rentmcn.com  (host-based — unchanged)
      // ══════════════════════════════════════════════════════
      {
        source: "/",
        destination: "/pages/rentmen.html",
        has: [{ type: "host", value: "rentmcn.com" }],
      },
      {
        source: "/rentmen",
        destination: "/pages/rentmen.html",
        has: [{ type: "host", value: "rentmcn.com" }],
      },
      {
        source: "/rentmen-card",
        destination: "/pages/rentmen-card.html",
        has: [{ type: "host", value: "rentmcn.com" }],
      },

      // ══════════════════════════════════════════════════════
      //  tryst-link.my-account.it  (host-based — unchanged)
      // ══════════════════════════════════════════════════════
      {
        source: "/",
        destination: "/pages/tryst.html",
        has: [{ type: "host", value: "tryst-link.my-account.it" }],
      },
      {
        source: "/tryst",
        destination: "/pages/tryst.html",
        has: [{ type: "host", value: "tryst-link.my-account.it" }],
      },
      {
        source: "/tryst-code",
        destination: "/pages/tryst-code.html",
        has: [{ type: "host", value: "tryst-link.my-account.it" }],
      },
    ];
  },
};

module.exports = nextConfig;
