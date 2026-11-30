import type { Business, City } from '../types';
import { getBusinessLogoUrl } from './businessMedia';

export function toUrlSlug(text: string): string {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const RESERVED_SINGLE_SEGMENTS = new Set([
  '',
  'loginadmin',
  'socio-fundador',
  'anunciar-banner',
  'bio',
  'api',
  'loja',
  'assets',
]);

export function getCitySlug(city?: Pick<City, 'slug' | 'name' | 'state'> | null): string {
  if (!city) return 'alagoinhas-ba';
  if (city.slug?.trim()) return toUrlSlug(city.slug) || 'alagoinhas-ba';
  const combined = [city.name, city.state].filter(Boolean).join('-');
  return toUrlSlug(combined) || 'alagoinhas-ba';
}

export function getBusinessSlug(business: Pick<Business, 'slug' | 'name' | 'id'>): string {
  if (business.slug?.trim()) return toUrlSlug(business.slug) || business.id;
  return toUrlSlug(business.name) || business.id;
}

export function buildBusinessPublicPath(
  business: Pick<Business, 'slug' | 'name' | 'id'>,
  city?: Pick<City, 'slug' | 'name' | 'state'> | null
): string {
  const citySlug = getCitySlug(city);
  const bizSlug = getBusinessSlug(business);
  return `/${citySlug}/${bizSlug}`;
}

export function buildBusinessPublicUrl(
  business: Pick<Business, 'slug' | 'name' | 'id'>,
  city?: Pick<City, 'slug' | 'name' | 'state'> | null,
  explicitOrigin?: string
): string {
  const origin =
    explicitOrigin ||
    (typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://achenacidade.com.br');
  return `${origin.replace(/\/+$/, '')}${buildBusinessPublicPath(business, city)}`;
}

export function buildBriefBusinessDescription(
  business: Pick<Business, 'description' | 'neighborhood'>,
  city?: Pick<City, 'name' | 'state'> | null,
  categoryName?: string,
  maxLength = 140
): string {
  const rawDesc = (business.description || '').replace(/\s+/g, ' ').trim();
  if (rawDesc) {
    if (rawDesc.length <= maxLength) return rawDesc;
    const clipped = rawDesc.slice(0, maxLength - 3);
    const lastSpace = clipped.lastIndexOf(' ');
    return `${(lastSpace > 40 ? clipped.slice(0, lastSpace) : clipped).trimEnd()}...`;
  }

  const cityLabel = city ? `${city.name} - ${city.state}` : 'Alagoinhas - BA';
  const parts = [
    categoryName?.trim(),
    business.neighborhood?.trim() ? `${business.neighborhood.trim()}, ${cityLabel}` : cityLabel,
  ].filter(Boolean);
  return parts.join(' · ');
}

export interface BusinessShareData {
  publicPath: string;
  publicUrl: string;
  cityLabel: string;
  businessName: string;
  shortDescription: string;
  logoUrl: string;
  shareLogoEndpoint: string;
  shareTitle: string;
  shareText: string;
  whatsappUrl: string;
  facebookUrl: string;
  xUrl: string;
  linkedinUrl: string;
  instagramCopyText: string;
}

export function buildBusinessShareData(
  business: Partial<Business> & Pick<Business, 'slug' | 'name' | 'id'>,
  city?: Pick<City, 'slug' | 'name' | 'state'> | null,
  categoryName?: string,
  explicitOrigin?: string
): BusinessShareData {
  const origin =
    explicitOrigin ||
    (typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://achenacidade.com.br');
  const cleanOrigin = origin.replace(/\/+$/, '');
  const publicPath = buildBusinessPublicPath(business, city);
  const publicUrl = `${cleanOrigin}${publicPath}`;
  const cityLabel = city ? `${city.name} - ${city.state}` : 'Alagoinhas - BA';
  const businessName = business.name.trim();
  const shortDescription = buildBriefBusinessDescription(
    { description: business.description || '', neighborhood: business.neighborhood || '' },
    city,
    categoryName
  );
  const resolvedLogo = getBusinessLogoUrl(business);
  const shareLogoEndpoint = `${cleanOrigin}/api/public/share-logo?businessId=${encodeURIComponent(
    business.id
  )}`;

  const shareTitle = businessName;
  const shareText = shortDescription
    ? `${businessName}\n${shortDescription}`
    : businessName;

  const whatsappBody = shortDescription
    ? `*${businessName}*\n${shortDescription}\n\n${publicUrl}`
    : `*${businessName}*\n\n${publicUrl}`;

  const xBody = shortDescription ? `${businessName} — ${shortDescription}` : businessName;

  return {
    publicPath,
    publicUrl,
    cityLabel,
    businessName,
    shortDescription,
    logoUrl: resolvedLogo || `${cleanOrigin}/logo.png`,
    shareLogoEndpoint,
    shareTitle,
    shareText,
    whatsappUrl: `https://wa.me/?text=${encodeURIComponent(whatsappBody)}`,
    facebookUrl: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(publicUrl)}`,
    xUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      xBody
    )}&url=${encodeURIComponent(publicUrl)}`,
    linkedinUrl: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
      publicUrl
    )}`,
    instagramCopyText: `${businessName}\n${shortDescription}\n${publicUrl}`,
  };
}

export function resolveBusinessFromPathname(
  pathname: string,
  businesses: Business[],
  cities: City[]
): { business: Business; city?: City } | null {
  if (!pathname || businesses.length === 0) return null;
  const clean = pathname.replace(/^\/+|\/+$/g, '');
  if (!clean) return null;

  const segments = clean.split('/').filter(Boolean).map((s) => decodeURIComponent(s).toLowerCase());
  if (segments.length === 0) return null;

  if (segments.length === 1) {
    const seg = segments[0];
    if (RESERVED_SINGLE_SEGMENTS.has(seg)) return null;
    const matched = businesses.find(
      (b) => toUrlSlug(b.slug || '') === seg || b.id.toLowerCase() === seg
    );
    if (!matched) return null;
    const city = cities.find((c) => c.id === matched.cityId);
    return { business: matched, city };
  }

  if (segments.length === 2) {
    const [firstSeg, secondSeg] = segments;
    if (firstSeg === 'api' || firstSeg === 'assets') return null;

    if (firstSeg === 'loja') {
      const matched = businesses.find(
        (b) => toUrlSlug(b.slug || '') === secondSeg || b.id.toLowerCase() === secondSeg
      );
      if (!matched) return null;
      return { business: matched, city: cities.find((c) => c.id === matched.cityId) };
    }

    const matchedCity = cities.find((c) => getCitySlug(c) === firstSeg);
    const matchedInCity = businesses.find(
      (b) =>
        (toUrlSlug(b.slug || '') === secondSeg ||
          toUrlSlug(b.name || '') === secondSeg ||
          b.id.toLowerCase() === secondSeg) &&
        (!matchedCity || b.cityId === matchedCity.id)
    );
    const matchedFallback =
      matchedInCity ||
      businesses.find(
        (b) => toUrlSlug(b.slug || '') === secondSeg || b.id.toLowerCase() === secondSeg
      );

    if (!matchedFallback) return null;
    const resolvedCity =
      matchedCity || cities.find((c) => c.id === matchedFallback.cityId);
    return { business: matchedFallback, city: resolvedCity };
  }

  return null;
}
