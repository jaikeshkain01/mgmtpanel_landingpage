/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep server-only packages out of the bundle so they load as normal Node
  // modules in the API route (mysql2 in particular must not be bundled).
  serverExternalPackages: ["mysql2", "bcryptjs", "nodemailer"],
  allowedDevOrigins: ["172.236.185.234"],
};

export default nextConfig;
