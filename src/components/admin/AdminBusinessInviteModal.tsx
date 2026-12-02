import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Send,
  Copy,
  Check,
  ExternalLink,
  Download,
  Share2,
  Building2,
  MapPin,
  Phone,
  Sparkles,
  CheckCircle2,
  Package,
  MessageCircle,
  ShieldCheck,
  RotateCcw,
  Megaphone,
  Gift,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import type { Business, Category, City, PlanInvite } from '../../types';
import { useDirectory } from '../../context/DirectoryContext';
import { buildBusinessPublicUrl } from '../../utils/businessShare';
import { getBusinessLogoUrl } from '../../utils/businessMedia';
import { normalizeWhatsappUrl } from '../../utils/seoHelper';

interface AdminBusinessInviteModalProps {
  business: Business | null;
  onClose: () => void;
  onNotify?: (message: string) => void;
}

function buildDefaultInviteMessage(params: {
  business: Business;
  appName: string;
  cityLabel: string;
  categoryName: string;
  publicLink: string;
  claimSignupLink: string;
  includeRegisteredDetails: boolean;
  includeSignupLink: boolean;
  selectedInvite?: PlanInvite | null;
  adminWhatsapp?: string;
}): string {
  const {
    business,
    appName,
    cityLabel,
    categoryName,
    publicLink,
    claimSignupLink,
    includeRegisteredDetails,
    includeSignupLink,
    selectedInvite,
    adminWhatsapp,
  } = params;

  const lines: string[] = [
    `Olá, equipe da *${business.name}*!`,
    '',
    `Temos uma ótima novidade: sua empresa foi *cadastrada automaticamente* no *${appName}*, o guia comercial oficial de *${cityLabel}*, para que mais clientes da cidade encontrem o seu negócio todos os dias.`,
    '',
    `Confira agora a página da sua empresa no aplicativo:`,
    publicLink,
  ];

  if (includeRegisteredDetails) {
    lines.push('', '*Dados exibidos atualmente no seu perfil:*');
    lines.push(`• Empresa: ${business.name}`);
    if (categoryName) lines.push(`• Categoria: ${categoryName}`);
    const locationStr = [business.address, business.neighborhood, cityLabel].filter(Boolean).join(' · ');
    if (locationStr) lines.push(`• Localização: ${locationStr}`);
    const phoneStr = business.whatsapp || business.phone;
    if (phoneStr) lines.push(`• Contato: ${phoneStr}`);
  }

  lines.push(
    '',
    `*O que você ganha ao reivindicar e ativar sua conta no ${appName}:*`,
    `• Vitrine própria para cadastrar produtos, preços, ofertas e serviços com fotos`,
    `• Botão direto para o seu WhatsApp (atendimento direto, sem taxas ou comissões)`,
    `• Selo de Empresa Verificada e controle total de horários, descrição, logo e redes sociais`,
    `• Mais visibilidade nas buscas por produtos, serviços e bairros de ${cityLabel}`
  );

  if (selectedInvite) {
    lines.push(
      '',
      `*Bônus exclusivo de boas-vindas:* use o código *${selectedInvite.code}* para liberar benefícios especiais na ativação do seu painel!`
    );
  }

  lines.push(
    '',
    `*Quer reivindicar sua empresa e começar a cadastrar produtos agora?*`,
    `Acesse o link da sua empresa acima e clique em *"Assumir Empresa"* (ou responda esta mensagem) para enviarmos seu e-mail e senha de acesso ao painel do lojista.`
  );

  if (includeSignupLink) {
    lines.push('', `Também pode conferir os planos e o cadastro completo aqui: ${claimSignupLink}`);
  } else if (adminWhatsapp?.trim()) {
    lines.push('', `Atendimento direto da nossa equipe: ${adminWhatsapp.trim()}`);
  }

  return lines.join('\n');
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function loadCanvasImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => resolve(null), 3500);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

async function generateInviteCardBlob(params: {
  business: Business;
  appName: string;
  cityLabel: string;
  categoryName: string;
  publicLink: string;
  inviteCode?: string;
}): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#0F172A');
  bgGrad.addColorStop(0.55, '#172554');
  bgGrad.addColorStop(1, '#1E3A8A');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative glow orbs
  const orangeGlow = ctx.createRadialGradient(920, 180, 20, 920, 180, 380);
  orangeGlow.addColorStop(0, 'rgba(234, 88, 12, 0.28)');
  orangeGlow.addColorStop(1, 'rgba(234, 88, 12, 0)');
  ctx.fillStyle = orangeGlow;
  ctx.fillRect(0, 0, width, height);

  const blueGlow = ctx.createRadialGradient(140, 1180, 20, 140, 1180, 400);
  blueGlow.addColorStop(0, 'rgba(59, 130, 246, 0.25)');
  blueGlow.addColorStop(1, 'rgba(59, 130, 246, 0)');
  ctx.fillStyle = blueGlow;
  ctx.fillRect(0, 0, width, height);

  // Header brand bar
  const appLogo = await loadCanvasImage('/logo.png');
  if (appLogo) {
    drawRoundedRect(ctx, 72, 62, 68, 68, 16);
    ctx.save();
    ctx.clip();
    ctx.drawImage(appLogo, 72, 62, 68, 68);
    ctx.restore();
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(params.appName, 158, 96);
  ctx.fillStyle = '#93C5FD';
  ctx.font = '600 20px "DM Sans", sans-serif';
  ctx.fillText(`Guia Comercial Oficial · ${params.cityLabel}`, 158, 126);

  // Top notice strip
  drawRoundedRect(ctx, 72, 168, width - 144, 54, 14);
  ctx.fillStyle = 'rgba(234, 88, 12, 0.18)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#FDBA74';
  ctx.font = '700 22px "DM Sans", sans-serif';
  ctx.fillText('CONVITE OFICIAL · EMPRESA CADASTRADA AUTOMATICAMENTE NO APP', 98, 203);

  // Business main white showcase card
  drawRoundedRect(ctx, 72, 248, width - 144, 326, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  const bizLogoUrl = getBusinessLogoUrl(params.business);
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const safeLogoUrl =
    bizLogoUrl && !/^https?:\/\//i.test(bizLogoUrl)
      ? bizLogoUrl
      : `${origin}/api/public/share-logo?businessId=${encodeURIComponent(params.business.id)}`;
  const bizLogo = await loadCanvasImage(safeLogoUrl);

  const thumbX = 104;
  const thumbY = 282;
  const thumbSize = 156;
  drawRoundedRect(ctx, thumbX, thumbY, thumbSize, thumbSize, 24);
  ctx.fillStyle = '#EFF6FF';
  ctx.fill();

  if (bizLogo) {
    ctx.save();
    drawRoundedRect(ctx, thumbX, thumbY, thumbSize, thumbSize, 24);
    ctx.clip();
    ctx.drawImage(bizLogo, thumbX, thumbY, thumbSize, thumbSize);
    ctx.restore();
  } else {
    ctx.fillStyle = '#1D4ED8';
    ctx.font = '800 56px "Plus Jakarta Sans", sans-serif';
    const initial = params.business.name.trim().charAt(0).toUpperCase() || 'E';
    ctx.fillText(initial, thumbX + 58, thumbY + 98);
  }

  // Business name + details inside card
  const infoX = 288;
  const maxInfoW = width - 72 - infoX - 36;
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 38px "Plus Jakarta Sans", sans-serif';
  const nameLines = wrapCanvasText(ctx, params.business.name, maxInfoW).slice(0, 2);
  let cursorY = 324;
  for (const line of nameLines) {
    ctx.fillText(line, infoX, cursorY);
    cursorY += 44;
  }

  ctx.fillStyle = '#EA580C';
  ctx.font = '700 22px "DM Sans", sans-serif';
  ctx.fillText(
    [params.categoryName, params.cityLabel].filter(Boolean).join(' · '),
    infoX,
    cursorY + 6
  );
  cursorY += 42;

  const addrText = [params.business.address, params.business.neighborhood].filter(Boolean).join(' - ');
  if (addrText) {
    ctx.fillStyle = '#475569';
    ctx.font = '500 21px "DM Sans", sans-serif';
    const addrLines = wrapCanvasText(ctx, `Endereço: ${addrText}`, maxInfoW).slice(0, 2);
    for (const l of addrLines) {
      ctx.fillText(l, infoX, cursorY);
      cursorY += 28;
    }
  }

  const contactStr = params.business.whatsapp || params.business.phone;
  if (contactStr) {
    ctx.fillStyle = '#059669';
    ctx.font = '700 21px "DM Sans", sans-serif';
    ctx.fillText(`WhatsApp / Fone: ${contactStr}`, infoX, Math.max(cursorY + 6, 468));
  }

  // Sub-strip inside card prompting claim
  drawRoundedRect(ctx, 104, 496, width - 208, 52, 14);
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#1E293B';
  ctx.font = '600 20px "DM Sans", sans-serif';
  ctx.fillText(
    'Confira seus dados no ar e reivindique este perfil para editar tudo.',
    128,
    529
  );

  // Advantages Section
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Vantagens de assumir seu perfil no ${params.appName}:`, 72, 646);

  const advantages = [
    {
      title: '1. Cadastre seus produtos e ofertas com fotos',
      desc: 'Exiba catálogo completo, preços e serviços para clientes da cidade.',
    },
    {
      title: '2. Atendimento direto no seu WhatsApp',
      desc: 'Clientes falam direto com sua loja — zero taxas ou comissões.',
    },
    {
      title: '3. Selo Verificado e dados atualizados',
      desc: 'Personalize logo, capa, horários de atendimento e redes sociais.',
    },
    {
      title: '4. Destaque nas buscas locais',
      desc: `Seja encontrado por nome, categoria e bairro em ${params.cityLabel}.`,
    },
  ];

  let advY = 684;
  for (const adv of advantages) {
    drawRoundedRect(ctx, 72, advY, width - 144, 104, 20);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#FB923C';
    ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(adv.title, 104, advY + 42);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '500 21px "DM Sans", sans-serif';
    ctx.fillText(adv.desc, 104, advY + 78);

    advY += 120;
  }

  // Call to Action Footer Box
  const ctaY = 1172;
  drawRoundedRect(ctx, 72, ctaY, width - 144, 128, 24);
  const ctaGrad = ctx.createLinearGradient(72, ctaY, width - 72, ctaY);
  ctaGrad.addColorStop(0, '#EA580C');
  ctaGrad.addColorStop(1, '#F97316');
  ctx.fillStyle = ctaGrad;
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    params.inviteCode
      ? `REIVINDIQUE AGORA · CÓDIGO CONVITE: ${params.inviteCode}`
      : 'ACESSE SEU LINK E REIVINDIQUE SUA EMPRESA!',
    106,
    ctaY + 52
  );

  ctx.fillStyle = '#FFF7ED';
  ctx.font = '600 20px "DM Sans", sans-serif';
  const shortLink = params.publicLink.replace(/^https?:\/\//i, '');
  ctx.fillText(
    shortLink.length > 68 ? `${shortLink.slice(0, 65)}...` : shortLink,
    106,
    ctaY + 92
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95);
  });
}

export const AdminBusinessInviteModal: React.FC<AdminBusinessInviteModalProps> = ({
  business,
  onClose,
  onNotify,
}) => {
  const {
    cities,
    categories,
    planInvites,
    appGeneralConfig,
    openModal,
  } = useDirectory();

  const [includeClaimParam, setIncludeClaimParam] = useState(true);
  const [includeRegisteredDetails, setIncludeRegisteredDetails] = useState(true);
  const [includeSignupLink, setIncludeSignupLink] = useState(true);
  const [selectedInviteId, setSelectedInviteId] = useState<string>('');
  const [targetPhone, setTargetPhone] = useState('');
  const [messageText, setMessageText] = useState('');
  const [messageEditedManually, setMessageEditedManually] = useState(false);
  const [copiedType, setCopiedType] = useState<'link' | 'message' | null>(null);
  const [isExportingCard, setIsExportingCard] = useState(false);

  const city = useMemo(
    () => (business ? cities.find((c) => c.id === business.cityId) || cities[0] : undefined),
    [business, cities]
  );
  const category = useMemo(
    () => (business ? categories.find((cat) => cat.id === business.categoryId) : undefined),
    [business, categories]
  );

  const activePlanInvites = useMemo(
    () => planInvites.filter((inv) => inv.status === 'active' && inv.usedCount < inv.maxUses),
    [planInvites]
  );
  const selectedInvite = useMemo(
    () => activePlanInvites.find((inv) => inv.id === selectedInviteId) || null,
    [activePlanInvites, selectedInviteId]
  );

  const appName = (appGeneralConfig.appName || 'achenacidade').trim() || 'achenacidade';
  const cityLabel = city
    ? `${city.name} - ${city.state}`
    : appGeneralConfig.cityLabel || 'Alagoinhas - BA';

  const baseBusinessUrl = useMemo(() => {
    if (!business) return '';
    return buildBusinessPublicUrl(business, city);
  }, [business, city]);

  const inviteBusinessLink = useMemo(() => {
    if (!baseBusinessUrl) return '';
    return includeClaimParam ? `${baseBusinessUrl}?reivindicar=1` : baseBusinessUrl;
  }, [baseBusinessUrl, includeClaimParam]);

  const claimSignupLink = useMemo(() => {
    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin.replace(/\/+$/, '')
        : 'https://achenacidade.com.br';
    if (selectedInvite) {
      return `${origin}/?convite=${encodeURIComponent(selectedInvite.code)}`;
    }
    return `${origin}/?painel=1`;
  }, [selectedInvite]);

  const prevBusinessIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!business) return;
    if (prevBusinessIdRef.current !== business.id) {
      prevBusinessIdRef.current = business.id;
      setTargetPhone((business.whatsapp || business.phone || '').trim());
      setMessageEditedManually(false);
      setSelectedInviteId('');
    }
  }, [business]);

  useEffect(() => {
    if (!business || messageEditedManually) return;
    setMessageText(
      buildDefaultInviteMessage({
        business,
        appName,
        cityLabel,
        categoryName: category?.name || 'Comércio Local',
        publicLink: inviteBusinessLink,
        claimSignupLink,
        includeRegisteredDetails,
        includeSignupLink,
        selectedInvite,
        adminWhatsapp: appGeneralConfig.whatsappNumber,
      })
    );
  }, [
    business,
    appName,
    cityLabel,
    category?.name,
    inviteBusinessLink,
    claimSignupLink,
    includeRegisteredDetails,
    includeSignupLink,
    selectedInvite,
    appGeneralConfig.whatsappNumber,
    messageEditedManually,
  ]);

  if (!business) return null;

  const logoSrc = getBusinessLogoUrl(business);

  const copyToClipboard = async (text: string, kind: 'link' | 'message', feedback: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedType(kind);
    onNotify?.(feedback);
    window.setTimeout(() => setCopiedType(null), 2200);
  };

  const handleResetMessage = () => {
    setMessageEditedManually(false);
    setMessageText(
      buildDefaultInviteMessage({
        business,
        appName,
        cityLabel,
        categoryName: category?.name || 'Comércio Local',
        publicLink: inviteBusinessLink,
        claimSignupLink,
        includeRegisteredDetails,
        includeSignupLink,
        selectedInvite,
        adminWhatsapp: appGeneralConfig.whatsappNumber,
      })
    );
  };

  const whatsappSendUrl = normalizeWhatsappUrl(targetPhone, messageText);

  const handleDownloadCard = async () => {
    setIsExportingCard(true);
    try {
      const blob = await generateInviteCardBlob({
        business,
        appName,
        cityLabel,
        categoryName: category?.name || 'Comércio Local',
        publicLink: inviteBusinessLink,
        inviteCode: selectedInvite?.code,
      });
      if (!blob) {
        onNotify?.('Não foi possível gerar a imagem do convite.');
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `convite-${business.slug || business.id}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      onNotify?.('Card de convite baixado em PNG! Você pode enviá-lo junto com a mensagem.');
    } finally {
      setIsExportingCard(false);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      await copyToClipboard(
        messageText,
        'message',
        'Convite completo copiado! Cole no WhatsApp, e-mail ou Instagram da empresa.'
      );
      return;
    }

    setIsExportingCard(true);
    try {
      const blob = await generateInviteCardBlob({
        business,
        appName,
        cityLabel,
        categoryName: category?.name || 'Comércio Local',
        publicLink: inviteBusinessLink,
        inviteCode: selectedInvite?.code,
      });
      const files: File[] = blob
        ? [new File([blob], `convite-${business.slug || business.id}.png`, { type: 'image/png' })]
        : [];

      if (
        files.length > 0 &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files, title: `Convite ${business.name}`, text: messageText })
      ) {
        await navigator.share({
          title: `Convite para ${business.name} — ${appName}`,
          text: messageText,
          files,
        });
        return;
      }

      await navigator.share({
        title: `Convite para ${business.name} — ${appName}`,
        text: messageText,
        url: inviteBusinessLink,
      });
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        await copyToClipboard(
          messageText,
          'message',
          'Convite completo copiado para compartilhar!'
        );
      }
    } finally {
      setIsExportingCard(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
      <div className="relative w-full max-w-6xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Megaphone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate font-display">
                Convidar Empresa para Reivindicar Perfil — {business.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Envie os dados cadastrados automaticamente, as vantagens do app e o link direto da loja para o dono assumir e cadastrar produtos.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
            title="Fechar janela de convite"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: High-Converting Visual Invitation Preview */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-950 via-blue-950 to-blue-900 text-white p-5 space-y-4">
              {/* Brand Top Strip */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src="/logo.png"
                    alt={appName}
                    className="w-9 h-9 rounded-lg object-cover bg-white shrink-0"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold tracking-tight truncate font-display">
                      {appName}
                    </div>
                    <div className="text-[11px] text-blue-200 truncate">{cityLabel}</div>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-orange-300 whitespace-nowrap shrink-0">
                  Cadastro Automático
                </span>
              </div>

              {/* Headline */}
              <div className="space-y-1.5">
                <h4 className="text-lg font-extrabold leading-snug font-display">
                  {business.name}, sua página já está no ar!
                </h4>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Sua empresa foi cadastrada automaticamente no nosso guia comercial para que clientes da região encontrem seu contato com facilidade.
                </p>
              </div>

              {/* Registered Details Snapshot */}
              <div className="rounded-xl bg-white text-slate-900 p-3.5 space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center shrink-0">
                    {logoSrc ? (
                      <img
                        src={logoSrc}
                        alt={business.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <Building2 className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-slate-900 truncate">
                      {business.name}
                    </div>
                    <div className="text-[11px] font-semibold text-orange-600 truncate">
                      {[category?.name, business.neighborhood].filter(Boolean).join(' · ') || cityLabel}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-1 text-[11px] text-slate-600">
                  {(business.address || business.neighborhood) && (
                    <div className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0 mt-0.5" />
                      <span>
                        {[business.address, business.neighborhood, cityLabel]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </div>
                  )}
                  {(business.whatsapp || business.phone) && (
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="font-mono">{business.whatsapp || business.phone}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* App Advantages */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-blue-100">
                  Por que reivindicar e configurar sua conta:
                </div>
                <ul className="space-y-1.5 text-xs text-slate-100">
                  <li className="flex items-start gap-2">
                    <Package className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
                    <span>Cadastre seus produtos, preços, ofertas e serviços com fotos</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Receba pedidos direto no seu WhatsApp, sem comissões</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                    <span>Ganhe selo de Empresa Verificada e edite horários, logo e capa</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                    <span>Apareça nas buscas locais por bairro, categoria e produto</span>
                  </li>
                </ul>
              </div>

              {/* Call To Action Preview */}
              <div className="rounded-xl bg-orange-600 p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-white">
                    Confira e Reivindique sua Empresa Agora
                  </span>
                  <ArrowRight className="w-4 h-4 text-white shrink-0" />
                </div>
                <div className="text-[11px] font-mono text-orange-100 break-all">
                  {inviteBusinessLink}
                </div>
              </div>
            </div>

            {/* Visual Card Quick Actions */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => void handleDownloadCard()}
                disabled={isExportingCard}
                className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
              >
                {isExportingCard ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                ) : (
                  <Download className="w-3.5 h-3.5 text-blue-600" />
                )}
                <span>Baixar Card PNG</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  openModal('business_detail', business.id);
                }}
                className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-orange-600" />
                <span>Ver Página da Loja</span>
              </button>
            </div>
          </div>

          {/* Right Column: Link Config, Text Composer & Send Controls */}
          <div className="lg:col-span-7 space-y-4">
            {/* Business Direct Link Strip */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  Link da Empresa Enviado no Convite
                </label>
                <button
                  type="button"
                  onClick={() =>
                    void copyToClipboard(
                      inviteBusinessLink,
                      'link',
                      'Link da empresa copiado para a área de transferência!'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 text-blue-700 dark:text-blue-300 text-xs font-bold transition cursor-pointer"
                >
                  {copiedType === 'link' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Link Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar Link</span>
                    </>
                  )}
                </button>
              </div>

              <div className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-slate-700 dark:text-slate-200 break-all">
                {inviteBusinessLink}
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-slate-600 dark:text-slate-300">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeClaimParam}
                    onChange={(e) => setIncludeClaimParam(e.target.checked)}
                    className="w-3.5 h-3.5 accent-blue-600 rounded"
                  />
                  <span>Destacar aviso de reivindicação ao abrir link</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeRegisteredDetails}
                    onChange={(e) => setIncludeRegisteredDetails(e.target.checked)}
                    className="w-3.5 h-3.5 accent-blue-600 rounded"
                  />
                  <span>Mostrar dados cadastrados na mensagem</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeSignupLink}
                    onChange={(e) => setIncludeSignupLink(e.target.checked)}
                    className="w-3.5 h-3.5 accent-blue-600 rounded"
                  />
                  <span>Incluir link de cadastro / planos</span>
                </label>
              </div>
            </div>

            {/* Recipient WhatsApp + Optional Invite Code */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  WhatsApp da Empresa (Destinatário)
                </label>
                <input
                  type="text"
                  value={targetPhone}
                  onChange={(e) => setTargetPhone(e.target.value)}
                  placeholder="Ex: 75999990000"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-mono text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
                />
                {!targetPhone.trim() && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1">
                    Informe um número com DDD para enviar diretamente pelo WhatsApp.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                  <Gift className="w-3.5 h-3.5 text-orange-600" />
                  <span>Anexar Código de Convite VIP (Opcional)</span>
                </label>
                <select
                  value={selectedInviteId}
                  onChange={(e) => setSelectedInviteId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white outline-none cursor-pointer"
                >
                  <option value="">Sem código bônus anexo</option>
                  {activePlanInvites.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.code} ({inv.usedCount}/{inv.maxUses} usos)
                      {inv.recipientHint ? ` — ${inv.recipientHint}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Editable Message Textarea */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Texto do Convite (Personalizável antes de enviar)
                </label>
                {messageEditedManually && (
                  <button
                    type="button"
                    onClick={handleResetMessage}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Restaurar Modelo Padrão</span>
                  </button>
                )}
              </div>

              <textarea
                rows={12}
                value={messageText}
                onChange={(e) => {
                  setMessageText(e.target.value);
                  setMessageEditedManually(true);
                }}
                className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Send / Share Action Buttons */}
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => void handleNativeShare()}
                disabled={isExportingCard}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center gap-2 transition cursor-pointer disabled:opacity-60"
              >
                <Share2 className="w-4 h-4 text-blue-600" />
                <span>Compartilhar Card + Texto</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  void copyToClipboard(
                    messageText,
                    'message',
                    'Convite completo copiado! Cole no WhatsApp, Instagram ou e-mail da empresa.'
                  )
                }
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-2 transition cursor-pointer shadow-xs"
              >
                {copiedType === 'message' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Convite Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copiar Mensagem</span>
                  </>
                )}
              </button>

              {whatsappSendUrl ? (
                <a
                  href={whatsappSendUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 transition shadow-sm cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-4 h-4" />
                  <span>Enviar no WhatsApp da Empresa</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="px-5 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-400 text-xs sm:text-sm font-bold flex items-center gap-2 cursor-not-allowed whitespace-nowrap"
                >
                  <Send className="w-4 h-4" />
                  <span>Informe o WhatsApp acima</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
