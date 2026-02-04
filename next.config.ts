import type { NextConfig } from "next";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const withPWA = require('next-pwa')({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
});

// eslint-disable-next-line @typescript-eslint/no-require-imports
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

const nextConfig: NextConfig = {
  transpilePackages: [
    '@medical-tourism-project/shared-ui',
    '@medical-tourism-project/shared-constants',
    '@medical-tourism-project/shared-utilities',
    '@medical-tourism-project/shared-api-contracts',
    '@medical-tourism-project/shared-validation',
    '@medical-tourism-project/shared-auth',
  ],
  async headers() {
    return [
      {
        source: '/:all*(svg|jpg|png)',
        locale: false,
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        // Proxy API requests to Express backend
        // Excluding auth/[...nextauth] which is handled by Next.js
        {
          source: '/api/auth/:path((?!session|csrf|providers|callback|signin|signout).*)',
          destination: 'http://localhost:3001/api/auth/:path*',
        },
        {
          source: '/api/admin/:path*',
          destination: 'http://localhost:3001/api/admin/:path*',
        },
        {
          source: '/api/hospital/:path*',
          destination: 'http://localhost:3001/api/hospital/:path*',
        },
        {
          source: '/api/patient/:path*',
          destination: 'http://localhost:3001/api/patient/:path*',
        },
        {
          source: '/api/doctor/:path*',
          destination: 'http://localhost:3001/api/doctor/:path*',
        },
        {
          source: '/api/upload/:path*',
          destination: 'http://localhost:3001/api/upload/:path*',
        },
        {
          source: '/api/notifications/:path*',
          destination: 'http://localhost:3001/api/notifications/:path*',
        },
        {
          source: '/api/webhooks/:path*',
          destination: 'http://localhost:3001/api/webhooks/:path*',
        },
        {
          source: '/api/documents/:path*',
          destination: 'http://localhost:3001/api/documents/:path*',
        },
        {
          source: '/api/hospitals/:path*',
          destination: 'http://localhost:3001/api/hospitals/:path*',
        },
        {
          source: '/api/treatment-recommendations/:path*',
          destination: 'http://localhost:3001/api/treatment-recommendations/:path*',
        }
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default withPWA(withBundleAnalyzer(nextConfig));
