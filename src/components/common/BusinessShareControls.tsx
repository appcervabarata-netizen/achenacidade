import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Instagram,
  Link2,
  MapPin,
  MessageCircle,
  Share2,
} from 'lucide-react';
import type { Business, City } from '../../types';
import { buildBusinessShareData } from '../../utils/businessShare';

interface BusinessShareControlsProps {
  business: Business;
  city?: City | null;
  categoryName?: string;
  variant?: 'card' | 'compact';
  onOpenBusiness?: () => void;
  onNotify?: (message: string) => void;
}

export const BusinessShareControls: React.FC<BusinessShareControlsProps> = ({
  business,
  city,
  categoryName,
  variant = 'card',
  onOpenBusiness,
  onNotify,
}) => {
  const [copiedMode, setCopiedMode] = useState<'link' | 'instagram' | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const shareData = buildBusinessShareData(business, city, categoryName);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const copyText = async (text: string, mode: 'link' | 'instagram', toastMsg: string) => {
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
    setCopiedMode(mode);
    onNotify?.(toastMsg);
    window.setTimeout(() => {
      setCopiedMode((prev) => (prev === mode ? null : prev));
    }, 2200);
  };

  const handleNativeShareOrToggle = async () => {
    if (variant === 'compact') {
      setMenuOpen((prev) => !prev);
      return;
    }
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: shareData.shareTitle,
          text: shareData.shareText,
          url: shareData.publicUrl,
        });
        return;
      } catch {
        // Fallback to copying link or letting user pick a social network below
      }
    }
    await copyText(
      shareData.publicUrl,
      'link',
      'Link da empresa copiado para compartilhar!'
    );
  };

  if (variant === 'compact') {
    return (
      <div className="relative flex flex-wrap items-center gap-1.5" ref={popoverRef}>
        <button
          type="button"
          onClick={() =>
            void copyText(
              shareData.publicUrl,
              'link',
              `Link copiado: ${shareData.publicPath}`
            )
          }
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-mono transition cursor-pointer max-w-[230px]"
          title={`Copiar link completo: ${shareData.publicUrl}`}
        >
          {copiedMode === 'link' ? (
            <Check className="w-3 h-3 text-emerald-600 shrink-0" />
          ) : (
            <Link2 className="w-3 h-3 text-blue-600 shrink-0" />
          )}
          <span className="truncate">{shareData.publicPath}</span>
        </button>

        {onOpenBusiness && (
          <button
            type="button"
            onClick={onOpenBusiness}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition cursor-pointer shrink-0"
            title="Abrir página da empresa"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={() => void handleNativeShareOrToggle()}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-bold text-[11px] transition cursor-pointer whitespace-nowrap shrink-0"
          title="Compartilhar empresa nas redes sociais"
        >
          <Share2 className="w-3 h-3 shrink-0" />
          <span>Compartilhar</span>
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-full mt-1.5 z-40 w-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl p-2.5 space-y-1.5 text-left">
            <div className="px-2 py-1 border-b border-slate-100 dark:border-slate-800">
              <div className="text-[11px] font-bold text-slate-900 dark:text-white truncate">
                {business.name}
              </div>
              <div className="text-[10px] text-slate-500 font-mono truncate">
                {shareData.cityLabel} · {shareData.publicPath}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                void copyText(
                  shareData.publicUrl,
                  'link',
                  `Link copiado: ${shareData.publicUrl}`
                );
                setMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>Copiar Link Direto</span>
            </button>

            <a
              href={shareData.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Enviar no WhatsApp</span>
            </a>

            <a
              href={shareData.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-950/40 text-xs font-semibold text-blue-700 dark:text-blue-300"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>Compartilhar no Facebook</span>
            </a>

            <a
              href={shareData.xUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>Postar no X (Twitter)</span>
            </a>

            <button
              type="button"
              onClick={() => {
                void copyText(
                  shareData.instagramCopyText,
                  'instagram',
                  'Link e texto copiados para Stories ou Bio do Instagram!'
                );
                setMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-pink-50 dark:hover:bg-pink-950/40 text-xs font-semibold text-pink-700 dark:text-pink-300 cursor-pointer"
            >
              <Instagram className="w-3.5 h-3.5 shrink-0" />
              <span>Copiar p/ Instagram Stories/Bio</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1 font-bold text-slate-900 dark:text-white">
              <Link2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
              Link da Empresa na Cidade
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-medium">
              <MapPin className="w-3 h-3 text-orange-500 shrink-0" />
              {shareData.cityLabel}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleNativeShareOrToggle()}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0"
        >
          <Share2 className="w-3.5 h-3.5 shrink-0" />
          <span>Compartilhar nas Redes</span>
        </button>
      </div>

      {/* City + Company URL Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 min-w-0">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
            {shareData.cityLabel}
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
            /
          </span>
          <input
            type="text"
            readOnly
            value={shareData.publicUrl}
            onFocus={(e) => e.currentTarget.select()}
            aria-label="Link público da empresa"
            className="w-full bg-transparent text-xs font-mono text-slate-800 dark:text-slate-200 outline-none truncate"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              void copyText(
                shareData.publicUrl,
                'link',
                'Link público da empresa copiado!'
              )
            }
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0 ${
              copiedMode === 'link'
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {copiedMode === 'link' ? (
              <Check className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Copy className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{copiedMode === 'link' ? 'Link Copiado!' : 'Copiar Link'}</span>
          </button>

          {onOpenBusiness && (
            <button
              type="button"
              onClick={onOpenBusiness}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>Abrir</span>
            </button>
          )}
        </div>
      </div>

      {/* Direct Social Network Share Actions */}
      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        <a
          href={shareData.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition whitespace-nowrap shrink-0"
        >
          <MessageCircle className="w-3.5 h-3.5 shrink-0" />
          <span>WhatsApp</span>
        </a>

        <a
          href={shareData.facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold transition whitespace-nowrap shrink-0"
        >
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          <span>Facebook</span>
        </a>

        <a
          href={shareData.xUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-[11px] font-bold transition whitespace-nowrap shrink-0"
        >
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          <span>X / Twitter</span>
        </a>

        <button
          type="button"
          onClick={() =>
            void copyText(
              shareData.instagramCopyText,
              'instagram',
              'Link e legenda copiados para colar no Instagram!'
            )
          }
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
            copiedMode === 'instagram'
              ? 'bg-emerald-600 text-white'
              : 'bg-pink-600 hover:bg-pink-700 text-white'
          }`}
        >
          {copiedMode === 'instagram' ? (
            <Check className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <Instagram className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>{copiedMode === 'instagram' ? 'Copiado p/ Instagram!' : 'Instagram (Copiar)'}</span>
        </button>
      </div>
    </div>
  );
};
