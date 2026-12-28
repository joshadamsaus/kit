// Canonical origin for absolute URLs (sitemap, llms.txt, canonical tags). Server code
// imports it from here; client code reads it as `site_url` from useEnvironmentService,
// which is a "use client" module, so its exports can't be read on the server.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.joshadamsaus.com";
