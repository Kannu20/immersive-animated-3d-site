/** @type {import('next').NextConfig} */
const nextConfig = {
  // Transpile Three.js and related packages for proper tree-shaking
  transpilePackages: ['three', '@react-three/fiber', '@react-three/drei', '@react-three/postprocessing'],

  // Disable strict mode in development for R3F compatibility
  reactStrictMode: false,

  webpack: (config) => {
    // Ensure GLSL shaders can be imported as strings (for custom shaders)
    config.module.rules.push({
      test: /\.(glsl|vs|fs|vert|frag)$/,
      use: ['raw-loader', 'glslify-loader'],
    });
    return config;
  },
};

module.exports = nextConfig;
