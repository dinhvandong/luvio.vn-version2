import type { SyntheticEvent } from 'react';

/**
 * Universal Image & Logo Fallback Utilities for Luvio
 * Guarantees zero broken image icons across all browsers & network states
 */

// Generic clean product placeholder SVG data URI
export const FALLBACK_PRODUCT_PLACEHOLDER =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" fill="%23f1f5f9"><rect width="400" height="400" rx="24" fill="%23f8fafc"/><path d="M160 160h80v80h-80z" fill="%23cbd5e1"/><circle cx="200" cy="180" r="28" fill="%2394a3b8"/><path d="M140 250l40-40 30 30 50-50 40 40v30H140z" fill="%23cbd5e1"/><text x="50%" y="320" font-family="system-ui, sans-serif" font-size="16" font-weight="600" fill="%2364748b" text-anchor="middle">Luvio Cashback</text></svg>';

// Brand-specific SVG logos with vibrant high-res vectors
export const BRAND_FALLBACK_SVGS: Record<string, string> = {
  shopee:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%23EE4D2D"/><path d="M50 25c-8 0-14 6-14 14v5h28v-5c0-8-6-14-14-14zm0 6c4.5 0 8 3.5 8 8v5H42v-5c0-4.5 3.5-8 8-8z" fill="white"/><rect x="24" y="42" width="52" height="40" rx="8" fill="white"/><path d="M44 65c0 4 3 7 8 7s8-3 8-7-4-5-8-6-8-2-8-6 3-7 8-7 8 3 8 7h-4c0-2.5-2-4-4-4s-4 1.5-4 4 4 3.5 8 5 8 3 8 8-4 8-10 8-10-4-10-9h4z" fill="%23EE4D2D"/></svg>',
  lazada:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%230F146D"/><path d="M26 36l24-16 24 16v32l-24 16-24-16V36z" fill="%23F36F21"/><path d="M50 34l15 10v20l-15 10-15-10V44l15-10z" fill="white"/><path d="M50 42l8 5.5v11l-8 5.5-8-5.5v-11l8-5.5z" fill="%230F146D"/></svg>',
  tiki:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%231A94FF"/><text x="50" y="62" font-family="system-ui, sans-serif" font-size="28" font-weight="900" fill="white" text-anchor="middle" letter-spacing="-1">TIKI</text></svg>',
  grab:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%2300B14F"/><text x="50" y="62" font-family="system-ui, sans-serif" font-size="24" font-weight="900" fill="white" text-anchor="middle">Grab</text></svg>',
  'booking-com':
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%23003580"/><text x="50" y="60" font-family="system-ui, sans-serif" font-size="22" font-weight="900" fill="white" text-anchor="middle">B.</text><circle cx="68" cy="60" r="4" fill="%2300BAFC"/></svg>',
  booking:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%23003580"/><text x="50" y="60" font-family="system-ui, sans-serif" font-size="22" font-weight="900" fill="white" text-anchor="middle">B.</text><circle cx="68" cy="60" r="4" fill="%2300BAFC"/></svg>',
  agoda:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%23FFFFFF"/><circle cx="32" cy="50" r="14" fill="%23E72C40"/><circle cx="50" cy="50" r="14" fill="%232D88FF"/><circle cx="68" cy="50" r="14" fill="%23FFC000"/><text x="50" y="82" font-family="system-ui, sans-serif" font-size="14" font-weight="800" fill="%23333" text-anchor="middle">agoda</text></svg>',
  'highlands-coffee':
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%23B22830"/><circle cx="50" cy="50" r="32" fill="white"/><text x="50" y="58" font-family="system-ui, sans-serif" font-size="22" font-weight="900" fill="%23B22830" text-anchor="middle">HL</text></svg>',
  'lotte-mart':
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%23ED1C24"/><text x="50" y="60" font-family="system-ui, sans-serif" font-size="24" font-weight="900" fill="white" text-anchor="middle">LOTTE</text></svg>',
  'phuc-long':
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%230B5C37"/><circle cx="50" cy="50" r="32" fill="white"/><text x="50" y="58" font-family="system-ui, sans-serif" font-size="20" font-weight="900" fill="%230B5C37" text-anchor="middle">PL</text></svg>',
  'tiktok-shop':
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%23010101"/><path d="M52 28v30a12 12 0 1 1-12-12c2 0 3.8.4 5.4 1.2V35a22 22 0 1 0 16.6 21.4V38c5 4 11 6 18 6v-8c-8 0-14-4-16-10h-6z" fill="%2300F2FE"/><path d="M50 30v30a12 12 0 1 1-12-12c2 0 3.8.4 5.4 1.2V37a22 22 0 1 0 16.6 21.4V40c5 4 11 6 18 6v-8c-8 0-14-4-16-10h-6z" fill="%23FE2C55"/><path d="M51 29v30a12 12 0 1 1-12-12c2 0 3.8.4 5.4 1.2V36a22 22 0 1 0 16.6 21.4V39c5 4 11 6 18 6v-8c-8 0-14-4-16-10h-6z" fill="white"/></svg>',
  uniqlo:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%23FF0000"/><text x="50" y="60" font-family="system-ui, sans-serif" font-size="20" font-weight="900" fill="white" text-anchor="middle">UNIQLO</text></svg>',
  coolmate:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%231E3A8A"/><text x="50" y="60" font-family="system-ui, sans-serif" font-size="18" font-weight="900" fill="white" text-anchor="middle">COOLMATE</text></svg>',
};

/**
 * Returns a guaranteed fallback logo SVG or clean badge for any brand
 */
export function getBrandLogo(slugOrName: string): string {
  const normalized = (slugOrName || '').toLowerCase().replace(/[\s_.]+/g, '-');
  for (const [key, svg] of Object.entries(BRAND_FALLBACK_SVGS)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return svg;
    }
  }

  // Generic stylish branded monogram fallback
  const letter = (slugOrName || 'L').trim().charAt(0).toUpperCase();
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%231d4ed8"/><text x="50" y="66" font-family="system-ui, sans-serif" font-size="44" font-weight="900" fill="white" text-anchor="middle">${letter}</text></svg>`;
}

/**
 * Safe image onError handler that prevents infinite error loops
 */
export function handleImageError(
  event: SyntheticEvent<HTMLImageElement, Event>,
  fallbackUrl: string = FALLBACK_PRODUCT_PLACEHOLDER
) {
  const target = event.currentTarget;
  if (target.dataset.hasErrorFallback === 'true') {
    // If fallback itself fails, switch to universal inline SVG
    target.src = FALLBACK_PRODUCT_PLACEHOLDER;
    return;
  }
  target.dataset.hasErrorFallback = 'true';
  target.src = fallbackUrl;
}

/**
 * Safe logo onError handler that falls back to clean brand SVG
 */
export function handleLogoError(
  event: SyntheticEvent<HTMLImageElement, Event>,
  brandName: string = 'Brand'
) {
  const target = event.currentTarget;
  if (target.dataset.hasErrorFallback === 'true') {
    target.src = getBrandLogo(brandName);
    return;
  }
  target.dataset.hasErrorFallback = 'true';
  target.src = getBrandLogo(brandName);
}
