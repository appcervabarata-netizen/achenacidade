import type {
  AppGeneralConfig,
  BioButtonRadius,
  BioLogoShape,
  BioPageConfig,
  BioPageVisualConfig,
  BioSocialIconStyle,
  BioThemePreset,
} from '../types';

export const BIO_THEME_PRESETS: Array<{
  id: Exclude<BioThemePreset, 'custom'>;
  name: string;
  description: string;
  style: Partial<BioPageVisualConfig>;
}> = [
  {
    id: 'cobalt-brand',
    name: 'Azul & Laranja Oficial',
    description: 'Identidade oficial achenacidade com contraste elevado.',
    style: {
      themePreset: 'cobalt-brand',
      backgroundType: 'gradient',
      backgroundColor: '#0F172A',
      backgroundGradientTo: '#1E3A8A',
      surfaceColor: '#FFFFFF',
      surfaceBorderColor: '#DBEAFE',
      textColor: '#FFFFFF',
      mutedTextColor: '#CBD5E1',
      buttonTextColor: '#0F172A',
      accentColor: '#EA580C',
      accentTextColor: '#FFFFFF',
      socialIconBgColor: '#1E293B',
      socialIconTextColor: '#FFFFFF',
    },
  },
  {
    id: 'clean-light',
    name: 'Claro Editorial',
    description: 'Fundo claro limpo com botões brancos e destaque azul.',
    style: {
      themePreset: 'clean-light',
      backgroundType: 'gradient',
      backgroundColor: '#F8FAFC',
      backgroundGradientTo: '#EFF6FF',
      surfaceColor: '#FFFFFF',
      surfaceBorderColor: '#CBD5E1',
      textColor: '#0F172A',
      mutedTextColor: '#475569',
      buttonTextColor: '#0F172A',
      accentColor: '#1D4ED8',
      accentTextColor: '#FFFFFF',
      socialIconBgColor: '#FFFFFF',
      socialIconTextColor: '#0F172A',
    },
  },
  {
    id: 'midnight-dark',
    name: 'Escuro Sofisticado',
    description: 'Fundo noturno profundo com botões escuros e acento dourado.',
    style: {
      themePreset: 'midnight-dark',
      backgroundType: 'gradient',
      backgroundColor: '#090D16',
      backgroundGradientTo: '#1E293B',
      surfaceColor: '#1E293B',
      surfaceBorderColor: '#334155',
      textColor: '#F8FAFC',
      mutedTextColor: '#94A3B8',
      buttonTextColor: '#F8FAFC',
      accentColor: '#D97706',
      accentTextColor: '#FFFFFF',
      socialIconBgColor: '#1E293B',
      socialIconTextColor: '#F8FAFC',
    },
  },
  {
    id: 'sunset-orange',
    name: 'Laranja Energia',
    description: 'Gradiente vibrante em laranja e azul escuro.',
    style: {
      themePreset: 'sunset-orange',
      backgroundType: 'gradient',
      backgroundColor: '#7C2D12',
      backgroundGradientTo: '#EA580C',
      surfaceColor: '#FFFFFF',
      surfaceBorderColor: '#FED7AA',
      textColor: '#FFFFFF',
      mutedTextColor: '#FFEDD5',
      buttonTextColor: '#0F172A',
      accentColor: '#0F172A',
      accentTextColor: '#FFFFFF',
      socialIconBgColor: '#0F172A',
      socialIconTextColor: '#FFFFFF',
    },
  },
  {
    id: 'emerald-local',
    name: 'Esmeralda & WhatsApp',
    description: 'Paleta verde esmeralda focada em conversão direta.',
    style: {
      themePreset: 'emerald-local',
      backgroundType: 'gradient',
      backgroundColor: '#064E3B',
      backgroundGradientTo: '#0F172A',
      surfaceColor: '#FFFFFF',
      surfaceBorderColor: '#A7F3D0',
      textColor: '#FFFFFF',
      mutedTextColor: '#D1FAE5',
      buttonTextColor: '#0F172A',
      accentColor: '#10B981',
      accentTextColor: '#052E16',
      socialIconBgColor: '#065F46',
      socialIconTextColor: '#FFFFFF',
    },
  },
];

export function createDefaultBioPageConfig(appGeneral?: Partial<AppGeneralConfig>): BioPageConfig {
  return {
    profileName: appGeneral?.appName?.trim() || 'achenacidade',
    profileHandle: '@achenacidade',
    profileBio:
      appGeneral?.tagline?.trim() ||
      'Guia comercial local · Encontre lojas, ofertas, planos e atendimento direto no WhatsApp.',
    logoUrl: '/logo.png',
    showVerifiedBadge: true,
    showCityLocation: true,
    cityLabelOverride: '',
    showSocialIconsTop: true,
    socialButtons: [
      { id: 'instagram', label: 'Instagram', enabled: true, customUrl: '' },
      { id: 'whatsapp', label: 'WhatsApp', enabled: true, customUrl: '' },
      { id: 'facebook', label: 'Facebook', enabled: true, customUrl: '' },
      { id: 'youtube', label: 'YouTube', enabled: false, customUrl: '' },
      { id: 'tiktok', label: 'TikTok', enabled: false, customUrl: '' },
      { id: 'linkedin', label: 'LinkedIn', enabled: false, customUrl: '' },
      { id: 'website', label: 'Site Oficial', enabled: true, customUrl: '' },
    ],
    links: [
      {
        id: 'bio-link-home',
        label: 'Página Principal · Guia da Cidade',
        subtitle: 'Busque lojas, produtos, serviços e ofertas locais',
        actionType: 'home',
        customUrl: '',
        icon: 'home',
        featured: false,
        enabled: true,
      },
      {
        id: 'bio-link-plans',
        label: 'Página de Planos',
        subtitle: 'Conheça o Plano Gratuito e planos de destaque para empresas',
        actionType: 'plans',
        customUrl: '',
        icon: 'plans',
        featured: false,
        enabled: true,
      },
      {
        id: 'bio-link-founder',
        label: 'Convite Vitalício · Sócio Fundador',
        subtitle: 'Pagamento único com 150 itens e destaque VIP vitalício',
        actionType: 'founder',
        customUrl: '',
        icon: 'crown',
        featured: true,
        enabled: true,
      },
      {
        id: 'bio-link-invite',
        label: 'Página do Convite (6 Meses Grátis)',
        subtitle: 'Ative seu código ou link de convite VIP para sua loja',
        actionType: 'invite',
        customUrl: '',
        icon: 'ticket',
        featured: false,
        enabled: true,
      },
      {
        id: 'bio-link-whatsapp',
        label: 'Falar no WhatsApp',
        subtitle: 'Atendimento direto para dúvidas, suporte e cadastro',
        actionType: 'whatsapp',
        customUrl: '',
        icon: 'whatsapp',
        featured: false,
        enabled: true,
      },
      {
        id: 'bio-link-register',
        label: 'Cadastrar Minha Loja Grátis',
        subtitle: 'Crie sua vitrine digital sem pagar mensalidade',
        actionType: 'register_store',
        customUrl: '',
        icon: 'store',
        featured: false,
        enabled: true,
      },
      {
        id: 'bio-link-banners',
        label: 'Anunciar nos Banners Rotativos',
        subtitle: 'Destaque sua marca no topo das buscas da cidade',
        actionType: 'custom_url',
        customUrl: '/anunciar-banner',
        icon: 'megaphone',
        featured: false,
        enabled: false,
      },
    ],
    style: {
      themePreset: 'cobalt-brand',
      backgroundType: 'gradient',
      backgroundColor: '#0F172A',
      backgroundGradientTo: '#1E3A8A',
      surfaceColor: '#FFFFFF',
      surfaceBorderColor: '#DBEAFE',
      textColor: '#FFFFFF',
      mutedTextColor: '#CBD5E1',
      buttonTextColor: '#0F172A',
      accentColor: '#EA580C',
      accentTextColor: '#FFFFFF',
      logoShape: 'circle',
      buttonRadius: 'lg',
      buttonStyle: 'filled',
      buttonSize: 'normal',
      socialIconStyle: 'circle',
      socialIconBgColor: '#1E293B',
      socialIconTextColor: '#FFFFFF',
    },
    footerText: 'Conectando moradores e negócios locais',
  };
}

export function mergeBioPageConfig(
  incoming: Partial<BioPageConfig> | undefined,
  appGeneral?: Partial<AppGeneralConfig>
): BioPageConfig {
  const defaults = createDefaultBioPageConfig(appGeneral);
  if (!incoming) return defaults;

  return {
    ...defaults,
    ...incoming,
    socialButtons:
      Array.isArray(incoming.socialButtons) && incoming.socialButtons.length > 0
        ? incoming.socialButtons
        : defaults.socialButtons,
    links:
      Array.isArray(incoming.links) && incoming.links.length > 0
        ? incoming.links
        : defaults.links,
    style: {
      ...defaults.style,
      ...(incoming.style || {}),
    },
  };
}

export function getBioButtonRadiusPx(radius: BioButtonRadius): string {
  switch (radius) {
    case 'none':
      return '0px';
    case 'sm':
      return '8px';
    case 'md':
      return '14px';
    case 'lg':
      return '20px';
    case 'full':
      return '9999px';
    default:
      return '16px';
  }
}

export function getBioLogoRadiusPx(shape: BioLogoShape): string {
  switch (shape) {
    case 'circle':
      return '9999px';
    case 'rounded':
      return '22px';
    case 'square':
      return '6px';
    default:
      return '9999px';
  }
}

export function getBioSocialRadiusPx(style: BioSocialIconStyle): string {
  switch (style) {
    case 'circle':
      return '9999px';
    case 'rounded':
      return '12px';
    case 'minimal':
      return '10px';
    default:
      return '9999px';
  }
}
