/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['10.79.64.241'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3005',
        pathname: '/uploads/**',
      },
      {
        protocol: 'http',
        hostname: '10.79.64.241',
        port: '3005',
        pathname: '/uploads/**',
      },
    ],
  },
};

export default nextConfig;
