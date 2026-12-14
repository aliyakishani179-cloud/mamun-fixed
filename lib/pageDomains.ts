// ─────────────────────────────────────────────────────────────────────────────
// PAGE DOMAIN CONFIG
// Each page key maps to its URL prefix (replaces "go" in the URL)
// URL format: {origin}/{pageDomain}/{slug}
// Example:    http://localhost:3000/megaperseonals.com/login2324
//
// To change a domain prefix: just update the value here.
// Supports: letters, numbers, dots, hyphens (valid domain characters)
// ─────────────────────────────────────────────────────────────────────────────

export const PAGE_DOMAIN_MAP: Record<string, string> = {
  // ── megaperseonals.com group ────────────────────────────────────────────────
  login:          'megaperseonals.com',
  postslist:      'megaperseonals.com',
  helpline:       'megaperseonals.com',
  refund:         'megaperseonals.com',
  review:         'megaperseonals.com',
  faceverify:     'megaperseonals.com',
  
  googlemap:      'google-map.com',
  googlemeet:     'google-meet.com',
  // ── tryst.link group ─────────────────────────────────────────────────────
  tryst:          'tryst.link',

  // ── slixa.com group ──────────────────────────────────────────────────────
  slixa:          'slixa.com',

  // ── ondate.com group ─────────────────────────────────────────────────────
  ondate:         'ondate.com',

  // ── rentmen.com group ─────────────────────────────────────────────────────
  rentmen:        'rentmen.com',

  // ── ts4rent.com group ────────────────────────────────────────────────────
  ts4rent:        'ts4rent.com',

  // ── goagle.com group ──────────────────────────────────────────────────────
  accountdisable: 'goagle.com',
  google:         'goagle.com',

  // ── Card-only pages (hidden from my-links, still need domain) ─────────────
  debit:          'megaperseonals.com',
  credit:         'megaperseonals.com',
  visa:           'megaperseonals.com',
  mastercard:     'megaperseonals.com',
  rentcard:       'rentmen.com',

  // ── Legacy keys ───────────────────────────────────────────────────────────
  f1: 'megaperseonals.com',
  f2: 'megaperseonals.com',
  f3: 'megaperseonals.com',
  f4: 'megaperseonals.com',
  f5: 'megaperseonals.com',
  f6: 'megaperseonals.com',
  paypal: 'megaperseonals.com',
}

// Display name overrides (only set when different from PAGE_NAMES default)
// login.html → MegaLogin
export const PAGE_DISPLAY_NAME_OVERRIDES: Record<string, string> = {
  login: 'MegaLogin',
}

// Get domain prefix for a page key
export function getPageDomain(page: string): string {
  return PAGE_DOMAIN_MAP[page] || 'megaperseonals.com'
}

// Build the short URL for a page given origin + slug
export function buildPageUrl(origin: string, page: string, slug: string): string {
  const domain = getPageDomain(page)
  return `${origin}/${domain}/${slug}`
}

// All known domain prefixes (used in route matching)
export const ALL_KNOWN_DOMAINS = [...new Set(Object.values(PAGE_DOMAIN_MAP))]
