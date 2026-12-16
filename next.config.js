/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    scrollRestoration: true,
  },
  transpilePackages: [
    '@uiw/react-md-editor',
    '@uiw/react-markdown-editor',
    '@uiw/react-markdown-preview',
    'asciinema-player',
  ],
};

module.exports = nextConfig;
