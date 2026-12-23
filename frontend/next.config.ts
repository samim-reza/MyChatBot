import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

const shared: NextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
};

/**
 * The site is built as plain files, and the chat API is the separate server in
 * `backend/`. On the live host both share one address. In development, Next.js
 * passes `/api` requests on to the backend.
 */
export default function config(phase: string): NextConfig {
  if (phase !== PHASE_DEVELOPMENT_SERVER) {
    return { ...shared, output: 'export', distDir: 'dist' };
  }
  return {
    ...shared,
    compress: false, // compression would hold back the streamed answers
    rewrites: async () => [
      {
        source: '/api/:path*',
        destination: 'http://127.0.0.1:4000/api/:path*',
      },
    ],
  };
}
