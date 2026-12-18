const LOCAL_FALLBACK_URL = "http://localhost:3000";

function normalizeOrigin(raw: string | undefined): string {
  const trimmed = raw?.trim();
  if (!trimmed) return "";
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return withProtocol.replace(/\/+$/, "");
}

/**
 * Returns the permanent custom domain origin ONLY when NEXT_PUBLIC_SITE_URL is explicitly configured.
 * Empty string means no custom domain has been purchased/activated yet.
 */
export function getConfiguredCustomDomainUrl(): string {
  return normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL);
}

/**
 * Single source of truth for the active site origin across metadata, canonicals,
 * Open Graph, JSON-LD, sitemap.xml, and robots.txt.
 */
export function getSiteUrl(): string {
  const custom = getConfiguredCustomDomainUrl();
  if (custom) return custom;

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL);
  }

  if (process.env.VERCEL_URL) {
    return normalizeOrigin(process.env.VERCEL_URL);
  }

  return LOCAL_FALLBACK_URL;
}

export function isProductionDomainConfigured(): boolean {
  return Boolean(getConfiguredCustomDomainUrl());
}

export function isPreviewDeployment(): boolean {
  return process.env.VERCEL_ENV === "preview";
}

/**
 * Prevent temporary staging/preview URLs from being indexed before the permanent custom domain
 * is live, while allowing search indexing once NEXT_PUBLIC_SITE_URL is configured (or on local QA).
 */
export function shouldAllowIndexing(): boolean {
  if (isPreviewDeployment()) return false;
  if (process.env.VERCEL_ENV === "production" && !isProductionDomainConfigured()) {
    return false;
  }
  return true;
}

export function getCanonicalUrl(pathname = "/"): string {
  const base = getSiteUrl();
  if (!pathname || pathname === "/") return base;
  return `${base}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}

export function getGoogleSiteVerification(): string | undefined {
  const token = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
  return token || undefined;
}
