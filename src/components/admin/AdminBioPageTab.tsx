import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Instagram,
  Link2,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Share2,
  Sliders,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useDirectory } from '../../context/DirectoryContext';
import type {
  BioActionType,
  BioButtonRadius,
  BioButtonSize,
  BioButtonStyle,
  BioIconKey,
  BioLinkButton,
  BioLogoShape,
  BioPageConfig,
  BioPageVisualConfig,
  BioSocialIconStyle,
} from '../../types';
import { BIO_THEME_PRESETS, createDefaultBioPageConfig } from '../../utils/bioPageDefaults';
import { ImageUploadField } from '../common/ImageUploadField';
import { BioPage } from '../pages/BioPage';

interface AdminBioPageTabProps {
  onNotify?: (message: string) => void;
}

const ACTION_TYPE_OPTIONS: Array<{ value: BioActionType; label: string }> = [
  { value: 'home', label: 'Página Principal do App' },
  { value: 'plans', label: 'Página de Planos' },
  { value: 'founder', label: 'Convite Vitalício (Sócio Fundador)' },
  { value: 'invite', label: 'Página do Convite (6 Meses Grátis)' },
  { value: 'whatsapp', label: 'WhatsApp de Atendimento' },
  { value: 'register_store', label: 'Cadastrar Loja Grátis' },
  { value: 'stores', label: 'Lista de Lojas da Cidade' },
  { value: 'custom_url', label: 'Link Externo ou Rota Personalizada' },
];

const ICON_OPTIONS: Array<{ value: BioIconKey; label: string }> = [
  { value: 'home', label: 'Casa (Principal)' },
  { value: 'plans', label: 'Camadas (Planos)' },
  { value: 'crown', label: 'Coroa (Vitalício)' },
  { value: 'ticket', label: 'Ticket (Convite)' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'store', label: 'Loja' },
  { value: 'megaphone', label: 'Megafone (Anúncio)' },
  { value: 'sparkles', label: 'Destaque' },
  { value: 'gift', label: 'Presente' },
  { value: 'star', label: 'Estrela' },
  { value: 'globe', label: 'Globo / Link' },
];

const RADIUS_OPTIONS: Array<{ value: BioButtonRadius; label: string }> = [
  { value: 'none', label: 'Quadrado (0px)' },
  { value: 'sm', label: 'Suave (8px)' },
  { value: 'md', label: 'Médio (14px)' },
  { value: 'lg', label: 'Grande (20px)' },
  { value: 'full', label: 'Cápsula (Total)' },
];

const BUTTON_STYLE_OPTIONS: Array<{ value: BioButtonStyle; label: string }> = [
  { value: 'filled', label: 'Preenchido' },
  { value: 'shadow', label: 'Com Sombra' },
  { value: 'soft', label: 'Suave / Vidro' },
  { value: 'outline', label: 'Contorno' },
];

const BUTTON_SIZE_OPTIONS: Array<{ value: BioButtonSize; label: string }> = [
  { value: 'compact', label: 'Compacto' },
  { value: 'normal', label: 'Padrão' },
  { value: 'large', label: 'Grande' },
];

const LOGO_SHAPE_OPTIONS: Array<{ value: BioLogoShape; label: string }> = [
  { value: 'circle', label: 'Circular' },
  { value: 'rounded', label: 'Arredondado' },
  { value: 'square', label: 'Quadrado' },
];

const SOCIAL_STYLE_OPTIONS: Array<{ value: BioSocialIconStyle; label: string }> = [
  { value: 'circle', label: 'Circulares' },
  { value: 'rounded', label: 'Quadrado Arredondado' },
  { value: 'minimal', label: 'Minimalista (Contorno)' },
];

export const AdminBioPageTab: React.FC<AdminBioPageTabProps> = ({ onNotify }) => {
  const {
    bioPageConfig,
    updateBioPageConfig,
    resetBioPageConfig,
    appGeneralConfig,
    planInvites,
    setCurrentView,
  } = useDirectory();

  const [draft, setDraft] = useState<BioPageConfig>(bioPageConfig);
  const [editorSection, setEditorSection] = useState<'links' | 'profile' | 'appearance'>('links');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    setDraft(bioPageConfig);
    setHasUnsavedChanges(false);
  }, [bioPageConfig]);

  const publicBioUrl = useMemo(() => {
    if (typeof window !== 'undefined' && window.location.origin) {
      return `${window.location.origin}/bio`;
    }
    return 'https://achenacidade.com.br/bio';
  }, []);

  const activeInvites = useMemo(
    () =>
      planInvites.filter((inv) => {
        if (inv.status !== 'active') return false;
        if (inv.expiresAt && new Date(`${inv.expiresAt}T23:59:59`).getTime() < Date.now()) {
          return false;
        }
        return inv.usedCount < inv.maxUses;
      }),
    [planInvites]
  );

  const patchDraft = (updater: (prev: BioPageConfig) => BioPageConfig) => {
    setDraft((prev) => updater(prev));
    setHasUnsavedChanges(true);
  };

  const patchStyle = <K extends keyof BioPageVisualConfig>(
    key: K,
    value: BioPageVisualConfig[K]
  ) => {
    patchDraft((prev) => ({
      ...prev,
      style: {
        ...prev.style,
        themePreset: key === 'themePreset' ? (value as BioPageVisualConfig['themePreset']) : 'custom',
        [key]: value,
      },
    }));
  };

  const handleApplyPreset = (presetId: string) => {
    const found = BIO_THEME_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    patchDraft((prev) => ({
      ...prev,
      style: {
        ...prev.style,
        ...found.style,
        themePreset: found.id,
      },
    }));
  };

  const handleSave = () => {
    updateBioPageConfig(draft);
    setHasUnsavedChanges(false);
    onNotify?.('Página de Bio do Instagram salva e publicada em /bio!');
  };

  const handleReset = () => {
    const defaults = createDefaultBioPageConfig(appGeneralConfig);
    setDraft(defaults);
    resetBioPageConfig();
    setHasUnsavedChanges(false);
    onNotify?.('Página de Bio restaurada para o padrão oficial.');
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(publicBioUrl);
    setCopiedUrl(true);
    onNotify?.('Link da Página de Bio (/bio) copiado para colocar no Instagram!');
    window.setTimeout(() => setCopiedUrl(false), 2400);
  };

  const handleAddButton = () => {
    const newBtn: BioLinkButton = {
      id: `bio-btn-${Date.now().toString(36)}`,
      label: 'Novo Botão Personalizado',
      subtitle: 'Descrição curta opcional do link',
      actionType: 'custom_url',
      customUrl: 'https://',
      icon: 'sparkles',
      featured: false,
      enabled: true,
    };
    patchDraft((prev) => ({
      ...prev,
      links: [...prev.links, newBtn],
    }));
  };

  const handleUpdateButton = (id: string, patch: Partial<BioLinkButton>) => {
    patchDraft((prev) => ({
      ...prev,
      links: prev.links.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const handleMoveButton = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draft.links.length) return;
    patchDraft((prev) => {
      const copy = [...prev.links];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return { ...prev, links: copy };
    });
  };

  const handleDeleteButton = (id: string) => {
    patchDraft((prev) => ({
      ...prev,
      links: prev.links.filter((item) => item.id !== id),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Top Hero Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-900 to-orange-700 text-white shadow-lg flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-200">
            <Instagram className="w-4 h-4" />
            <span>Link da Bio do Instagram · /bio</span>
          </div>
          <h3 className="text-lg sm:text-xl font-black font-display">
            Configurador da Página de Bio Oficial
          </h3>
          <p className="text-xs text-blue-100 max-w-2xl">
            Personalize botões, ordem dos links, redes sociais no topo, cores, estilo e arredondamento. Cole o link abaixo diretamente na bio do Instagram.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyUrl}
            className="px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
          >
            {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedUrl ? 'Link /bio Copiado!' : 'Copiar Link /bio'}</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('bio')}
            className="px-3.5 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Abrir Página Bio</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Padrão</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-extrabold shadow-md flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
          >
            <Save className="w-4 h-4" />
            <span>{hasUnsavedChanges ? 'Salvar Alterações *' : 'Salvar Página Bio'}</span>
          </button>
        </div>
      </div>

      {/* Public Link Display Strip */}
      <div className="px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <Link2 className="w-4 h-4 text-blue-600 shrink-0" />
          <span className="font-bold text-slate-700 dark:text-slate-300 shrink-0">
            URL para colocar no Instagram:
          </span>
          <code className="font-mono text-blue-700 dark:text-blue-300 truncate">{publicBioUrl}</code>
        </div>
        {hasUnsavedChanges && (
          <span className="text-amber-600 dark:text-amber-400 font-bold whitespace-nowrap">
            Alterações pendentes — clique em Salvar Página Bio
          </span>
        )}
      </div>

      {/* Main 2-Column Split: Configurator (7 cols) + Live Interactive Preview (5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-5">
          {/* Sub-section Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setEditorSection('links')}
              className={`flex-1 min-w-[140px] px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                editorSection === 'links'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Link2 className="w-3.5 h-3.5 text-blue-600" />
              <span>Botões & Links ({draft.links.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorSection('profile')}
              className={`flex-1 min-w-[140px] px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                editorSection === 'profile'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Share2 className="w-3.5 h-3.5 text-orange-600" />
              <span>Logo, Perfil & Redes Sociais</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorSection('appearance')}
              className={`flex-1 min-w-[140px] px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                editorSection === 'appearance'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Palette className="w-3.5 h-3.5 text-emerald-600" />
              <span>Cores & Arredondamento</span>
            </button>
          </div>

          {/* PANEL 1: BUTTONS & LINKS */}
          {editorSection === 'links' && (
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Botões de Ação da Página Bio
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Adicione, reordene, destaque ou personalize os botões exibidos no link da bio.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddButton}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar Botão</span>
                </button>
              </div>

              <div className="space-y-3">
                {draft.links.map((btn, idx) => (
                  <div
                    key={btn.id}
                    className={`p-4 rounded-xl border transition space-y-3 ${
                      btn.enabled
                        ? 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50'
                        : 'border-slate-200/70 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/40 opacity-65'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-400 tabular-nums">
                          #{String(idx + 1).padStart(2, '0')}
                        </span>
                        <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={btn.enabled}
                            onChange={(e) => handleUpdateButton(btn.id, { enabled: e.target.checked })}
                            className="w-4 h-4 accent-blue-600 rounded"
                          />
                          <span>Ativo</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-700 dark:text-orange-300 cursor-pointer ml-2">
                          <input
                            type="checkbox"
                            checked={Boolean(btn.featured)}
                            onChange={(e) => handleUpdateButton(btn.id, { featured: e.target.checked })}
                            className="w-4 h-4 accent-orange-600 rounded"
                          />
                          <span>Destaque</span>
                        </label>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveButton(idx, -1)}
                          title="Mover para cima"
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-35 hover:bg-slate-100 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === draft.links.length - 1}
                          onClick={() => handleMoveButton(idx, 1)}
                          title="Mover para baixo"
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-35 hover:bg-slate-100 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteButton(btn.id)}
                          title="Remover botão"
                          className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-white dark:bg-slate-800 text-rose-600 hover:bg-rose-50 cursor-pointer ml-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                          Título do Botão
                        </label>
                        <input
                          type="text"
                          value={btn.label}
                          onChange={(e) => handleUpdateButton(btn.id, { label: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                          Subtítulo (Opcional)
                        </label>
                        <input
                          type="text"
                          value={btn.subtitle || ''}
                          onChange={(e) => handleUpdateButton(btn.id, { subtitle: e.target.value })}
                          placeholder="Linha explicativa curta"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                          Destino / Ação
                        </label>
                        <select
                          value={btn.actionType}
                          onChange={(e) =>
                            handleUpdateButton(btn.id, { actionType: e.target.value as BioActionType })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium cursor-pointer"
                        >
                          {ACTION_TYPE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                          Ícone
                        </label>
                        <select
                          value={btn.icon}
                          onChange={(e) =>
                            handleUpdateButton(btn.id, { icon: e.target.value as BioIconKey })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium cursor-pointer"
                        >
                          {ICON_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {(btn.actionType === 'custom_url' ||
                      btn.actionType === 'invite' ||
                      btn.actionType === 'whatsapp') && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div className={btn.actionType === 'invite' && activeInvites.length > 0 ? '' : 'sm:col-span-2'}>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                            {btn.actionType === 'whatsapp'
                              ? 'Número ou Link WhatsApp (vazio = usa padrão de Geral & SEO)'
                              : btn.actionType === 'invite'
                              ? 'Código do Convite ou URL (vazio = abre página de ativação)'
                              : 'URL de Destino (ex: https://... ou /anunciar-banner)'}
                          </label>
                          <input
                            type="text"
                            value={btn.customUrl || ''}
                            onChange={(e) => handleUpdateButton(btn.id, { customUrl: e.target.value })}
                            placeholder={
                              btn.actionType === 'whatsapp'
                                ? '75999990000 ou https://wa.me/...'
                                : btn.actionType === 'invite'
                                ? 'VIP6M-EXEMPLO ou /?convite=...'
                                : 'https://...'
                            }
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                          />
                        </div>

                        {btn.actionType === 'invite' && activeInvites.length > 0 && (
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                              Ou escolher convite ativo
                            </label>
                            <select
                              value=""
                              onChange={(e) => {
                                if (e.target.value) {
                                  handleUpdateButton(btn.id, { customUrl: e.target.value });
                                }
                              }}
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs cursor-pointer"
                            >
                              <option value="">Selecionar código ativo...</option>
                              {activeInvites.map((inv) => (
                                <option key={inv.id} value={inv.code}>
                                  {inv.code} ({inv.usedCount}/{inv.maxUses})
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Optional per-button color override */}
                    <div className="flex flex-wrap items-center gap-4 pt-1 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px]">
                      <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                        <span>Fundo próprio:</span>
                        <input
                          type="color"
                          value={btn.customBgColor || draft.style.surfaceColor}
                          onChange={(e) => handleUpdateButton(btn.id, { customBgColor: e.target.value })}
                          className="w-6 h-6 rounded border-0 cursor-pointer"
                        />
                      </label>
                      <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                        <span>Texto próprio:</span>
                        <input
                          type="color"
                          value={btn.customTextColor || draft.style.buttonTextColor}
                          onChange={(e) =>
                            handleUpdateButton(btn.id, { customTextColor: e.target.value })
                          }
                          className="w-6 h-6 rounded border-0 cursor-pointer"
                        />
                      </label>
                      {(btn.customBgColor || btn.customTextColor) && (
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateButton(btn.id, {
                              customBgColor: undefined,
                              customTextColor: undefined,
                            })
                          }
                          className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                        >
                          Usar cores globais
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PANEL 2: PROFILE, LOGO & SOCIAL BUTTONS ABOVE */}
          {editorSection === 'profile' && (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2.5">
                  Identidade & Logo do Perfil
                </h4>

                <ImageUploadField
                  label="Logo da Página Bio"
                  helpText="Por padrão utiliza o logo oficial do app (/logo.png). Você pode enviar outro ou informar uma URL."
                  value={draft.logoUrl}
                  onChange={(url) => patchDraft((prev) => ({ ...prev, logoUrl: url }))}
                  aspectRatio="square"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Nome Exibido
                    </label>
                    <input
                      type="text"
                      value={draft.profileName}
                      onChange={(e) =>
                        patchDraft((prev) => ({ ...prev, profileName: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      @Handle / Usuário
                    </label>
                    <input
                      type="text"
                      value={draft.profileHandle}
                      onChange={(e) =>
                        patchDraft((prev) => ({ ...prev, profileHandle: e.target.value }))
                      }
                      placeholder="@achenacidade"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Descrição da Bio
                  </label>
                  <textarea
                    rows={2}
                    value={draft.profileBio}
                    onChange={(e) =>
                      patchDraft((prev) => ({ ...prev, profileBio: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Cidade exibida (vazio = cidade selecionada)
                    </label>
                    <input
                      type="text"
                      value={draft.cityLabelOverride}
                      onChange={(e) =>
                        patchDraft((prev) => ({ ...prev, cityLabelOverride: e.target.value }))
                      }
                      placeholder="Alagoinhas - BA"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Texto do Rodapé
                    </label>
                    <input
                      type="text"
                      value={draft.footerText}
                      onChange={(e) =>
                        patchDraft((prev) => ({ ...prev, footerText: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.showVerifiedBadge}
                      onChange={(e) =>
                        patchDraft((prev) => ({ ...prev, showVerifiedBadge: e.target.checked }))
                      }
                      className="w-4 h-4 accent-blue-600 rounded"
                    />
                    <span>Mostrar selo verificado ao lado do nome</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.showCityLocation}
                      onChange={(e) =>
                        patchDraft((prev) => ({ ...prev, showCityLocation: e.target.checked }))
                      }
                      className="w-4 h-4 accent-blue-600 rounded"
                    />
                    <span>Mostrar cidade no cabeçalho</span>
                  </label>
                </div>
              </div>

              {/* Social Icons Above With Logo */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Botões de Redes Sociais (Acima com o Logo)
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Quando o campo de link fica vazio, utiliza automaticamente os links configurados em Geral & SEO.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.showSocialIconsTop}
                      onChange={(e) =>
                        patchDraft((prev) => ({ ...prev, showSocialIconsTop: e.target.checked }))
                      }
                      className="w-4 h-4 accent-blue-600 rounded"
                    />
                    <span>Exibir no topo</span>
                  </label>
                </div>

                <div className="space-y-2.5">
                  {draft.socialButtons.map((soc) => (
                    <div
                      key={soc.id}
                      className="flex flex-col sm:flex-row sm:items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50"
                    >
                      <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100 min-w-[125px] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={soc.enabled}
                          onChange={(e) =>
                            patchDraft((prev) => ({
                              ...prev,
                              socialButtons: prev.socialButtons.map((item) =>
                                item.id === soc.id ? { ...item, enabled: e.target.checked } : item
                              ),
                            }))
                          }
                          className="w-4 h-4 accent-blue-600 rounded"
                        />
                        <span>{soc.label}</span>
                      </label>

                      <input
                        type="text"
                        value={soc.customUrl || ''}
                        onChange={(e) =>
                          patchDraft((prev) => ({
                            ...prev,
                            socialButtons: prev.socialButtons.map((item) =>
                              item.id === soc.id ? { ...item, customUrl: e.target.value } : item
                            ),
                          }))
                        }
                        placeholder={`Link próprio de ${soc.label} (opcional — vazio herda de Geral & SEO)`}
                        className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PANEL 3: COLORS, RADIUS & VISUAL ELEMENTS */}
          {editorSection === 'appearance' && (
            <div className="space-y-5">
              {/* Theme Presets */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-orange-600" />
                  <span>Paletas Prontas (1 Clique)</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {BIO_THEME_PRESETS.map((preset) => {
                    const active = draft.style.themePreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleApplyPreset(preset.id)}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                          active
                            ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className="w-4 h-4 rounded-full border border-white/40 shrink-0"
                            style={{ backgroundColor: preset.style.backgroundColor }}
                          />
                          <span
                            className="w-4 h-4 rounded-full border border-white/40 shrink-0"
                            style={{ backgroundColor: preset.style.accentColor }}
                          />
                          <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {preset.name}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                          {preset.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Shapes, Radius & Sizes */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                  <Sliders className="w-4 h-4 text-blue-600" />
                  <span>Arredondamento, Formato e Estilo Visual</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Arredondamento dos Botões
                    </label>
                    <select
                      value={draft.style.buttonRadius}
                      onChange={(e) => patchStyle('buttonRadius', e.target.value as BioButtonRadius)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
                    >
                      {RADIUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Estilo dos Botões
                    </label>
                    <select
                      value={draft.style.buttonStyle}
                      onChange={(e) => patchStyle('buttonStyle', e.target.value as BioButtonStyle)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
                    >
                      {BUTTON_STYLE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Altura / Tamanho dos Botões
                    </label>
                    <select
                      value={draft.style.buttonSize}
                      onChange={(e) => patchStyle('buttonSize', e.target.value as BioButtonSize)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
                    >
                      {BUTTON_SIZE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Arredondamento do Logo
                    </label>
                    <select
                      value={draft.style.logoShape}
                      onChange={(e) => patchStyle('logoShape', e.target.value as BioLogoShape)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
                    >
                      {LOGO_SHAPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Formato dos Botões Sociais (Topo)
                    </label>
                    <select
                      value={draft.style.socialIconStyle}
                      onChange={(e) =>
                        patchStyle('socialIconStyle', e.target.value as BioSocialIconStyle)
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
                    >
                      {SOCIAL_STYLE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Tipo de Fundo da Página
                    </label>
                    <select
                      value={draft.style.backgroundType}
                      onChange={(e) =>
                        patchStyle('backgroundType', e.target.value as 'gradient' | 'solid')
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
                    >
                      <option value="gradient">Gradiente (2 cores)</option>
                      <option value="solid">Cor Sólida</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Color Pickers */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2.5">
                  Cores Personalizadas
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(
                    [
                      ['backgroundColor', 'Fundo Principal'],
                      ['backgroundGradientTo', 'Fundo Gradiente (Cor 2)'],
                      ['surfaceColor', 'Cor dos Botões'],
                      ['buttonTextColor', 'Texto dos Botões'],
                      ['accentColor', 'Cor de Destaque / Ícones'],
                      ['accentTextColor', 'Texto do Botão Destaque'],
                      ['textColor', 'Título da Página'],
                      ['mutedTextColor', 'Subtítulo & Rodapé'],
                      ['surfaceBorderColor', 'Borda dos Botões'],
                      ['socialIconBgColor', 'Fundo Ícones Sociais'],
                      ['socialIconTextColor', 'Cor Ícones Sociais'],
                    ] as Array<[keyof BioPageVisualConfig, string]>
                  ).map(([fieldKey, label]) => (
                    <div
                      key={fieldKey}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50"
                    >
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                        {label}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="color"
                          value={String(draft.style[fieldKey])}
                          onChange={(e) => patchStyle(fieldKey, e.target.value)}
                          className="w-7 h-7 rounded cursor-pointer border-0"
                        />
                        <input
                          type="text"
                          value={String(draft.style[fieldKey])}
                          onChange={(e) => patchStyle(fieldKey, e.target.value)}
                          className="w-20 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-mono"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: LIVE INTERACTIVE MOBILE PREVIEW */}
        <div className="xl:col-span-5 xl:sticky xl:top-20 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-blue-600" />
              <span>Pré-visualização em Tempo Real</span>
            </h4>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              /bio
            </span>
          </div>

          <div className="p-2.5 rounded-[36px] bg-slate-900 shadow-2xl border-4 border-slate-800 max-w-[410px] mx-auto">
            <BioPage previewConfig={draft} isPreview />
          </div>
        </div>
      </div>
    </div>
  );
};
