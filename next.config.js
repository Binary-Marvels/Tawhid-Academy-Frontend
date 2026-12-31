const withTM = require("next-transpile-modules")([
  "antd",
  "antd-img-crop",
  "@ant-design/icons",
  "@ant-design/icons-svg",
  "rc-util",
  "rc-picker",
  "rc-select",
  "rc-tree",
  "rc-table",
  "rc-tabs",
  "rc-input",
  "rc-textarea",
  "rc-pagination",
  "rc-notification",
  "rc-tooltip",
  "rc-dropdown",
  "rc-menu",
  "rc-motion",
]);

// Backends that serve uploaded images
const backendHosts = [
  process.env.NEXT_PUBLIC_BACKEND_URL,
  process.env.NEXT_PUBLIC_STUDENT_BACKEND_URL,
]
  .filter(Boolean)
  .map((url) => new URL(url).hostname);

/** @type {import('next').NextConfig} */
const nextConfig = withTM({
  reactStrictMode: false,
  swcMinify: false,
  images: {
    domains: [
      "localhost",
      ...backendHosts,
      "vercel.app",
      "api-oht-staging.binarymarvels.com",
      "randomuser.me",
      "affairs-fire-itself-brothers.trycloudflare.com",
    ],
  },
});

module.exports = nextConfig;
