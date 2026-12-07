import React, { useEffect, useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from './usePWAInstall';

const DISMISS_STORAGE_KEY = 'achenacidade_pwa_install_dismissed_at';
const DISMISS_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

interface PWAInstallBannerProps {
  hasBottomNav?: boolean;
  hidden?: boolean;
}

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({
  hasBottomNav = false,
  hidden = false,
}) => {
  const { isInstallable, isInstalled, isIOS, isMobile, isInAppBrowser, install } =
    usePWAInstall();
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(DISMISS_STORAGE_KEY);
      if (!raw) return false;
      const ts = Number(raw);
      return Number.isFinite(ts) && Date.now() - ts < DISMISS_COOLDOWN_MS;
    } catch {
      return false;
    }
  });
  const [readyForAutoShow, setReadyForAutoShow] = useState(false);
  const [showInstructionsModal, setShowInstructionsModal] = useState(false);

  useEffect(() => {
    if (isInstallable) {
      const t = window.setTimeout(() => setReadyForAutoShow(true), 350);
      return () => window.clearTimeout(t);
    }
    if (isIOS || isMobile) {
      const delay = isIOS ? 1200 : 2000;
      const t = window.setTimeout(() => setReadyForAutoShow(true), delay);
      return () => window.clearTimeout(t);
    }
    setReadyForAutoShow(false);
  }, [isInstallable, isIOS, isMobile]);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage failures
    }
  };

  const handleInstallAction = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        setDismissed(true);
      }
      return;
    }
    setShowInstructionsModal(true);
  };

  if (hidden || isInstalled || dismissed) {
    return null;
  }

  // Show automatically when browser fires beforeinstallprompt OR on mobile devices (iOS/Android)
  const shouldDisplayBanner = readyForAutoShow && (isInstallable || isMobile);
  if (!shouldDisplayBanner && !showInstructionsModal) {
    return null;
  }

  const bottomOffsetClass = hasBottomNav
    ? 'bottom-[4.5rem] md:bottom-5'
    : 'bottom-4 sm:bottom-5';

  return (
    <>
      {shouldDisplayBanner && (
        <div
          role="dialog"
          aria-label="Instalar aplicativo achenacidade"
          className={`fixed ${bottomOffsetClass} left-3 right-3 sm:left-auto sm:right-5 sm:w-96 z-45 animate-fade-in`}
        >
          <div className="rounded-2xl bg-slate-900/95 dark:bg-slate-900 text-white border border-slate-700/80 shadow-2xl backdrop-blur-md p-3.5 flex items-center gap-3">
            <img
              src="/pwa-192x192.png"
              alt="achenacidade"
              className="w-11 h-11 rounded-xl bg-white p-0.5 object-contain shrink-0 border border-white/20"
            />

            <div className="min-w-0 flex-1">
              <div className="text-xs font-extrabold text-white truncate font-display">
                Instalar app achenacidade
              </div>
              <p className="text-[11px] text-slate-300 leading-snug line-clamp-2 mt-0.5">
                {isInstallable
                  ? 'Adicione na tela inicial para abrir rápido com 1 toque.'
                  : isIOS
                  ? 'Adicione o guia comercial na Tela de Início do iPhone.'
                  : isInAppBrowser
                  ? 'Abra no Chrome/Safari para instalar na tela inicial.'
                  : 'Tenha o guia de lojas e ofertas na tela inicial do celular.'}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => void handleInstallAction()}
                className="px-3 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-extrabold shadow-sm transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
              >
                {isIOS ? (
                  <Smartphone className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Download className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{isInstallable ? 'Instalar' : isIOS ? 'Instalar' : 'Como instalar'}</span>
              </button>

              <button
                type="button"
                onClick={handleDismiss}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                aria-label="Fechar aviso de instalação"
                title="Agora não"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {showInstructionsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
          onClick={() => setShowInstructionsModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pwa-192x192.png"
                  alt="achenacidade"
                  className="w-8 h-8 rounded-lg object-contain bg-white border border-slate-200 shrink-0"
                />
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white font-display">
                  {isIOS ? 'Instalar no iPhone / iPad' : 'Instalar no Celular'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowInstructionsModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[11px] font-bold text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                    1
                  </span>
                  <p>
                    No <strong>Safari</strong>, toque no botão{' '}
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-900 dark:text-white">
                      Compartilhar <Share className="w-3.5 h-3.5 text-blue-600" />
                    </span>{' '}
                    na barra inferior.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[11px] font-bold text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                    2
                  </span>
                  <p>
                    Role para baixo e toque em <strong>Adicionar à Tela de Início</strong>.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[11px] font-bold text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                    3
                  </span>
                  <p>
                    Toque em <strong>Adicionar</strong> no canto superior direito.
                  </p>
                </div>
              </div>
            ) : isInAppBrowser ? (
              <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <p>
                  Você abriu o link dentro de outro aplicativo (Instagram, WhatsApp ou prévia), onde a instalação automática fica bloqueada.
                </p>
                <p>
                  Toque no menu <strong>⋮</strong> (ou <strong>Compartilhar</strong>) e selecione{' '}
                  <strong>&quot;Abrir no Chrome&quot;</strong> ou{' '}
                  <strong>&quot;Abrir no Safari&quot;</strong> para aparecer o aviso automático de instalação.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[11px] font-bold text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                    1
                  </span>
                  <p>
                    No <strong>Chrome</strong> do celular, toque no botão de menu <strong>⋮</strong> no canto superior direito.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[11px] font-bold text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                    2
                  </span>
                  <p>
                    Toque em <strong>Instalar aplicativo</strong> ou{' '}
                    <strong>Adicionar à tela inicial</strong>.
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowInstructionsModal(false)}
              className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 py-2.5 text-xs font-bold text-white transition cursor-pointer"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
};
