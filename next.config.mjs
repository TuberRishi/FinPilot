/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['mongodb', '@langchain/core', '@langchain/langgraph', '@langchain/google-genai', '@langchain/community'],
  outputFileTracingRoot: process.cwd(),
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
