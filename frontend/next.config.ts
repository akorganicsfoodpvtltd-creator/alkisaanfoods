/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  // New homepage: static page in public/lp
  async rewrites() {
    return { beforeFiles: [{ source: '/', destination: '/lp/index.html' }, { source: '/distribution', destination: '/lp/distribution.html' }, { source: '/grains', destination: '/lp/grains/index.html' }, { source: '/grains/:g', destination: '/lp/grains/:g.html' }] };
  },
  // Aapki existing configuration yahan rahegi
  // reactStrictMode: true,
  // swcMinify: true,
};

module.exports = nextConfig;