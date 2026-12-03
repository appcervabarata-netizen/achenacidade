import type { AdSenseConfig, AppGeneralConfig, Category, City } from '../types';

export interface AutoSeoInput {
  appName?: string;
  tagline?: string;
  cityLabel?: string;
  cities?: City[];
  categories?: Category[];
  ogImageUrl?: string;
  canonicalUrl?: string;
}

function clampTitle(raw: string): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length <= 60) return clean;
  return clean.slice(0, 57).trimEnd() + '...';
}

function clampDescription(raw: string): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length <= 160) return clean;
  return clean.slice(0, 157).trimEnd() + '...';
}

export function buildAutoSeoSuggestions(input: AutoSeoInput): Pick<
  AppGeneralConfig,
  'seoTitle' | 'seoDescription' | 'seoKeywords' | 'ogImageUrl' | 'canonicalUrl'
> {
  const appName = (input.appName || 'achenacidade').trim() || 'achenacidade';
  const activeCities = (input.cities || []).filter((c) => c.isActive);
  const primaryCity =
    activeCities.find((c) => c.isDefault) ||
    activeCities[0];
  const cityText =
    (input.cityLabel || '').trim() ||
    (primaryCity ? `${primaryCity.name} - ${primaryCity.state}` : 'sua cidade');

  const topCategories = (input.categories || [])
    .slice(0, 5)
    .map((c) => c.name.split('&')[0].trim().toLowerCase())
    .filter(Boolean);

  // Ideal 30-60 chars
  let seoTitle = `${appName} — Guia Comercial, Lojas e Ofertas em ${primaryCity?.name || 'Sua Cidade'}`;
  if (seoTitle.length > 60) {
    seoTitle = `${appName} — Guia Comercial, Lojas e Ofertas Locais`;
  }
  if (seoTitle.length < 30) {
    seoTitle = `${appName} — Empresas, Produtos e Serviços Locais`;
  }
  seoTitle = clampTitle(seoTitle);

  // Ideal 120-160 chars
  let seoDescription = `Encontre empresas, produtos e serviços em ${cityText}. Fale direto pelo WhatsApp com lojas locais e aproveite ofertas no ${appName}.`;
  if (seoDescription.length < 120) {
    seoDescription = `${seoDescription} Guia comercial completo para compras rápidas.`;
  }
  seoDescription = clampDescription(seoDescription);

  const cityKeywords = activeCities.slice(0, 4).map((c) => `lojas em ${c.name.toLowerCase()}`);
  const keywordPool = [
    appName.toLowerCase(),
    'guia comercial',
    `empresas em ${primaryCity?.name.toLowerCase() || 'alagoinhas'}`,
    'produtos locais',
    'serviços locais',
    'ofertas whatsapp',
    ...topCategories,
    ...cityKeywords,
  ];
  const uniqueKeywords = Array.from(new Set(keywordPool)).join(', ');

  const defaultCanonical =
    (input.canonicalUrl || '').trim() ||
    (typeof window !== 'undefined' ? `${window.location.origin}/` : 'https://achenacidade.com.br/');

  return {
    seoTitle,
    seoDescription,
    seoKeywords: uniqueKeywords,
    ogImageUrl: (input.ogImageUrl || '').trim() || '/og-home-preview.png',
    canonicalUrl: defaultCanonical,
  };
}

function upsertMetaTag(attrName: 'name' | 'property', attrValue: string, content: string) {
  if (typeof document === 'undefined') return;
  const selector = `meta[${attrName}="${attrValue}"]`;
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!content.trim()) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string) {
  if (typeof document === 'undefined' || !href) return;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function toAbsoluteUrl(urlOrPath: string, origin: string): string {
  const val = urlOrPath.trim();
  if (!val) return '';
  if (/^https?:\/\//i.test(val) || val.startsWith('data:')) return val;
  if (val.startsWith('/')) return `${origin}${val}`;
  return `${origin}/${val}`;
}

export function normalizeWhatsappUrl(number: string, message?: string): string {
  const digits = (number || '').replace(/\D/g, '');
  if (!digits) return '';
  const withCountry = digits.startsWith('55') && digits.length >= 12 ? digits : `55${digits}`;
  const query = message?.trim() ? `?text=${encodeURIComponent(message.trim())}` : '';
  return `https://wa.me/${withCountry}${query}`;
}

export function formatWebsiteUrl(rawUrl?: string): string {
  const val = (rawUrl || '').trim();
  if (!val) return '';
  if (/^https?:\/\//i.test(val)) return val;
  return `https://${val.replace(/^\/+/, '')}`;
}

export function formatInstagramUrl(rawInstagram?: string): string {
  const val = (rawInstagram || '').trim();
  if (!val) return '';
  if (/^https?:\/\//i.test(val)) return val;
  if (/instagram\.com/i.test(val)) {
    return `https://${val.replace(/^\/+/, '')}`;
  }
  const handle = val.replace(/^@+/, '').replace(/^\/+|\/+$/g, '');
  return handle ? `https://instagram.com/${encodeURIComponent(handle)}` : '';
}

export function formatInstagramLabel(rawInstagram?: string): string {
  const val = (rawInstagram || '').trim();
  if (!val) return '';
  if (/^https?:\/\//i.test(val) || /instagram\.com/i.test(val)) {
    try {
      const parsed = new URL(val.startsWith('http') ? val : `https://${val}`);
      const seg = parsed.pathname.replace(/^\/+|\/+$/g, '').split('/')[0];
      return seg ? `@${seg}` : 'Instagram';
    } catch {
      return val;
    }
  }
  return val.startsWith('@') ? val : `@${val}`;
}

export function formatFacebookUrl(rawFacebook?: string): string {
  const val = (rawFacebook || '').trim();
  if (!val) return '';
  if (/^https?:\/\//i.test(val)) return val;
  if (/facebook\.com|fb\.com/i.test(val)) {
    return `https://${val.replace(/^\/+/, '')}`;
  }
  const handle = val.replace(/^@+/, '').replace(/^\/+|\/+$/g, '');
  return handle ? `https://facebook.com/${encodeURIComponent(handle)}` : '';
}

export function formatTelHref(rawPhone?: string): string {
  const clean = (rawPhone || '').replace(/[^\d+]/g, '');
  if (!clean) return '';
  return `tel:${clean}`;
}

export function formatMailtoHref(rawEmail?: string): string {
  const clean = (rawEmail || '').trim();
  if (!clean) return '';
  return `mailto:${clean}`;
}

export function normalizeGoogleMapsUri(rawUrl?: string): string {
  const val = (rawUrl || '').trim();
  if (!val) return '';

  let candidate = val;
  if (!/^https?:\/\//i.test(candidate)) {
    if (
      /^(www\.google\.com\/maps|maps\.google\.com|maps\.app\.goo\.gl|goo\.gl\/maps|g\.page)/i.test(
        candidate
      )
    ) {
      candidate = `https://${candidate.replace(/^\/+/, '')}`;
    } else {
      return '';
    }
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    return parsed.toString();
  } catch {
    return '';
  }
}

export function formatMapsSearchUrl(
  parts: Array<string | undefined>,
  placeId?: string
): string {
  const deduped: string[] = [];
  const normalizeText = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

  for (const raw of parts) {
    const part = (raw || '').trim();
    if (!part) continue;
    const normPart = normalizeText(part);
    if (!normPart) continue;
    const alreadyCovered = deduped.some((existing) => {
      const normExisting = normalizeText(existing);
      return (
        normExisting === normPart ||
        (normPart.length >= 4 && normExisting.includes(normPart))
      );
    });
    if (!alreadyCovered) {
      deduped.push(part);
    }
  }

  const query = deduped.join(', ');
  if (!query && !placeId?.trim()) return '';
  const cleanPlaceId = (placeId || '').trim();
  const baseQuery = query || cleanPlaceId;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(baseQuery)}${
    cleanPlaceId ? `&query_place_id=${encodeURIComponent(cleanPlaceId)}` : ''
  }`;
}

export function resolveBusinessGoogleMapsUrl(params: {
  name?: string;
  address?: string;
  neighborhood?: string;
  cityName?: string;
  state?: string;
  googleMapsUri?: string;
  googlePlaceId?: string;
}): string {
  const directUri = normalizeGoogleMapsUri(params.googleMapsUri);
  if (directUri) return directUri;

  return formatMapsSearchUrl(
    [
      params.name,
      params.address,
      params.neighborhood,
      params.cityName,
      params.state,
    ],
    params.googlePlaceId
  );
}

export function applySeoToDocumentHead(config: AppGeneralConfig): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const origin = window.location.origin;
  const currentUrl = window.location.origin + window.location.pathname;
  const canonicalHref = (config.canonicalUrl || '').trim() || currentUrl;
  const title = (config.seoTitle || '').trim() || `${config.appName || 'achenacidade'} — Guia Comercial Local`;
  const description =
    (config.seoDescription || '').trim() ||
    'Encontre empresas, produtos e serviços na sua cidade com contato direto via WhatsApp.';
  const ogImage = toAbsoluteUrl(config.ogImageUrl || '/og-home-preview.png', origin);

  document.title = title;
  upsertMetaTag('name', 'description', description);
  upsertMetaTag('name', 'keywords', config.seoKeywords || '');
  upsertMetaTag('name', 'robots', config.robotsIndex === false ? 'noindex, nofollow' : 'index, follow');
  upsertMetaTag('name', 'apple-mobile-web-app-title', config.appName || 'achenacidade');
  upsertMetaTag('name', 'google-site-verification', config.googleSiteVerification || '');
  applyGoogleAnalyticsToDocumentHead(config.googleAnalyticsId);

  // Open Graph
  upsertMetaTag('property', 'og:type', 'website');
  upsertMetaTag('property', 'og:site_name', config.appName || 'achenacidade');
  upsertMetaTag('property', 'og:title', title);
  upsertMetaTag('property', 'og:description', description);
  upsertMetaTag('property', 'og:url', canonicalHref);
  upsertMetaTag('property', 'og:image', ogImage);

  // Twitter
  upsertMetaTag('name', 'twitter:card', 'summary_large_image');
  upsertMetaTag('name', 'twitter:title', title);
  upsertMetaTag('name', 'twitter:description', description);
  upsertMetaTag('name', 'twitter:image', ogImage);
  if (config.twitterHandle?.trim()) {
    const formatted = config.twitterHandle.trim().startsWith('@')
      ? config.twitterHandle.trim()
      : `@${config.twitterHandle.trim()}`;
    upsertMetaTag('name', 'twitter:site', formatted);
  } else {
    upsertMetaTag('name', 'twitter:site', '');
  }

  // Canonical
  upsertCanonicalLink(canonicalHref);

  // Schema.org JSON-LD
  const sameAs = [
    config.instagramUrl,
    config.facebookUrl,
    config.youtubeUrl,
    config.tiktokUrl,
    config.linkedinUrl,
    config.whatsappGroupUrl,
    config.websiteUrl,
  ]
    .map((u) => (u || '').trim())
    .filter((u) => /^https?:\/\//i.test(u));

  const jsonLdPayload = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: config.appName || 'achenacidade',
        url: canonicalHref,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'All',
        description,
        inLanguage: 'pt-BR',
        ...(ogImage ? { image: ogImage } : {}),
      },
      {
        '@type': 'Organization',
        name: config.appName || 'achenacidade',
        url: config.websiteUrl?.trim() || canonicalHref,
        ...(ogImage ? { logo: ogImage } : {}),
        ...(config.contactEmail?.trim() ? { email: config.contactEmail.trim() } : {}),
        ...(sameAs.length > 0 ? { sameAs } : {}),
        ...(config.whatsappNumber?.replace(/\D/g, '')
          ? {
              contactPoint: {
                '@type': 'ContactPoint',
                contactType: 'customer support',
                telephone: `+55${config.whatsappNumber.replace(/\D/g, '').replace(/^55/, '')}`,
                availableLanguage: ['Portuguese'],
              },
            }
          : {}),
      },
    ],
  };

  let jsonLdScript = document.getElementById('achenacidade-jsonld') as HTMLScriptElement | null;
  if (!jsonLdScript) {
    jsonLdScript = document.createElement('script');
    jsonLdScript.id = 'achenacidade-jsonld';
    jsonLdScript.type = 'application/ld+json';
    document.head.appendChild(jsonLdScript);
  }
  jsonLdScript.textContent = JSON.stringify(jsonLdPayload);
}

export function applyBusinessSeoToDocumentHead(params: {
  businessId: string;
  businessName: string;
  briefDescription: string;
  publicUrl: string;
  hasLogoOrPhoto: boolean;
  fallbackConfig: AppGeneralConfig;
}): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const origin = window.location.origin;
  const appName = (params.fallbackConfig.appName || 'achenacidade').trim() || 'achenacidade';
  const title = params.businessName.trim() || appName;
  const description =
    params.briefDescription.trim() ||
    params.fallbackConfig.seoDescription ||
    'Confira esta empresa no guia comercial.';
  const ogImage = params.hasLogoOrPhoto
    ? `${origin}/api/public/share-logo?businessId=${encodeURIComponent(params.businessId)}`
    : toAbsoluteUrl(params.fallbackConfig.ogImageUrl || '/og-home-preview.png', origin);

  document.title = `${title} | ${appName}`;
  upsertMetaTag('name', 'description', description);
  upsertMetaTag('property', 'og:type', 'website');
  upsertMetaTag('property', 'og:site_name', appName);
  upsertMetaTag('property', 'og:title', title);
  upsertMetaTag('property', 'og:description', description);
  upsertMetaTag('property', 'og:url', params.publicUrl);
  upsertMetaTag('property', 'og:image', ogImage);

  upsertMetaTag('name', 'twitter:card', 'summary_large_image');
  upsertMetaTag('name', 'twitter:title', title);
  upsertMetaTag('name', 'twitter:description', description);
  upsertMetaTag('name', 'twitter:image', ogImage);

  upsertCanonicalLink(params.publicUrl);
  applyGoogleAnalyticsToDocumentHead(params.fallbackConfig.googleAnalyticsId);
}

export function extractGoogleAnalyticsId(rawInput?: string): string {
  const raw = (rawInput || '').trim();
  if (!raw) return '';
  const match = raw.match(/\b((?:G|GT|UA|AW)-[A-Z0-9]{4,20}(?:-\d+)?)\b/i);
  if (!match) return '';
  return match[1].toUpperCase();
}

export function applyGoogleAnalyticsToDocumentHead(rawId?: string): void {
  if (typeof document === 'undefined') return;
  const gaId = extractGoogleAnalyticsId(rawId);
  const existingSrc = document.getElementById('achenacidade-ga-src') as HTMLScriptElement | null;
  const existingInit = document.getElementById('achenacidade-ga-init') as HTMLScriptElement | null;

  if (!gaId) {
    existingSrc?.remove();
    existingInit?.remove();
    return;
  }

  if (existingSrc?.dataset.gaId === gaId && existingInit?.dataset.gaId === gaId) {
    return;
  }

  existingSrc?.remove();
  existingInit?.remove();

  const srcScript = document.createElement('script');
  srcScript.id = 'achenacidade-ga-src';
  srcScript.async = true;
  srcScript.dataset.gaId = gaId;
  srcScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
  document.head.appendChild(srcScript);

  const initScript = document.createElement('script');
  initScript.id = 'achenacidade-ga-init';
  initScript.dataset.gaId = gaId;
  initScript.textContent = [
    'window.dataLayer = window.dataLayer || [];',
    'function gtag(){window.dataLayer.push(arguments);}',
    "gtag('js', new Date());",
    `gtag('config', ${JSON.stringify(gaId)});`,
  ].join('\n');
  document.head.appendChild(initScript);
}

export function extractAdSensePublisherId(rawInput?: string): string {
  const raw = (rawInput || '').trim();
  if (!raw) return '';
  const caPubMatch = raw.match(/\b(ca-pub-\d{10,20})\b/i);
  if (caPubMatch) return caPubMatch[1].toLowerCase();
  const pubOnlyMatch = raw.match(/\b(pub-\d{10,20})\b/i);
  if (pubOnlyMatch) return `ca-${pubOnlyMatch[1].toLowerCase()}`;
  return '';
}

export function extractAdSenseSlotId(rawInput?: string): string {
  const raw = (rawInput || '').trim();
  if (!raw) return '';
  const attrMatch = raw.match(/data-ad-slot=["']?(\d{6,20})["']?/i);
  if (attrMatch) return attrMatch[1];
  const digitsOnly = raw.match(/^\d{6,20}$/);
  return digitsOnly ? digitsOnly[0] : '';
}

export function applyAdSenseToDocumentHead(config?: AdSenseConfig): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('achenacidade-adsense-src') as HTMLScriptElement | null;
  const publisherId = config?.enabled
    ? extractAdSensePublisherId(config.publisherId || config.scriptCode)
    : '';

  if (!config?.enabled || !publisherId) {
    existing?.remove();
    return;
  }

  if (existing?.dataset.publisherId === publisherId) {
    return;
  }

  existing?.remove();
  const script = document.createElement('script');
  script.id = 'achenacidade-adsense-src';
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.dataset.publisherId = publisherId;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(publisherId)}`;
  document.head.appendChild(script);
}

