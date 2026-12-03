import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Instagram,
  Loader2,
  MessageCircle,
  Share2,
} from 'lucide-react';
import type { Business, City } from '../../types';
import { buildBusinessShareData, getBusinessSlug } from '../../utils/businessShare';
import { getBusinessLogoUrl } from '../../utils/businessMedia';

interface BusinessShareControlsProps {
  business: Business;
  city?: City | null;
  categoryName?: string;
  variant?: 'card' | 'compact';
  onOpenBusiness?: () => void;
  onNotify?: (message: string) => void;
}

async function fetchBusinessLogoAsFile(
  directLogoUrl: string,
  shareLogoUrl: string,
  fileSlug: string
): Promise<File | null> {
  const tryFetchBlob = async (targetUrl: string): Promise<File | null> => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 2200);
    try {
      const res = await fetch(targetUrl, { signal: controller.signal });
      if (!res.ok) return null;
      const blob = await res.blob();
      if (!blob.type.startsWith('image/')) return null;
      const ext =
        blob.type === 'image/jpeg'
          ? 'jpg'
          : blob.type === 'image/webp'
          ? 'webp'
          : 'png';
      return new File([blob], `${fileSlug || 'empresa'}-logo.${ext}`, {
        type: blob.type,
      });
    } catch {
      return null;
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  const trimmed = (directLogoUrl || '').trim();
  if (trimmed.startsWith('data:image/') || trimmed.startsWith('/')) {
    const directFile = await tryFetchBlob(trimmed);
    if (directFile) return directFile;
  }

  return tryFetchBlob(shareLogoUrl);
}

export async function shareBusinessDirectly(params: {
  business: Business;
  city?: City | null;
  categoryName?: string;
  onNotify?: (message: string) => void;
}): Promise<'shared' | 'aborted' | 'unavailable'> {
  const { business, city, categoryName, onNotify } = params;
  const shareData = buildBusinessShareData(business, city, categoryName);

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const resolvedLogoUrl = getBusinessLogoUrl(business);
      let logoFile: File | null = null;
      if (resolvedLogoUrl && typeof navigator.canShare === 'function') {
        logoFile = await fetchBusinessLogoAsFile(
          resolvedLogoUrl,
          shareData.shareLogoEndpoint,
          getBusinessSlug(business)
        );
      }

      const basePayload: ShareData = {
        title: shareData.businessName,
        text: `${shareData.businessName}\n${shareData.shortDescription}`,
        url: shareData.publicUrl,
      };

      if (
        logoFile &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [logoFile], title: basePayload.title, text: basePayload.text })
      ) {
        try {
          await navigator.share({
            title: shareData.businessName,
            text: `${shareData.businessName}\n${shareData.shortDescription}\n\n${shareData.publicUrl}`,
            url: shareData.publicUrl,
            files: [logoFile],
          });
          return 'shared';
        } catch (fileShareErr) {
          if (fileShareErr instanceof DOMException && fileShareErr.name === 'AbortError') {
            return 'aborted';
          }
        }
      }

      await navigator.share(basePayload);
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'aborted';
      }
    }
  }

  onNotify?.('Abrindo opções de compartilhamento...');
  return 'unavailable';
}

export const BusinessShareControls: React.FC<BusinessShareControlsProps> = ({
  business,
  city,
  categoryName,
  variant = 'card',
  onNotify,
}) => {
  const [copied, setCopied] = useState(false);
  const [isPreparingShare, setIsPreparingShare] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const shareData = buildBusinessShareData(business, city, categoryName);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const copyText = async (text: string, toastMsg: string) => {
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
    setCopied(true);
    onNotify?.(toastMsg);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const handleShareClick = async () => {
    if (menuOpen) {
      setMenuOpen(false);
      return;
    }

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      setIsPreparingShare(true);
      try {
        const result = await shareBusinessDirectly({ business, city, categoryName });
        if (result === 'shared' || result === 'aborted') {
          return;
        }
      } finally {
        setIsPreparingShare(false);
      }
    }

    setMenuOpen(true);
  };

  const isCompact = variant === 'compact';

  return (
    <div className="relative inline-block" ref={wrapperRef}>
      <button
        type="button"
        onClick={() => void handleShareClick()}
        disabled={isPreparingShare}
        className={
          isCompact
            ? 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold transition cursor-pointer whitespace-nowrap disabled:opacity-70'
            : 'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-bold shadow-xs transition cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-70'
        }
      >
        {isPreparingShare ? (
          <Loader2 className="w-4 h-4 animate-spin text-blue-600 shrink-0" />
        ) : copied ? (
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
        ) : (
          <Share2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
        )}
        <span>{copied ? 'Copiado!' : 'Compartilhar empresa'}</span>
      </button>

      {menuOpen && (
        <div className="absolute right-0 top-full mt-1.5 z-40 w-48 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl p-1.5 space-y-0.5 text-left">
          <a
            href={shareData.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span>WhatsApp</span>
          </a>

          <a
            href={shareData.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/40 text-xs font-semibold text-blue-700 dark:text-blue-300"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span>Facebook</span>
          </a>

          <a
            href={shareData.xUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span>X (Twitter)</span>
          </a>

          <button
            type="button"
            onClick={() => {
              void copyText(
                shareData.instagramCopyText,
                'Nome, descrição e link copiados para o Instagram!'
              );
              setMenuOpen(false);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-pink-50 dark:hover:bg-pink-950/40 text-xs font-semibold text-pink-700 dark:text-pink-300 cursor-pointer"
          >
            <Instagram className="w-3.5 h-3.5 shrink-0" />
            <span>Instagram</span>
          </button>

          <button
            type="button"
            onClick={() => {
              void copyText(
                `${shareData.businessName}\n${shareData.shortDescription}\n${shareData.publicUrl}`,
                'Nome, descrição e link copiados!'
              );
              setMenuOpen(false);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Copiar</span>
          </button>
        </div>
      )}
    </div>
  );
};
