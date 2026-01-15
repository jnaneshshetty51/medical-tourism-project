import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    '@medical-tourism-project/shared-ui',
    '@medical-tourism-project/shared-constants',
    '@medical-tourism-project/shared-utilities',
    '@medical-tourism-project/shared-api-contracts',
    '@medical-tourism-project/shared-validation',
    '@medical-tourism-project/shared-auth',
  ],
};

export default nextConfig;
