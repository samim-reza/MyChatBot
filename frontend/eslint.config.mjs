import { FlatCompat } from '@eslint/eslintrc';

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

// Used for the whole repo: `npm run lint` in the root.
const config = [
  {
    ignores: ['**/.next/**', '**/dist/**', '**/public/**', '**/next-env.d.ts'],
  },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  { settings: { next: { rootDir: 'frontend/' } } },
];

export default config;
