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

/** @type {import('next').NextConfig} */
const nextConfig = withTM({
  reactStrictMode: false,
  swcMinify: false,
  images: {
    domains: [
      "localhost",
      "oqt.binarymarvels.com",
      "vercel.app",
      "api.onlinequrantutor.co.uk",
      "api.oqt-prod-testing.binarymarvels.com",
      "api-oht-staging.binarymarvels.com",
      "api.oqt-prod-testing.binarymarvels.com",
      "api.oqt-staging.binarymarvels.com",
      "randomuser.me",
      "affairs-fire-itself-brothers.trycloudflare.com",
      "api.oqt-staging.mytutorhub.co",
      "api.oqt-pre-prod.binarymarvels.com",
      "api.oqt.binarymarvels.com",
    ],
  },
});

module.exports = nextConfig;
