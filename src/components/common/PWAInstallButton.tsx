import React, { useState } from 'react';
import { usePWAInstall } from './usePWAInstall';
import { Download, Share, Smartphone, X } from 'lucide-react';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, isInAppBrowser, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className={`flex items-center gap-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          isInstallable
            ? 'bg-orange-600 hover:bg-orange-700 text-white shadow-sm'
            : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
        } ${compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-xs'}`}
        title={isIOS ? 'Instalar no iPhone ou iPad' : 'Instalar aplicativo achenacidade'}
      >
        {isIOS ? (
          <Smartphone className="w-3.5 h-3.5 text-blue-600 shrink-0" />
        ) : (
          <Download className={`w-3.5 h-3.5 shrink-0 ${isInstallable ? 'text-white' : 'text-blue-600'}`} />
        )}
        <span>{isInstallable ? 'Instalar App' : isIOS ? 'Instalar iOS' : 'Instalar App'}</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pwa-192x192.png"
                  alt="achenacidade"
                  className="w-8 h-8 rounded-lg object-contain bg-white border border-slate-200 shrink-0"
                />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {isIOS ? 'Instalar no iPhone / iPad' : 'Instalar App achenacidade'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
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
                    </span>
                    .
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[11px] font-bold text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                    2
                  </span>
                  <p>
                    Role a lista para baixo e toque em <strong>Adicionar à Tela de Início</strong>.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[11px] font-bold text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                    3
                  </span>
                  <p>
                    Confirme tocando em <strong>Adicionar</strong> no canto superior direito.
                  </p>
                </div>
              </div>
            ) : isInAppBrowser ? (
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Você está acessando por um navegador interno (como Instagram, WhatsApp ou prévia). Toque no menu{' '}
                <strong>⋮</strong> ou <strong>Compartilhar</strong> e escolha{' '}
                <strong>&quot;Abrir no Chrome&quot;</strong> (Android) ou <strong>&quot;Abrir no Safari&quot;</strong> (iPhone) para instalar o aplicativo.
              </p>
            ) : (
              <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <p>
                  No menu do seu navegador (<strong>⋮</strong> no canto superior direito no Android/Chrome ou ícone de instalação na barra de endereços), toque em{' '}
                  <strong>&quot;Instalar aplicativo&quot;</strong> ou{' '}
                  <strong>&quot;Adicionar à tela inicial&quot;</strong>.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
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
