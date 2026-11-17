import type { Metadata } from "next";

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** Shared by both root layouts; resolves relative alternates and, later, OG image URLs. */
export const rootMetadata: Metadata = {
  metadataBase: new URL(productionHost ? `https://${productionHost}` : "http://localhost:3000"),
};
