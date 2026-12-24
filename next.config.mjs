import { MAX_PHOTO_MB } from "./lib/photo.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      // The limit counts the whole form: the photo and 1 MB for the text.
      bodySizeLimit: `${MAX_PHOTO_MB + 1}mb`,
    },
  },
};

export default nextConfig;
