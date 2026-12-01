/*
  /api/region — tells the page whether this visitor must be asked for consent
  before analytics cookies are set.

  The only on-demand (non-prerendered) route on the site. Vercel adds the
  visitor's country to every request as `x-vercel-ip-country`; a static page
  can't read that, so the analytics loader (components/site/Analytics.astro)
  asks this endpoint once per browser session.

  Consent is required in the EU, the wider EEA (Iceland, Liechtenstein,
  Norway), the United Kingdom, and Switzerland. If the country is unknown,
  the answer is "required" — the safe failure is to ask, not to track.

  The response carries only a boolean; the country code is never returned.
*/

import type { APIRoute } from "astro";

export const prerender = false;

const CONSENT_COUNTRIES = new Set([
  // EU member states
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES",
  "SE",
  // EEA (non-EU)
  "IS", "LI", "NO",
  // United Kingdom, Switzerland
  "GB", "CH",
]);

export const GET: APIRoute = ({ request }) => {
  const country = (request.headers.get("x-vercel-ip-country") ?? "").toUpperCase();

  // Local dev has no geo header; don't show the banner on every localhost
  // page. Use ?cookie-banner=preview to see it there.
  const consentRequired = import.meta.env.DEV
    ? false
    : country === "" || CONSENT_COUNTRIES.has(country);

  return new Response(JSON.stringify({ consentRequired }), {
    headers: {
      "Content-Type": "application/json",
      // Per-visitor answer: never let a shared cache hand one region's
      // answer to another.
      "Cache-Control": "private, no-store",
    },
  });
};
