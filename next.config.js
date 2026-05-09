const path = require('path')

/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['bcryptjs'],
  turbopack: {
    root: path.resolve(__dirname),
  },
}

module.exports = nextConfig