import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronRight,
  Crown,
  Facebook,
  Gift,
  Globe,
  Home,
  Instagram,
  Layers,
  Linkedin,
  MapPin,
  Megaphone,
  MessageCircle,
  Share2,
  Sparkles,
  Star,
  Store,
  Ticket,
  Youtube,
} from 'lucide-react';
import { useDirectory } from '../../context/DirectoryContext';
import type {
  BioIconKey,
  BioLinkButton,
  BioPageConfig,
  BioSocialButton,
} from '../../types';
import {
  getBioButtonRadiusPx,
  getBioLogoRadiusPx,
  getBioSocialRadiusPx,
} from '../../utils/bioPageDefaults';
import { normalizeWhatsappUrl } from '../../utils/seoHelper';

interface BioPageProps {
  previewConfig?: BioPageConfig;
  isPreview?: boolean;
}

function renderLinkIcon(icon: BioIconKey, className = 'w-5 h-5') {
  switch (icon) {
    case 'home':
      return <Home className={className} />;
    case 'plans':
      return <Layers className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'ticket':
      return <Ticket className={className} />;
    case 'whatsapp':
      return <MessageCircle className={className} />;
    case 'store':
      return <Store className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'megaphone':
      return <Megaphone className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'star':
      return <Star className={className} />;
    case 'gift':
      return <Gift className={className} />;
    default:
      return <ArrowUpRight className={className} />;
  }
}

function renderSocialIcon(id: BioSocialButton['id'], className = 'w-4 h-4') {
  switch (id) {
    case 'instagram':
      return <Instagram className={className} />;
    case 'whatsapp':
      return <MessageCircle className={className} />;
    case 'facebook':
      return <Facebook className={className} />;
    case 'youtube':
      return <Youtube className={className} />;
    case 'tiktok':
      return <Share2 className={className} />;
    case 'linkedin':
      return <Linkedin className={className} />;
    case 'website':
      return <Globe className={className} />;
    default:
      return <Globe className={className} />;
  }
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = (hex || '').replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  return `rgba(255, 255, 255, ${alpha})`;
}

export const BioPage: React.FC<BioPageProps> = ({ previewConfig, isPreview = false }) => {
  const {
    bioPageConfig,
    appGeneralConfig,
    selectedCity,
    planInvites,
    authSession,
    setCurrentView,
    setBusinessPortalTab,
    setPreselectedPlanId,
    validateInviteCode,
  } = useDirectory();

  const config = previewConfig || bioPageConfig;
  const { style } = config;
  const [logoFailed, setLogoFailed] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  const cityDisplay = useMemo(() => {
    if (config.cityLabelOverride?.trim()) return config.cityLabelOverride.trim();
    if (selectedCity) return `${selectedCity.name} - ${selectedCity.state}`;
    return appGeneralConfig.cityLabel || 'Alagoinhas - BA';
  }, [config.cityLabelOverride, selectedCity, appGeneralConfig.cityLabel]);

  const resolvedSocials = useMemo(() => {
    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : 'https://achenacidade.com.br';

    const defaultWhatsapp = normalizeWhatsappUrl(
      appGeneralConfig.whatsappNumber,
      appGeneralConfig.whatsappDefaultMessage
    );

    const defaultsMap: Record<BioSocialButton['id'], string> = {
      instagram: appGeneralConfig.instagramUrl || 'https://instagram.com/achenacidade',
      whatsapp: defaultWhatsapp || '',
      facebook: appGeneralConfig.facebookUrl || '',
      youtube: appGeneralConfig.youtubeUrl || '',
      tiktok: appGeneralConfig.tiktokUrl || '',
      linkedin: appGeneralConfig.linkedinUrl || '',
      website: appGeneralConfig.websiteUrl || origin,
    };

    return config.socialButtons
      .filter((item) => item.enabled)
      .map((item) => {
        let href = (item.customUrl || '').trim() || defaultsMap[item.id] || '';
        if (item.id === 'whatsapp' && href && !/^https?:\/\//i.test(href)) {
          href = normalizeWhatsappUrl(href, appGeneralConfig.whatsappDefaultMessage);
        }
        return {
          ...item,
          href,
        };
      })
      .filter((item) => Boolean(item.href));
  }, [config.socialButtons, appGeneralConfig]);

  const activeFirstInvite = useMemo(
    () =>
      planInvites.find((inv) => {
        if (inv.status !== 'active') return false;
        if (inv.expiresAt && new Date(`${inv.expiresAt}T23:59:59`).getTime() < Date.now()) {
          return false;
        }
        return inv.usedCount < inv.maxUses;
      }),
    [planInvites]
  );

  const pageBackgroundStyle = useMemo<React.CSSProperties>(() => {
    if (style.backgroundType === 'solid') {
      return { backgroundColor: style.backgroundColor };
    }
    return {
      backgroundImage: `linear-gradient(155deg, ${style.backgroundColor} 0%, ${style.backgroundGradientTo} 100%)`,
    };
  }, [style.backgroundType, style.backgroundColor, style.backgroundGradientTo]);

  const buttonRadiusCss = getBioButtonRadiusPx(style.buttonRadius);
  const logoRadiusCss = getBioLogoRadiusPx(style.logoShape);
  const socialRadiusCss = getBioSocialRadiusPx(style.socialIconStyle);

  const buttonPaddingClass =
    style.buttonSize === 'compact'
      ? 'px-4 py-2.5 min-h-[48px]'
      : style.buttonSize === 'large'
      ? 'px-5 py-4 min-h-[68px]'
      : 'px-4 py-3.5 min-h-[58px]';

  const handleShareBio = async () => {
    const bioUrl =
      typeof window !== 'undefined' ? `${window.location.origin}/bio` : 'https://achenacidade.com.br/bio';
    try {
      if (!isPreview && typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: config.profileName || 'achenacidade',
          text: config.profileBio || 'Acesse todos os links oficiais no nosso guia comercial.',
          url: bioUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(bioUrl);
      setCopiedNotice('Link da bio copiado!');
      window.setTimeout(() => setCopiedNotice(null), 2400);
    } catch {
      try {
        await navigator.clipboard.writeText(bioUrl);
        setCopiedNotice('Link da bio copiado!');
        window.setTimeout(() => setCopiedNotice(null), 2400);
      } catch {
        // Ignore clipboard denial
      }
    }
  };

  const handleLinkClick = async (link: BioLinkButton) => {
    if (isPreview) {
      setCopiedNotice(`Prévia: "${link.label}"`);
      window.setTimeout(() => setCopiedNotice(null), 1800);
      return;
    }

    const rawCustom = (link.customUrl || '').trim();

    switch (link.actionType) {
      case 'home':
        setCurrentView('home');
        return;

      case 'plans':
        setCurrentView('plans');
        return;

      case 'founder':
        setCurrentView('founder_sales');
        return;

      case 'stores':
        setCurrentView('stores');
        return;

      case 'register_store':
        setPreselectedPlanId('plan-free');
        setCurrentView('register_store');
        return;

      case 'invite': {
        if (/^https?:\/\//i.test(rawCustom)) {
          window.location.assign(rawCustom);
          return;
        }
        let inviteCode = '';
        if (rawCustom) {
          const match = rawCustom.match(/convite=([^&]+)/i);
          inviteCode = match ? decodeURIComponent(match[1]).trim() : rawCustom.replace(/^\/+/, '');
        } else if (activeFirstInvite?.code) {
          inviteCode = activeFirstInvite.code;
        }

        if (inviteCode) {
          await validateInviteCode(inviteCode);
        } else {
          setPreselectedPlanId('plan-invite-premium-6m');
        }

        if (authSession.isAuthenticated && authSession.role === 'business') {
          setCurrentView('business_portal');
          setBusinessPortalTab('plans');
        } else {
          setCurrentView('register_store');
        }
        return;
      }

      case 'whatsapp': {
        const waUrl = rawCustom
          ? /^https?:\/\//i.test(rawCustom)
            ? rawCustom
            : normalizeWhatsappUrl(rawCustom, appGeneralConfig.whatsappDefaultMessage)
          : normalizeWhatsappUrl(
              appGeneralConfig.whatsappNumber,
              appGeneralConfig.whatsappDefaultMessage
            );
        if (waUrl) {
          window.open(waUrl, '_blank', 'noopener,noreferrer');
        }
        return;
      }

      case 'custom_url': {
        if (!rawCustom) return;
        const cleanPath = rawCustom.toLowerCase().replace(/\/+$/, '');
        if (cleanPath === '/' || cleanPath === '') {
          setCurrentView('home');
        } else if (cleanPath === '/socio-fundador') {
          setCurrentView('founder_sales');
        } else if (cleanPath === '/anunciar-banner') {
          setCurrentView('banner_ad_page');
        } else if (cleanPath === '/planos') {
          setCurrentView('plans');
        } else if (cleanPath === '/lojas') {
          setCurrentView('stores');
        } else if (rawCustom.startsWith('/')) {
          window.location.assign(rawCustom);
        } else {
          window.open(rawCustom, '_blank', 'noopener,noreferrer');
        }
        return;
      }
    }
  };

  const getButtonAppearance = (link: BioLinkButton): React.CSSProperties => {
    const isFeatured = Boolean(link.featured);
    const bgHex = link.customBgColor?.trim() || (isFeatured ? style.accentColor : style.surfaceColor);
    const textHex =
      link.customTextColor?.trim() || (isFeatured ? style.accentTextColor : style.buttonTextColor);

    if (style.buttonStyle === 'outline' && !isFeatured && !link.customBgColor) {
      return {
        borderRadius: buttonRadiusCss,
        backgroundColor: 'transparent',
        border: `2px solid ${style.surfaceBorderColor}`,
        color: style.textColor,
      };
    }

    if (style.buttonStyle === 'soft' && !isFeatured && !link.customBgColor) {
      return {
        borderRadius: buttonRadiusCss,
        backgroundColor: hexToRgba(style.surfaceColor, 0.16),
        border: `1px solid ${hexToRgba(style.surfaceBorderColor, 0.35)}`,
        color: style.textColor,
        backdropFilter: 'blur(10px)',
      };
    }

    return {
      borderRadius: buttonRadiusCss,
      backgroundColor: bgHex,
      border: `1px solid ${isFeatured ? bgHex : style.surfaceBorderColor}`,
      color: textHex,
      boxShadow:
        style.buttonStyle === 'shadow' || isFeatured
          ? '0 10px 24px -8px rgba(15, 23, 42, 0.35)'
          : '0 2px 8px -2px rgba(15, 23, 42, 0.12)',
    };
  };

  const enabledLinks = config.links.filter((l) => l.enabled);

  return (
    <div
      style={pageBackgroundStyle}
      className={`${
        isPreview ? 'min-h-[680px] rounded-3xl overflow-hidden' : 'min-h-screen'
      } w-full flex flex-col justify-between transition-colors`}
    >
      <div className="w-full max-w-xl mx-auto px-4 sm:px-6 pt-5 pb-8 flex-1 flex flex-col">
        {/* Top Utility Row: Quick Return + Share Button */}
        <div className="flex items-center justify-between gap-3 mb-4">
          {!isPreview ? (
            <button
              type="button"
              onClick={() => setCurrentView('home')}
              style={{ color: style.mutedTextColor }}
              className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Ir para o Guia</span>
            </button>
          ) : (
            <span
              style={{ color: style.mutedTextColor }}
              className="text-[11px] font-semibold whitespace-nowrap"
            >
              Prévia ao vivo (/bio)
            </span>
          )}

          <button
            type="button"
            onClick={handleShareBio}
            style={{
              backgroundColor: hexToRgba(style.socialIconBgColor, 0.8),
              color: style.socialIconTextColor,
              borderRadius: '12px',
            }}
            className="min-h-[40px] px-3 inline-flex items-center gap-1.5 text-xs font-semibold border border-white/15 hover:opacity-90 transition cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedNotice ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{copiedNotice}</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>Compartilhar</span>
              </>
            )}
          </button>
        </div>

        {/* HEADER PROFILE BLOCK: Social Buttons Above With Logo */}
        <header className="flex flex-col items-center text-center mb-7">
          {config.showSocialIconsTop && resolvedSocials.length > 0 && (
            <nav
              aria-label="Redes sociais oficiais"
              className="flex flex-wrap items-center justify-center gap-2.5 mb-5"
            >
              {resolvedSocials.map((soc) => {
                const isMinimal = style.socialIconStyle === 'minimal';
                return (
                  <a
                    key={soc.id}
                    href={soc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      if (isPreview) {
                        e.preventDefault();
                        setCopiedNotice(`Rede social: ${soc.label}`);
                        window.setTimeout(() => setCopiedNotice(null), 1600);
                      }
                    }}
                    title={soc.label}
                    aria-label={soc.label}
                    style={{
                      borderRadius: socialRadiusCss,
                      backgroundColor: isMinimal ? 'transparent' : style.socialIconBgColor,
                      color: isMinimal ? style.textColor : style.socialIconTextColor,
                      border: isMinimal
                        ? `1px solid ${hexToRgba(style.textColor, 0.28)}`
                        : `1px solid ${hexToRgba(style.surfaceBorderColor, 0.25)}`,
                    }}
                    className="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center shadow-sm hover:-translate-y-0.5 active:scale-95 transition-transform"
                  >
                    {renderSocialIcon(soc.id, 'w-[18px] h-[18px]')}
                  </a>
                );
              })}
            </nav>
          )}

          {/* App Logo */}
          <div
            style={{
              borderRadius: logoRadiusCss,
              border: `3px solid ${hexToRgba(style.accentColor, 0.85)}`,
            }}
            className="w-24 h-24 bg-white overflow-hidden shadow-lg flex items-center justify-center mb-4 shrink-0"
          >
            {!logoFailed && (config.logoUrl || '/logo.png') ? (
              <img
                src={config.logoUrl || '/logo.png'}
                alt={config.profileName || 'Logo'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                onError={() => setLogoFailed(true)}
              />
            ) : (
              <span className="text-2xl font-black text-slate-900 font-display">
                {(config.profileName || 'A').charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          {/* Profile Title */}
          <div className="flex items-center justify-center gap-1.5 max-w-full">
            <h1
              style={{ color: style.textColor }}
              className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight"
            >
              {config.profileName || 'achenacidade'}
            </h1>
            {config.showVerifiedBadge && (
              <span title="Perfil Oficial Verificado" className="inline-flex shrink-0">
                <BadgeCheck style={{ color: style.accentColor }} className="w-5 h-5" />
              </span>
            )}
          </div>

          {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
          {(config.profileHandle?.trim() || config.showCityLocation) && (
            <div
              style={{ color: style.mutedTextColor }}
              className="mt-1.5 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-medium"
            >
              {config.profileHandle?.trim() && (
                <span>{config.profileHandle.trim()}</span>
              )}
              {config.profileHandle?.trim() && config.showCityLocation && (
                <span aria-hidden="true">·</span>
              )}
              {config.showCityLocation && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{cityDisplay}</span>
                </span>
              )}
            </div>
          )}

          {/* Short Bio Description */}
          {config.profileBio?.trim() && (
            <p
              style={{ color: style.mutedTextColor }}
              className="mt-3 text-sm leading-relaxed max-w-md text-balance"
            >
              {config.profileBio.trim()}
            </p>
          )}
        </header>

        {/* MAIN ACTION LINKS STACK */}
        <main className="space-y-3 flex-1">
          {enabledLinks.map((link) => {
            const btnStyle = getButtonAppearance(link);
            const isFeatured = Boolean(link.featured);
            const iconBoxBg = isFeatured
              ? hexToRgba(style.accentTextColor, 0.18)
              : style.buttonStyle === 'outline' || style.buttonStyle === 'soft'
              ? hexToRgba(style.textColor, 0.12)
              : hexToRgba(style.accentColor, 0.12);
            const iconColor = isFeatured
              ? style.accentTextColor
              : style.buttonStyle === 'outline' || style.buttonStyle === 'soft'
              ? style.textColor
              : style.accentColor;

            return (
              <button
                key={link.id}
                type="button"
                onClick={() => void handleLinkClick(link)}
                style={btnStyle}
                className={`w-full ${buttonPaddingClass} flex items-center gap-3.5 text-left transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.99] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2`}
              >
                <div
                  style={{
                    backgroundColor: iconBoxBg,
                    color: iconColor,
                    borderRadius:
                      style.buttonRadius === 'none'
                        ? '0px'
                        : style.buttonRadius === 'full'
                        ? '9999px'
                        : '12px',
                  }}
                  className="w-10 h-10 shrink-0 flex items-center justify-center"
                >
                  {renderLinkIcon(link.icon, 'w-5 h-5')}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm sm:text-[15px] leading-snug truncate">
                    {link.label}
                  </div>
                  {link.subtitle?.trim() && (
                    <div className="text-xs opacity-80 leading-snug line-clamp-1 mt-0.5">
                      {link.subtitle.trim()}
                    </div>
                  )}
                </div>

                <ChevronRight className="w-4 h-4 opacity-70 shrink-0" />
              </button>
            );
          })}
        </main>

        {/* Quiet Footer */}
        <footer className="mt-8 pt-4 text-center">
          <p
            style={{ color: style.mutedTextColor }}
            className="text-xs font-medium opacity-85"
          >
            {config.footerText?.trim() || `${config.profileName || 'achenacidade'} · ${cityDisplay}`}
          </p>
        </footer>
      </div>
    </div>
  );
};
