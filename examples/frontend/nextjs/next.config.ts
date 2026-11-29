import type { NextConfig } from 'next';

const config: NextConfig = {
  // Workspace packages ship TypeScript sources in this monorepo.
  transpilePackages: ['@examples/shared'],
};

export default config;
