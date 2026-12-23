import type { NextConfig } from 'next';

/**
 * `STATIC_EXPORT=1` builds the site as plain files for shared hosting, where
 * the chat API runs separately (see docs/deployment.md). A static export cannot
 * contain API routes, so those are named `route.api.ts` and only picked up when
 * `api.ts` is one of the page extensions.
 */
const staticExport = process.env.STATIC_EXPORT === '1';

const nextConfig: NextConfig = {
  output: staticExport ? 'export' : undefined,
  distDir: staticExport ? 'dist/site' : '.next',
  pageExtensions: staticExport ? ['tsx', 'ts'] : ['tsx', 'ts', 'api.ts'],
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
