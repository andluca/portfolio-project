import type { Metadata } from "next";

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** The site's address: Vercel's production domain, which follows a custom one once there is one. */
export const SITE_URL = new URL(productionHost ? `https://${productionHost}` : "http://localhost:3000");

/** Shared by both root layouts; resolves relative alternates and the shared pictures' URLs. */
export const rootMetadata: Metadata = { metadataBase: SITE_URL };
