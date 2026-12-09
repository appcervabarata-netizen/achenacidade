import React, { useEffect, useRef, useState } from 'react';
import { useDirectory } from '../../context/DirectoryContext';
import { ImageUploadField } from '../common/ImageUploadField';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  ArrowLeft,
  ShieldCheck,
  Building2,
  MapPin,
  Tag,
  CreditCard,
  Palette,
  Server,
  Plus,
  Trash2,
  Edit2,
  Download,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  LogOut,
  ExternalLink,
  Megaphone,
  Eye,
  EyeOff,
  Search,
  DollarSign,
  Key,
  QrCode,
  Lock,
  Globe,
  RefreshCw,
  AlertTriangle,
  Printer,
  Instagram,
  Rocket,
  LayoutGrid,
  ChevronDown,
  ChevronUp,
  Mail,
  Database,
  Clock,
  Gift,
  Award,
  Link2,
  Ban,
  Compass,
  ClipboardList,
  Code2,
  Send,
  MoreVertical,
  Share2,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';
import { AdSenseConfig, AdminTheme, Business, Plan, PlanBillingType, PlanCycleDiscounts, PlanVipTier } from '../../types';
import { AdminBusinessEditModal } from './AdminBusinessEditModal';
import { AdminBusinessInviteModal } from './AdminBusinessInviteModal';
import { SocialCreativesStudio } from './SocialCreativesStudio';
import { AdminSiteModeTab } from './AdminSiteModeTab';
import { AdminEmailTab } from './AdminEmailTab';
import { AdminDatabaseTab } from './AdminDatabaseTab';
import { AdminGeneralSettingsTab } from './AdminGeneralSettingsTab';
import { AdminGoogleMapsTab } from './AdminGoogleMapsTab';
import { AdminGoogleMapsDraftsTab } from './AdminGoogleMapsDraftsTab';
import { AdminBioPageTab } from './AdminBioPageTab';
import {
  AdminColumnOption,
  AdminTableColumnPicker,
  useAdminTableColumns,
} from './AdminTableColumnPicker';
import { generateHostGatorPackage, downloadFile } from '../../utils/hostgatorGenerator';
import { getBusinessLogoUrl } from '../../utils/businessMedia';
import { extractAdSensePublisherId, extractAdSenseSlotId } from '../../utils/seoHelper';
import { BusinessShareControls, shareBusinessDirectly } from '../common/BusinessShareControls';
import { buildBusinessShareData } from '../../utils/businessShare';
import {
  backfillGoogleMapsPhotosViaApi,
  changeAdminPasswordViaApi,
  fetchAdminMercadoPagoConfigViaApi,
  fetchGoogleMapsDraftsViaApi,
  testMercadoPagoViaApi,
} from '../../utils/apiSync';
import {
  BILLING_CYCLE_LIST,
  BILLING_CYCLE_META,
  calculatePlanPricing,
  clampDiscountPercent,
  formatBRL,
  getPlanBillingType,
  isFounderPlan,
  isInviteTrialPlan,
  isLifetimePlan,
  isPaidPlan,
} from '../../utils/planPricing';

const ADMIN_BUSINESS_COLUMNS: AdminColumnOption[] = [
  { key: 'city', label: 'Cidade' },
  { key: 'share', label: 'Compartilhar' },
  { key: 'plan', label: 'Plano Atual' },
  { key: 'quota', label: 'Cota (Prod+Serv)' },
  { key: 'verified', label: 'Verificada' },
];

const ADMIN_CITY_COLUMNS: AdminColumnOption[] = [
  { key: 'slug', label: 'Slug' },
  { key: 'businesses_count', label: 'Empresas' },
  { key: 'status', label: 'Status' },
];

const ADMIN_INVITE_COLUMNS: AdminColumnOption[] = [
  { key: 'recipient', label: 'Destinatário / Loja' },
  { key: 'uses', label: 'Usos' },
  { key: 'status', label: 'Status' },
];

const ADMIN_TRANSACTION_COLUMNS: AdminColumnOption[] = [
  { key: 'plan', label: 'Plano' },
  { key: 'method', label: 'Método' },
  { key: 'amount', label: 'Valor' },
  { key: 'status', label: 'Status' },
];

export const AdminScreen: React.FC = () => {
  const {
    setCurrentView,
    logout,
    cities,
    addCity,
    updateCity,
    deleteCity,
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    plans,
    addPlan,
    updatePlan,
    deletePlan,
    movePlanOrder,
    businesses,
    openModal,
    updateBusiness,
    deleteBusiness,
    applyBusinessUpdatesBatch,
    products,
    services,
    storeProductCategories,
    getBusinessQuotaUsage,
    banners,
    addBanner,
    updateBanner,
    deleteBanner,
    toggleBannerStatus,
    bannerPlans,
    addBannerPlan,
    updateBannerPlan,
    deleteBannerPlan,
    adSenseConfig,
    updateAdSenseConfig,
    resetAdSenseConfig,
    adminTheme,
    setAdminTheme,
    resetToDemoData,
    mercadoPagoConfig,
    updateMercadoPagoConfig,
    paymentTransactions,
    emailLogs,
    planDiscountConfig,
    updatePlanDiscountConfig,
    resetPlanDiscountConfig,
    dbSyncStatus,
    dbLastError,
    authSession,
    sessionConfig,
    updateSessionConfig,
    renewSession,
    planInvites,
    loadPlanInvites,
    createPlanInvite,
    revokePlanInvite,
    deletePlanInvite,
  } = useDirectory();

  // Active admin tab
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'cities' | 'categories' | 'plans' | 'businesses' | 'google_maps' | 'google_maps_drafts' | 'banners' | 'payments' | 'emails' | 'creatives' | 'bio_page' | 'sitemode' | 'theme' | 'general_seo' | 'security' | 'database' | 'hostgator'
  >('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(true);
  const [pendingMapsDraftsCount, setPendingMapsDraftsCount] = useState<number>(0);

  useEffect(() => {
    if (!authSession.token) return;
    let active = true;
    void fetchGoogleMapsDraftsViaApi(authSession.token, {
      status: 'pending',
      page: 1,
      pageSize: 5,
    }).then((res) => {
      if (active && res.success && res.counts) {
        setPendingMapsDraftsCount(res.counts.pending);
      }
    });
    return () => {
      active = false;
    };
  }, [authSession.token]);

  // Session & Admin Password Security State
  const [sessionDurationForm, setSessionDurationForm] = useState({
    adminMinutes: sessionConfig.adminSessionDurationMinutes,
    businessMinutes: sessionConfig.businessSessionDurationMinutes,
  });
  const [adminPwdForm, setAdminPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showAdminPwds, setShowAdminPwds] = useState(false);
  const [isSavingAdminPwd, setIsSavingAdminPwd] = useState(false);
  const [adminPwdFeedback, setAdminPwdFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setSessionDurationForm({
      adminMinutes: sessionConfig.adminSessionDurationMinutes,
      businessMinutes: sessionConfig.businessSessionDurationMinutes,
    });
  }, [sessionConfig]);

  // Business management & edit state
  const [editingBusiness, setEditingBusiness] = useState<Business | null>(null);
  const [editingBusinessTab, setEditingBusinessTab] = useState<'geral' | 'contato'>('geral');
  const [invitingBusiness, setInvitingBusiness] = useState<Business | null>(null);
  const [mobileBizMenu, setMobileBizMenu] = useState<{
    business: Business;
    top: number;
    bottom: number;
    right: number;
    openUpward: boolean;
  } | null>(null);
  const [businessSearchQuery, setBusinessSearchQuery] = useState('');
  const [businessCityFilter, setBusinessCityFilter] = useState('all');
  const [businessStatusFilter, setBusinessStatusFilter] = useState<'all' | 'active' | 'inactive' | 'no_photo'>('all');
  const businessCols = useAdminTableColumns('admin_businesses', ADMIN_BUSINESS_COLUMNS);
  const cityCols = useAdminTableColumns('admin_cities', ADMIN_CITY_COLUMNS);
  const inviteCols = useAdminTableColumns('admin_invites', ADMIN_INVITE_COLUMNS);
  const txCols = useAdminTableColumns('admin_transactions', ADMIN_TRANSACTION_COLUMNS);
  const [adminToast, setAdminToast] = useState<string | null>(null);
  const [isBackfillingBizPhotos, setIsBackfillingBizPhotos] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const showAdminToast = (message: string) => {
    setAdminToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setAdminToast(null), 3500);
  };

  const handleBackfillBusinessPhotos = async () => {
    if (!authSession.token || isBackfillingBizPhotos) return;
    setIsBackfillingBizPhotos(true);
    const res = await backfillGoogleMapsPhotosViaApi(authSession.token, {
      includeDrafts: true,
      maxItems: 25,
    });
    setIsBackfillingBizPhotos(false);
    if (!res.success) {
      showAdminToast(res.error || 'Erro ao buscar imagens do Google Place.');
      return;
    }
    if (res.updatedBusinesses && res.updatedBusinesses.length > 0) {
      applyBusinessUpdatesBatch(res.updatedBusinesses);
    }
    showAdminToast(res.summary || 'Verificação de imagens do Google Place concluída.');
  };

  // In-UI ConfirmModal state (replaces window.confirm blocked in iframes)
  const [pendingConfirm, setPendingConfirm] = useState<{
    title: string;
    message: string;
    confirmLabel?: string;
    variant?: 'danger' | 'primary';
    onConfirm: () => void;
  } | null>(null);

  // Edit IDs & scroll refs
  const [editingCityId, setEditingCityId] = useState<string | null>(null);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const cityFormRef = useRef<HTMLFormElement>(null);
  const catFormRef = useRef<HTMLFormElement>(null);
  const planFormRef = useRef<HTMLFormElement>(null);
  const bannerFormRef = useRef<HTMLDivElement>(null);

  // Mercado Pago Admin Form State
  const [mpForm, setMpForm] = useState({
    enabled: mercadoPagoConfig.enabled,
    environment: mercadoPagoConfig.environment,
    publicKey: mercadoPagoConfig.publicKey,
    accessToken: mercadoPagoConfig.accessToken,
    pixKey: mercadoPagoConfig.pixKey || '',
    statementDescriptor: mercadoPagoConfig.statementDescriptor || 'ACHENACIDADE',
    autoApproveInSandbox: mercadoPagoConfig.autoApproveInSandbox ?? true,
  });
  const [mpServerMeta, setMpServerMeta] = useState<{
    hasAccessToken: boolean;
    accessTokenMasked: string;
    hasEnvToken: boolean;
  }>({
    hasAccessToken: Boolean(mercadoPagoConfig.hasAccessToken || mercadoPagoConfig.accessToken),
    accessTokenMasked: mercadoPagoConfig.accessTokenMasked || '',
    hasEnvToken: false,
  });
  const [showAccessToken, setShowAccessToken] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [connectionTestResult, setConnectionTestResult] = useState<{
    status: 'success' | 'error' | 'idle';
    message: string;
  }>({ status: 'idle', message: '' });

  useEffect(() => {
    setMpForm((prev) => ({
      ...prev,
      enabled: mercadoPagoConfig.enabled,
      environment: mercadoPagoConfig.environment,
      publicKey: mercadoPagoConfig.publicKey,
      pixKey: mercadoPagoConfig.pixKey || '',
      statementDescriptor: mercadoPagoConfig.statementDescriptor || 'ACHENACIDADE',
      autoApproveInSandbox: mercadoPagoConfig.autoApproveInSandbox ?? true,
    }));
    if (mercadoPagoConfig.hasAccessToken || mercadoPagoConfig.accessTokenMasked) {
      setMpServerMeta((prev) => ({
        ...prev,
        hasAccessToken: Boolean(mercadoPagoConfig.hasAccessToken || prev.hasAccessToken),
        accessTokenMasked: mercadoPagoConfig.accessTokenMasked || prev.accessTokenMasked,
      }));
    }
  }, [
    mercadoPagoConfig.enabled,
    mercadoPagoConfig.environment,
    mercadoPagoConfig.publicKey,
    mercadoPagoConfig.pixKey,
    mercadoPagoConfig.statementDescriptor,
    mercadoPagoConfig.autoApproveInSandbox,
    mercadoPagoConfig.hasAccessToken,
    mercadoPagoConfig.accessTokenMasked,
  ]);

  useEffect(() => {
    if (activeTab !== 'payments' || !authSession.token) return;
    void fetchAdminMercadoPagoConfigViaApi(authSession.token).then((res) => {
      if (!res.success || !res.config) return;
      setMpForm((prev) => ({
        ...prev,
        enabled: res.config!.enabled,
        environment: res.config!.environment,
        publicKey: res.config!.publicKey || prev.publicKey,
        pixKey: res.config!.pixKey || prev.pixKey,
        statementDescriptor: res.config!.statementDescriptor || prev.statementDescriptor,
        autoApproveInSandbox: res.config!.autoApproveInSandbox ?? true,
      }));
      setMpServerMeta({
        hasAccessToken: res.config.hasAccessToken,
        accessTokenMasked: res.config.accessTokenMasked,
        hasEnvToken: Boolean(res.config.hasEnvToken),
      });
    });
  }, [activeTab, authSession.token]);

  // Banner form state
  const [bannerForm, setBannerForm] = useState({
    title: '',
    tagline: '',
    position: 'top' as 'top' | 'bottom' | 'rotating_header',
    imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&h=300&fit=crop&q=80',
    linkUrl: '#produtos',
    advertiserName: '',
    cityId: 'all',
    isActive: true,
    badgeText: 'Patrocinador Oficial',
  });

  const resetBannerForm = () => {
    setEditingBannerId(null);
    setBannerForm({
      title: '',
      tagline: '',
      position: 'top',
      imageUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200&h=300&fit=crop&q=80',
      linkUrl: '#lojas',
      advertiserName: '',
      cityId: 'all',
      isActive: true,
      badgeText: 'Destaque Patrocinado',
    });
  };

  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerForm.title || !bannerForm.advertiserName || !bannerForm.imageUrl) return;

    const payload = {
      title: bannerForm.title.trim(),
      tagline: bannerForm.tagline.trim(),
      position: bannerForm.position,
      imageUrl: bannerForm.imageUrl,
      linkUrl: bannerForm.linkUrl.trim(),
      advertiserName: bannerForm.advertiserName.trim(),
      cityId: bannerForm.cityId,
      priceMonthly: 0,
      isActive: bannerForm.isActive,
      badgeText: bannerForm.badgeText.trim() || 'Publicidade',
    };

    if (editingBannerId) {
      updateBanner(editingBannerId, payload);
      showAdminToast(`Banner "${payload.title}" atualizado com sucesso!`);
    } else {
      addBanner(payload);
      showAdminToast(`Banner "${payload.title}" publicado com sucesso!`);
    }

    resetBannerForm();
  };

  const [bannerPlanForm, setBannerPlanForm] = useState({
    name: '',
    durationDays: 30,
    price: 150,
    viewsLimit: 15000,
    description: '',
    highlighted: false,
  });
  const [editingBannerPlanId, setEditingBannerPlanId] = useState<string | null>(null);

  const handleSaveBannerPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerPlanForm.name.trim()) return;
    if (editingBannerPlanId) {
      updateBannerPlan(editingBannerPlanId, bannerPlanForm);
      setEditingBannerPlanId(null);
      showAdminToast(`Plano de banner "${bannerPlanForm.name}" atualizado com sucesso!`);
    } else {
      addBannerPlan(bannerPlanForm);
      showAdminToast(`Plano de banner "${bannerPlanForm.name}" criado com sucesso!`);
    }
    setBannerPlanForm({
      name: '',
      durationDays: 30,
      price: 150,
      viewsLimit: 15000,
      description: '',
      highlighted: false,
    });
  };

  // Google AdSense form state inside Banners tab (disabled by default)
  const [adSenseForm, setAdSenseForm] = useState<AdSenseConfig>(adSenseConfig);
  const [adSenseUnsaved, setAdSenseUnsaved] = useState(false);

  useEffect(() => {
    setAdSenseForm(adSenseConfig);
    setAdSenseUnsaved(false);
  }, [adSenseConfig]);

  const handleSaveAdSense = (e: React.FormEvent) => {
    e.preventDefault();
    const extractedPub =
      extractAdSensePublisherId(adSenseForm.publisherId) ||
      extractAdSensePublisherId(adSenseForm.scriptCode);
    const nextConfig: AdSenseConfig = {
      ...adSenseForm,
      publisherId: extractedPub || adSenseForm.publisherId.trim(),
      topSlotId: extractAdSenseSlotId(adSenseForm.topSlotId) || adSenseForm.topSlotId.trim(),
      bottomSlotId: extractAdSenseSlotId(adSenseForm.bottomSlotId) || adSenseForm.bottomSlotId.trim(),
      rotatingHeaderSlotId:
        extractAdSenseSlotId(adSenseForm.rotatingHeaderSlotId) ||
        adSenseForm.rotatingHeaderSlotId.trim(),
    };
    updateAdSenseConfig(nextConfig);
    setAdSenseForm(nextConfig);
    setAdSenseUnsaved(false);
    showAdminToast(
      nextConfig.enabled
        ? 'Google AdSense salvo e ativado nos espaços disponíveis!'
        : 'Configurações do Google AdSense salvas (mantido desativado por enquanto).'
    );
  };

  // City form
  const [cityForm, setCityForm] = useState({
    name: '',
    state: 'BA',
    description: '',
    isActive: true,
    isDefault: false,
  });

  // Category form
  const [catForm, setCatForm] = useState({
    name: '',
    iconName: 'Store',
    description: '',
    color: '#2563EB',
  });

  // Global multi-year discount form
  const [globalDiscountForm, setGlobalDiscountForm] = useState<PlanCycleDiscounts>({
    annual: planDiscountConfig.annual,
    biennial: planDiscountConfig.biennial,
    triennial: planDiscountConfig.triennial,
  });

  useEffect(() => {
    setGlobalDiscountForm({
      annual: planDiscountConfig.annual,
      biennial: planDiscountConfig.biennial,
      triennial: planDiscountConfig.triennial,
    });
  }, [planDiscountConfig]);

  // Plan form
  const [planForm, setPlanForm] = useState({
    name: '',
    priceMonthly: 0,
    priceOnce: 0,
    billingType: 'recurring' as PlanBillingType,
    trialMonths: 6,
    isInviteOnly: false,
    vipTier: 'none' as PlanVipTier,
    productLimit: 5,
    businessLimit: 1,
    badge: 'Popular',
    featuresText: 'Cadastro da empresa\nDivulgação de produtos\nContato WhatsApp',
    highlighted: false,
    showOnHome: true,
    color: '#1D4ED8',
    useCustomDiscounts: false,
    cycleDiscounts: {
      annual: planDiscountConfig.annual,
      biennial: planDiscountConfig.biennial,
      triennial: planDiscountConfig.triennial,
    } as PlanCycleDiscounts,
  });

  // Invite generator state (Admin exclusive)
  const [inviteForm, setInviteForm] = useState({
    recipientHint: '',
    code: '',
    maxUses: 1,
    expiresAt: '',
  });
  const [isCreatingInvite, setIsCreatingInvite] = useState(false);

  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [hgTab, setHgTab] = useState<'sql' | 'config' | 'api' | 'export_sql' | 'htaccess' | 'instructions'>('instructions');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Package for HostGator
  const hgPackage = generateHostGatorPackage(
    cities,
    categories,
    plans,
    businesses,
    products,
    banners,
    services,
    storeProductCategories
  );

  // Metrics
  const totalCities = cities.length;
  const activeCitiesCount = cities.filter((c) => c.isActive).length;
  const totalBusinesses = businesses.length;
  const totalProducts = products.length;
  const totalServices = services.length;
  const totalCatalogItems = totalProducts + totalServices;

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSaveMercadoPagoConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedToken = mpForm.accessToken.trim();
    updateMercadoPagoConfig({
      enabled: mpForm.enabled,
      environment: mpForm.environment,
      publicKey: mpForm.publicKey.trim(),
      accessToken: trimmedToken,
      pixKey: mpForm.pixKey.trim(),
      statementDescriptor: mpForm.statementDescriptor.trim() || 'ACHENACIDADE',
      autoApproveInSandbox: mpForm.autoApproveInSandbox,
    });
    if (trimmedToken && !trimmedToken.includes('••••')) {
      setMpServerMeta((prev) => ({
        ...prev,
        hasAccessToken: true,
        accessTokenMasked: `${trimmedToken.slice(0, 8)}••••••••${trimmedToken.slice(-4)}`,
      }));
      setMpForm((prev) => ({ ...prev, accessToken: '' }));
    }
    setAdminToast('Configurações do Mercado Pago salvas com sucesso!');
    setTimeout(() => setAdminToast(null), 3500);
  };

  const handleTestMercadoPagoConnection = async () => {
    setIsTestingConnection(true);
    setConnectionTestResult({ status: 'idle', message: '' });

    if (!mpForm.publicKey.trim()) {
      setConnectionTestResult({
        status: 'error',
        message: 'Preencha a Public Key para realizar o teste de conexão.',
      });
      setIsTestingConnection(false);
      return;
    }

    const rawToken = mpForm.accessToken.trim();
    if (!rawToken && !mpServerMeta.hasAccessToken) {
      setConnectionTestResult({
        status: 'error',
        message: 'Informe o Access Token (APP_USR-... ou TEST-...) antes de testar a conexão.',
      });
      setIsTestingConnection(false);
      return;
    }

    const res = await testMercadoPagoViaApi(authSession.token || '', {
      accessToken: rawToken || undefined,
      publicKey: mpForm.publicKey.trim(),
      environment: mpForm.environment,
    });

    if (!res.success) {
      setConnectionTestResult({
        status: 'error',
        message: res.error || 'Falha ao validar credenciais no Mercado Pago.',
      });
      setIsTestingConnection(false);
      return;
    }

    const pixNotice =
      res.pixAvailable === false
        ? ' Atenção: o método PIX não apareceu ativo nesta conta — cadastre uma Chave PIX no app do Mercado Pago!'
        : ' Método PIX habilitado e pronto para emissão de QR Codes.';

    setConnectionTestResult({
      status: 'success',
      message: `${res.message || 'Credenciais validadas com sucesso!'}${
        res.account?.email ? ` (${res.account.email})` : ''
      }${pixNotice}`,
    });
    setIsTestingConnection(false);
  };

  const toSlug = (text: string) =>
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  const handleAddCitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityForm.name.trim()) return;
    if (editingCityId) {
      updateCity(editingCityId, {
        ...cityForm,
        name: cityForm.name.trim(),
        description: cityForm.description.trim(),
        slug: `${toSlug(cityForm.name)}-${cityForm.state.toLowerCase()}`,
      });
      showAdminToast(`Cidade "${cityForm.name.trim()} - ${cityForm.state}" atualizada!`);
      setEditingCityId(null);
    } else {
      addCity({
        ...cityForm,
        name: cityForm.name.trim(),
        description: cityForm.description.trim(),
      });
      showAdminToast(`Cidade "${cityForm.name.trim()} - ${cityForm.state}" cadastrada!`);
    }
    setCityForm({ name: '', state: 'BA', description: '', isActive: true, isDefault: false });
  };

  const handleAddCatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    if (editingCategoryId) {
      updateCategory(editingCategoryId, {
        ...catForm,
        name: catForm.name.trim(),
        description: catForm.description.trim(),
        slug: toSlug(catForm.name),
      });
      showAdminToast(`Categoria "${catForm.name.trim()}" atualizada!`);
      setEditingCategoryId(null);
    } else {
      addCategory({
        ...catForm,
        name: catForm.name.trim(),
        description: catForm.description.trim(),
      });
      showAdminToast(`Categoria "${catForm.name.trim()}" cadastrada!`);
    }
    setCatForm({ name: '', iconName: 'Store', description: '', color: '#2563EB' });
  };

  const handleSaveGlobalDiscounts = (e: React.FormEvent) => {
    e.preventDefault();
    updatePlanDiscountConfig({
      annual: clampDiscountPercent(globalDiscountForm.annual),
      biennial: clampDiscountPercent(globalDiscountForm.biennial),
      triennial: clampDiscountPercent(globalDiscountForm.triennial),
    });
    setAdminToast('Descontos globais dos ciclos Anual, Bienal e Trienal atualizados!');
    setTimeout(() => setAdminToast(null), 3500);
  };

  const handleResetGlobalDiscounts = () => {
    resetPlanDiscountConfig();
    setGlobalDiscountForm({ annual: 15, biennial: 25, triennial: 35 });
    setAdminToast('Descontos padrão (15% Anual, 25% Bienal, 35% Trienal) restaurados.');
    setTimeout(() => setAdminToast(null), 3500);
  };

  useEffect(() => {
    if (activeTab === 'plans') {
      void loadPlanInvites();
    }
  }, [activeTab]);

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreatingInvite(true);
    try {
      const res = await createPlanInvite({
        code: inviteForm.code.trim() || undefined,
        planId: 'plan-invite-premium-6m',
        maxUses: Math.max(1, Number(inviteForm.maxUses) || 1),
        recipientHint: inviteForm.recipientHint.trim() || undefined,
        expiresAt: inviteForm.expiresAt.trim() || undefined,
      });
      if (!res.success || !res.invite) {
        showAdminToast(res.error || 'Não foi possível criar o código de convite.');
        return;
      }
      setInviteForm({ recipientHint: '', code: '', maxUses: 1, expiresAt: '' });
      showAdminToast(`Convite VIP "${res.invite.code}" criado com sucesso!`);
    } finally {
      setIsCreatingInvite(false);
    }
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planForm.name) return;

    const features = planForm.featuresText
      .split('\n')
      .map((f) => f.trim())
      .filter(Boolean);

    const normalizedCycleDiscounts: PlanCycleDiscounts = {
      annual: clampDiscountPercent(planForm.cycleDiscounts.annual),
      biennial: clampDiscountPercent(planForm.cycleDiscounts.biennial),
      triennial: clampDiscountPercent(planForm.cycleDiscounts.triennial),
    };

    const payload = {
      name: planForm.name,
      priceMonthly: planForm.billingType === 'recurring' ? Number(planForm.priceMonthly) : 0,
      priceOnce: planForm.billingType === 'lifetime' ? Number(planForm.priceOnce) : 0,
      billingType: planForm.billingType,
      trialMonths: planForm.billingType === 'invite_trial' ? Math.max(1, Number(planForm.trialMonths) || 6) : 0,
      isInviteOnly: planForm.billingType === 'invite_trial' ? true : planForm.isInviteOnly,
      vipTier: planForm.vipTier,
      productLimit: Number(planForm.productLimit),
      businessLimit: Number(planForm.businessLimit || 1),
      badge: planForm.badge,
      features,
      highlighted: planForm.highlighted,
      showOnHome:
        planForm.billingType === 'invite_trial' || planForm.isInviteOnly
          ? false
          : planForm.showOnHome,
      color: planForm.color,
      useCustomDiscounts: planForm.billingType === 'recurring' ? planForm.useCustomDiscounts : false,
      cycleDiscounts:
        planForm.billingType === 'recurring' && planForm.useCustomDiscounts
          ? normalizedCycleDiscounts
          : undefined,
    };

    if (editingPlanId) {
      updatePlan(editingPlanId, payload);
      setEditingPlanId(null);
      setAdminToast(`Plano "${planForm.name}" atualizado com sucesso!`);
    } else {
      addPlan(payload);
      setAdminToast(`Plano "${planForm.name}" criado com sucesso!`);
    }
    setTimeout(() => setAdminToast(null), 3000);

    setPlanForm({
      name: '',
      priceMonthly: 0,
      priceOnce: 0,
      billingType: 'recurring',
      trialMonths: 6,
      isInviteOnly: false,
      vipTier: 'none',
      productLimit: 5,
      businessLimit: 1,
      badge: 'Popular',
      featuresText: 'Cadastro da empresa\nDivulgação de produtos\nContato WhatsApp',
      highlighted: false,
      showOnHome: true,
      color: '#1D4ED8',
      useCustomDiscounts: false,
      cycleDiscounts: {
        annual: planDiscountConfig.annual,
        biennial: planDiscountConfig.biennial,
        triennial: planDiscountConfig.triennial,
      },
    });
  };

  const themesList: AdminTheme[] = [
    {
      themeName: 'Azul Cobalto & Laranja Vibrante (Padrão)',
      primaryColor: '#1D4ED8',
      primaryHover: '#1E40AF',
      accentColor: '#EA580C',
      accentHover: '#C2410C',
    },
    {
      themeName: 'Verde Esmeralda & Grafite',
      primaryColor: '#059669',
      primaryHover: '#047857',
      accentColor: '#0F172A',
      accentHover: '#334155',
    },
    {
      themeName: 'Roxo Noturno & Dourado',
      primaryColor: '#7C3AED',
      primaryHover: '#6D28D9',
      accentColor: '#D97706',
      accentHover: '#B45309',
    },
    {
      themeName: 'Azul Petróleo & Coral Moderno',
      primaryColor: '#0E7490',
      primaryHover: '#155E75',
      accentColor: '#F43F5E',
      accentHover: '#E11D48',
    },
    {
      themeName: 'Azul Marinho & Âmbar Executivo',
      primaryColor: '#1E3A8A',
      primaryHover: '#1E40AF',
      accentColor: '#F59E0B',
      accentHover: '#D97706',
    },
    {
      themeName: 'Terracota Sertão & Verde Oliva',
      primaryColor: '#C2410C',
      primaryHover: '#9A3412',
      accentColor: '#4D7C0F',
      accentHover: '#3F6212',
    },
    {
      themeName: 'Rosa Framboesa & Índigo Urbano',
      primaryColor: '#BE185D',
      primaryHover: '#9D174D',
      accentColor: '#4338CA',
      accentHover: '#3730A3',
    },
    {
      themeName: 'Grafite Moderno & Ciano Elétrico',
      primaryColor: '#1E293B',
      primaryHover: '#0F172A',
      accentColor: '#06B6D4',
      accentHover: '#0891B2',
    },
    {
      themeName: 'Vinho Bordô & Ouro Velho',
      primaryColor: '#881337',
      primaryHover: '#4C0519',
      accentColor: '#CA8A04',
      accentHover: '#A16207',
    },
    {
      themeName: 'Verde Floresta & Laranja Solar',
      primaryColor: '#15803D',
      primaryHover: '#166534',
      accentColor: '#F97316',
      accentHover: '#EA580C',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors pb-24 md:pb-12">
      
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-slate-900 text-white px-4 sm:px-6 h-16 flex items-center justify-between border-b border-slate-800 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentView('home')}
            className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-300 hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Voltar ao Início</span>
          </button>

          <div className="h-5 w-px bg-slate-700 hidden sm:block" />

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-600 flex items-center justify-center text-white font-bold">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold font-display leading-tight">
                Painel Administrativo Master
              </h1>
              <span className="text-[10px] text-orange-400 font-bold uppercase tracking-wider">
                achenacidade
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {authSession.expiresAt && (
            <button
              type="button"
              onClick={() => {
                void renewSession().then((res) => {
                  if (res.success) {
                    showAdminToast('Sessão administrativa renovada com sucesso!');
                  }
                });
              }}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-emerald-300 border border-slate-700 cursor-pointer"
              title={`Autenticado como ${authSession.email}. Clique para renovar sessão.`}
            >
              <Clock className="w-3 h-3" />
              <span>
                {(() => {
                  const mins = Math.max(0, Math.ceil((authSession.expiresAt - Date.now()) / 60000));
                  return mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;
                })()}{' '}
                · Renovar
              </span>
            </button>
          )}
          {dbSyncStatus === 'error' && (
            <button
              type="button"
              onClick={() => setActiveTab('database')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/90 hover:bg-red-600 text-xs font-bold text-white transition cursor-pointer"
              title={dbLastError || 'Erro ao gravar no MySQL'}
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">Erro MySQL</span>
            </button>
          )}
          <button
            onClick={() => {
              logout();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 hover:text-white transition cursor-pointer"
            title="Sair da sessão administrativa"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </header>

      {/* Tabs Navigation (Desktop Sidebar + Mobile Grid Drawer) */}
      {(() => {
        const adminMenuItems: {
          id: typeof activeTab;
          label: string;
          icon: React.FC<{ className?: string }>;
          count?: number;
        }[] = [
          { id: 'dashboard', label: 'Dashboard', icon: Sparkles },
          { id: 'cities', label: 'Cidades', icon: MapPin, count: cities.length },
          { id: 'categories', label: 'Categorias', icon: Tag, count: categories.length },
          { id: 'plans', label: 'Planos', icon: CreditCard, count: plans.length },
          { id: 'businesses', label: 'Empresas', icon: Building2, count: businesses.length },
          { id: 'google_maps', label: 'Google Maps', icon: Compass },
          {
            id: 'google_maps_drafts',
            label: 'Rascunhos Maps',
            icon: ClipboardList,
            count: pendingMapsDraftsCount,
          },
          { id: 'banners', label: 'Banners', icon: Megaphone, count: banners.length },
          { id: 'payments', label: 'Pagamentos', icon: DollarSign },
          { id: 'emails', label: 'E-mails', icon: Mail, count: emailLogs.length },
          { id: 'creatives', label: 'Criativos', icon: Instagram },
          { id: 'bio_page', label: 'Página Bio', icon: Link2 },
          { id: 'sitemode', label: 'L & M', icon: Rocket },
          { id: 'theme', label: 'Cores', icon: Palette },
          { id: 'general_seo', label: 'Geral & SEO', icon: Globe },
          { id: 'security', label: 'Login & Sessão', icon: Lock },
          { id: 'database', label: 'Banco MySQL', icon: Database },
          { id: 'hostgator', label: 'HostGator', icon: Server },
        ];

        const activeItem =
          adminMenuItems.find((item) => item.id === activeTab) || adminMenuItems[0];
        const ActiveIcon = activeItem.icon;

        return (
          <>
            {/* Mobile & Tablet Sticky Selector + Expandable 3-Col Grid */}
            <div className="lg:hidden sticky top-16 z-20 bg-slate-100/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
              <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <ActiveIcon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-none">
                      Seção atual
                    </p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
                      {activeItem.label}
                      {typeof activeItem.count === 'number' ? ` (${activeItem.count})` : ''}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                  className="px-3.5 min-h-[40px] rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-blue-600" />
                  <span>{isMobileMenuOpen ? 'Ocultar Menus' : 'Ver Menus'}</span>
                  {isMobileMenuOpen ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {isMobileMenuOpen && (
                <div className="px-3 pb-3 pt-1 grid grid-cols-3 sm:grid-cols-4 gap-2 border-t border-slate-200/70 dark:border-slate-800">
                  {adminMenuItems.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(tab.id);
                          setIsMobileMenuOpen(false);
                        }}
                        className={`min-h-[46px] px-2 py-2 rounded-xl text-xs font-semibold transition flex flex-col items-center justify-center gap-1 text-center cursor-pointer ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-300'
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          <Icon
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isActive ? 'text-white' : 'text-blue-600 dark:text-blue-400'
                            }`}
                          />
                          {typeof tab.count === 'number' && (
                            <span
                              className={`text-[10px] font-mono tabular-nums ${
                                isActive ? 'text-blue-100' : 'text-slate-400'
                              }`}
                            >
                              {tab.count}
                            </span>
                          )}
                        </div>
                        <span className="truncate max-w-full leading-tight">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Desktop Workspace Container: Left Sidebar + Main Content */}
            <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6 flex-1 flex flex-col lg:flex-row gap-6 items-start">
              <aside className="hidden lg:flex lg:flex-col w-60 shrink-0 sticky top-20 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 gap-1">
                <p className="px-3 py-1.5 text-[11px] font-bold text-slate-400">
                  Menu Administrativo
                </p>
                {adminMenuItems.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-white' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate">{tab.label}</span>
                      </span>
                      {typeof tab.count === 'number' && (
                        <span
                          className={`text-[11px] font-mono tabular-nums shrink-0 ${
                            isActive ? 'text-blue-100' : 'text-slate-400'
                          }`}
                        >
                          {tab.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </aside>

              {/* Main Screen Body */}
              <main className="flex-1 min-w-0 w-full space-y-6">
                {/* Global Admin Feedback Toast */}
                {adminToast && (
                  <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center justify-between gap-2 shadow-xs animate-fade-in">
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{adminToast}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAdminToast(null)}
                      className="text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:underline cursor-pointer shrink-0"
                    >
                      Fechar
                    </button>
                  </div>
                )}

        {/* TAB: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900">
                <span className="text-xs font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wider">
                  Cidades Cadastradas
                </span>
                <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-blue-900 dark:text-white font-mono tabular-nums">
                  {totalCities}
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {activeCitiesCount} ativas no seletor
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-900">
                <span className="text-xs font-bold text-orange-700 dark:text-orange-300 uppercase tracking-wider">
                  Empresas Ativas
                </span>
                <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-orange-900 dark:text-white font-mono tabular-nums">
                  {totalBusinesses}
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Anunciando no diretório
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
                  Anúncios na Vitrine
                </span>
                <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-emerald-900 dark:text-white font-mono tabular-nums">
                  {totalCatalogItems}
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {totalProducts} produtos · {totalServices} serviços
                </span>
              </div>
            </div>

            {/* HostGator Banner */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-blue-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-orange-400 uppercase tracking-wider mb-1">
                  <Server className="w-4 h-4" />
                  <span>Hospedagem HostGator Pronta</span>
                </div>
                <h3 className="text-base font-bold">
                  Código PHP 8.x e Banco MySQL Sincronizados
                </h3>
                <p className="text-xs text-slate-300 mt-1 max-w-xl">
                  Todas as cidades, categorias, planos e produtos estão preparados para serem exportados e importados com 1 clique no cPanel e phpMyAdmin da HostGator.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('hostgator')}
                className="px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition flex items-center gap-1.5 shrink-0 shadow-md cursor-pointer"
              >
                <span>Abrir Central HostGator</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <span className="text-xs text-slate-500">
                Deseja restaurar as cidades, categorias e produtos originais?
              </span>
              <button
                type="button"
                onClick={() =>
                  setPendingConfirm({
                    title: 'Restaurar Dados Padrão',
                    message:
                      'Tem certeza que deseja restaurar todas as cidades, categorias, empresas e produtos demonstrativos padrão? Suas alterações locais serão substituídas.',
                    confirmLabel: 'Restaurar Padrão',
                    variant: 'primary',
                    onConfirm: () => {
                      resetToDemoData();
                      showAdminToast('Dados demonstrativos padrão restaurados!');
                    },
                  })
                }
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar Dados Padrão</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB: CIDADES */}
        {activeTab === 'cities' && (
          <div className="space-y-6">
            <form
              ref={cityFormRef}
              onSubmit={handleAddCitySubmit}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                  {editingCityId ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  <span>{editingCityId ? 'Editar Cidade do Diretório' : 'Cadastrar Nova Cidade no Diretório'}</span>
                </h4>
                {editingCityId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCityId(null);
                      setCityForm({ name: '', state: 'BA', description: '', isActive: true, isDefault: false });
                    }}
                    className="text-xs font-semibold text-slate-500 hover:underline cursor-pointer"
                  >
                    Cancelar Edição
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nome da Cidade *
                  </label>
                  <input
                    type="text"
                    required
                    value={cityForm.name}
                    onChange={(e) => setCityForm({ ...cityForm, name: e.target.value })}
                    placeholder="Ex: São José dos Campos"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Estado (UF) *
                  </label>
                  <select
                    value={cityForm.state}
                    onChange={(e) => setCityForm({ ...cityForm, state: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white cursor-pointer"
                  >
                    {['SP', 'RJ', 'MG', 'PR', 'SC', 'RS', 'BA', 'PE', 'CE', 'DF', 'GO', 'ES', 'MA', 'PA', 'PB', 'PI', 'RN', 'SE', 'AL', 'MT', 'MS', 'AM', 'TO', 'RO', 'AC', 'AP', 'RR'].map((uf) => (
                      <option key={uf} value={uf}>{uf}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Descrição Resumida
                  </label>
                  <input
                    type="text"
                    value={cityForm.description}
                    onChange={(e) => setCityForm({ ...cityForm, description: e.target.value })}
                    placeholder="Ex: Polo aeroespacial e tecnológico"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cityForm.isActive}
                    onChange={(e) => setCityForm({ ...cityForm, isActive: e.target.checked })}
                    className="rounded text-blue-600"
                  />
                  <span>Cidade Ativa no Guia</span>
                </label>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  {editingCityId ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>{editingCityId ? 'Salvar Cidade' : 'Adicionar Cidade'}</span>
                </button>
              </div>
            </form>

            <AdminTableColumnPicker
              columns={ADMIN_CITY_COLUMNS}
              visibleMap={cityCols.visibleMap}
              onToggle={cityCols.toggleColumn}
              onReset={cityCols.resetColumns}
            />

            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="p-3">Cidade / UF</th>
                    {cityCols.isVisible('slug') && <th className="p-3">Slug</th>}
                    {cityCols.isVisible('businesses_count') && <th className="p-3">Empresas</th>}
                    {cityCols.isVisible('status') && <th className="p-3">Status</th>}
                    <th className="p-3 text-right sticky right-0 bg-slate-100 dark:bg-slate-800">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {cities.map((city) => {
                    const count = businesses.filter((b) => b.cityId === city.id).length;
                    return (
                      <tr key={city.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="p-3 font-bold text-slate-900 dark:text-white">
                          {city.name} - {city.state}
                          {city.isDefault && (
                            <span className="ml-2 px-1.5 py-0.5 rounded-sm bg-blue-100 text-blue-700 text-[10px]">
                              Padrão
                            </span>
                          )}
                        </td>
                        {cityCols.isVisible('slug') && (
                          <td className="p-3 text-slate-500 font-mono">{city.slug}</td>
                        )}
                        {cityCols.isVisible('businesses_count') && (
                          <td className="p-3 font-semibold text-slate-700 dark:text-slate-300">{count} empresas</td>
                        )}
                        {cityCols.isVisible('status') && (
                          <td className="p-3">
                            <button
                              type="button"
                              onClick={() => updateCity(city.id, { isActive: !city.isActive })}
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                                city.isActive
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                  : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {city.isActive ? 'Ativa' : 'Inativa'}
                            </button>
                          </td>
                        )}
                        <td className="p-3 text-right sticky right-0 bg-white dark:bg-slate-900">
                          <div className="flex items-center justify-end gap-1.5">
                            {!city.isDefault && (
                              <button
                                type="button"
                                onClick={() => {
                                  cities.forEach((c) => updateCity(c.id, { isDefault: c.id === city.id }));
                                  showAdminToast(`"${city.name} - ${city.state}" definida como cidade padrão.`);
                                }}
                                className="text-blue-600 hover:text-blue-800 font-semibold cursor-pointer px-2 py-1 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/40"
                              >
                                Tornar Padrão
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCityId(city.id);
                                setCityForm({
                                  name: city.name,
                                  state: city.state,
                                  description: city.description || '',
                                  isActive: city.isActive,
                                  isDefault: !!city.isDefault,
                                });
                                cityFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                              }}
                              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900 text-blue-700 dark:text-blue-300 font-bold text-xs transition cursor-pointer"
                              title="Editar cidade"
                            >
                              <Edit2 className="w-3 h-3" />
                              <span>Editar</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingConfirm({
                                  title: 'Excluir Cidade',
                                  message: `Tem certeza que deseja remover a cidade "${city.name} - ${city.state}" do guia?`,
                                  confirmLabel: 'Excluir Cidade',
                                  variant: 'danger',
                                  onConfirm: () => {
                                    deleteCity(city.id);
                                    if (editingCityId === city.id) {
                                      setEditingCityId(null);
                                      setCityForm({ name: '', state: 'BA', description: '', isActive: true, isDefault: false });
                                    }
                                    showAdminToast(`Cidade "${city.name}" removida com sucesso.`);
                                  },
                                })
                              }
                              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition cursor-pointer"
                              title="Excluir cidade"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: CATEGORIAS */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <form
              ref={catFormRef}
              onSubmit={handleAddCatSubmit}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                  {editingCategoryId ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  <span>{editingCategoryId ? 'Editar Categoria Comercial' : 'Cadastrar Nova Categoria Comercial'}</span>
                </h4>
                {editingCategoryId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategoryId(null);
                      setCatForm({ name: '', iconName: 'Store', description: '', color: '#2563EB' });
                    }}
                    className="text-xs font-semibold text-slate-500 hover:underline cursor-pointer"
                  >
                    Cancelar Edição
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nome da Categoria *
                  </label>
                  <input
                    type="text"
                    required
                    value={catForm.name}
                    onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                    placeholder="Ex: Farmácias & Drogarias"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Ícone Representativo
                  </label>
                  <select
                    value={catForm.iconName}
                    onChange={(e) => setCatForm({ ...catForm, iconName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white cursor-pointer"
                  >
                    <option value="Utensils">Utensils (Gastronomia)</option>
                    <option value="Coffee">Coffee (Padarias, Cafés & Açaí)</option>
                    <option value="ShoppingBasket">ShoppingBasket (Mercados)</option>
                    <option value="Shirt">Shirt (Moda & Calçados)</option>
                    <option value="HeartPulse">HeartPulse (Clínicas & Saúde)</option>
                    <option value="Pill">Pill (Farmácias & Drogarias)</option>
                    <option value="Smartphone">Smartphone (Celulares & Tech)</option>
                    <option value="Hammer">Hammer (Construção & Reformas)</option>
                    <option value="Sofa">Sofa (Móveis & Decoração)</option>
                    <option value="Car">Car (Auto & Mecânica)</option>
                    <option value="Scissors">Scissors (Beleza & Barbearia)</option>
                    <option value="GraduationCap">GraduationCap (Educação)</option>
                    <option value="Home">Home (Imóveis)</option>
                    <option value="Dog">Dog (Pet Shop)</option>
                    <option value="BookOpen">BookOpen (Papelarias & Gráficas)</option>
                    <option value="Briefcase">Briefcase (Contabilidade & Advocacia)</option>
                    <option value="Sprout">Sprout (Agropecuária & Rações)</option>
                    <option value="Dumbbell">Dumbbell (Academias & Esportes)</option>
                    <option value="BedDouble">BedDouble (Hotéis & Pousadas)</option>
                    <option value="Glasses">Glasses (Óticas & Joias)</option>
                    <option value="Truck">Truck (Gás, Água & Bebidas)</option>
                    <option value="PartyPopper">PartyPopper (Festas & Eventos)</option>
                    <option value="Sparkles">Sparkles (Estética & Especiais)</option>
                    <option value="ShoppingBag">ShoppingBag (Varejo & Presentes)</option>
                    <option value="Store">Store (Comércio Geral)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Descrição Curta
                  </label>
                  <input
                    type="text"
                    value={catForm.description}
                    onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                    placeholder="Ex: Remédios, perfumaria e plantão"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Cor da Categoria
                  </label>
                  <input
                    type="color"
                    value={catForm.color}
                    onChange={(e) => setCatForm({ ...catForm, color: e.target.value })}
                    className="w-full h-9 rounded-xl border border-slate-300 dark:border-slate-700 cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  {editingCategoryId ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>{editingCategoryId ? 'Atualizar Categoria' : 'Salvar Categoria'}</span>
                </button>
              </div>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color || '#2563EB' }}
                    />
                    <div className="min-w-0">
                      <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {cat.name}
                      </h5>
                      <span className="text-[10px] text-slate-500 font-mono block truncate">
                        {cat.slug} · {cat.iconName}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategoryId(cat.id);
                        setCatForm({
                          name: cat.name,
                          iconName: cat.iconName || 'Store',
                          description: cat.description || '',
                          color: cat.color || '#2563EB',
                        });
                        catFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }}
                      className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition cursor-pointer"
                      title="Editar categoria"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingConfirm({
                          title: 'Excluir Categoria',
                          message: `Tem certeza que deseja excluir a categoria "${cat.name}"?`,
                          confirmLabel: 'Excluir Categoria',
                          variant: 'danger',
                          onConfirm: () => {
                            deleteCategory(cat.id);
                            if (editingCategoryId === cat.id) {
                              setEditingCategoryId(null);
                              setCatForm({ name: '', iconName: 'Store', description: '', color: '#2563EB' });
                            }
                            showAdminToast(`Categoria "${cat.name}" excluída!`);
                          },
                        })
                      }
                      className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition cursor-pointer"
                      title="Excluir categoria"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: PLANOS */}
        {activeTab === 'plans' && (
          <div className="space-y-6">
            {/* Regras Globais de Desconto por Ciclo */}
            <form
              onSubmit={handleSaveGlobalDiscounts}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4" />
                    <span>Descontos Automáticos por Ciclo (Regra Global)</span>
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Aplicados automaticamente em Planos, Cadastro, Painel do Lojista e Checkout Mercado Pago (exceto planos com desconto personalizado).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetGlobalDiscounts}
                  className="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-blue-600 flex items-center gap-1 cursor-pointer self-start sm:self-center"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restaurar Padrão (15% / 25% / 35%)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Ciclo Anual · 12 meses (% OFF)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="90"
                    step="0.5"
                    value={globalDiscountForm.annual}
                    onChange={(e) =>
                      setGlobalDiscountForm({
                        ...globalDiscountForm,
                        annual: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono font-bold text-slate-900 dark:text-white tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Ciclo Bienal · 24 meses (% OFF)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="90"
                    step="0.5"
                    value={globalDiscountForm.biennial}
                    onChange={(e) =>
                      setGlobalDiscountForm({
                        ...globalDiscountForm,
                        biennial: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono font-bold text-slate-900 dark:text-white tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Ciclo Trienal · 36 meses (% OFF)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="90"
                    step="0.5"
                    value={globalDiscountForm.triennial}
                    onChange={(e) =>
                      setGlobalDiscountForm({
                        ...globalDiscountForm,
                        triennial: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono font-bold text-slate-900 dark:text-white tabular-nums"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Salvar Regra Global de Descontos</span>
                </button>
              </div>
            </form>

            {/* Gerador Exclusivo de Códigos e Links de Convite VIP (Premium 6 Meses Grátis) */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-900/60 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Gift className="w-4 h-4" />
                    <span>Convites VIP — Plano Premium 6 Meses Grátis</span>
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Crie códigos e links exclusivos (`/?convite=CODIGO`) para liberar 6 meses gratuitos do Plano Premium. Após 6 meses, o lojista recebe aviso para escolher um plano ou cancelar.
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-indigo-700 dark:text-indigo-300 tabular-nums shrink-0">
                  {planInvites.length} convite(s) gerado(s)
                </span>
              </div>

              <form onSubmit={handleCreateInvite} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                <div className="lg:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Destinatário / Observação (Opcional)
                  </label>
                  <input
                    type="text"
                    value={inviteForm.recipientHint}
                    onChange={(e) => setInviteForm({ ...inviteForm, recipientHint: e.target.value })}
                    placeholder="Ex: Loja Parceira Centro ou João Silva"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Código Personalizado (Opcional)
                  </label>
                  <input
                    type="text"
                    value={inviteForm.code}
                    onChange={(e) => setInviteForm({ ...inviteForm, code: e.target.value.toUpperCase() })}
                    placeholder="Auto (ex: VIP-XXXXXX)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono uppercase text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Limite de Usos
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="500"
                    value={inviteForm.maxUses}
                    onChange={(e) => setInviteForm({ ...inviteForm, maxUses: parseInt(e.target.value, 10) || 1 })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono font-bold text-slate-900 dark:text-white tabular-nums"
                  />
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={isCreatingInvite}
                    className="w-full px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isCreatingInvite ? 'Gerando...' : 'Gerar Convite VIP'}</span>
                  </button>
                </div>
              </form>

              {planInvites.length > 0 ? (
                <div>
                  <AdminTableColumnPicker
                    columns={ADMIN_INVITE_COLUMNS}
                    visibleMap={inviteCols.visibleMap}
                    onToggle={inviteCols.toggleColumn}
                    onReset={inviteCols.resetColumns}
                  />
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
                        <tr>
                          <th className="p-2.5">Código</th>
                          {inviteCols.isVisible('recipient') && (
                            <th className="p-2.5">Destinatário / Loja Vinculada</th>
                          )}
                          {inviteCols.isVisible('uses') && <th className="p-2.5">Usos</th>}
                          {inviteCols.isVisible('status') && <th className="p-2.5">Status</th>}
                          <th className="p-2.5 text-right sticky right-0 bg-slate-50 dark:bg-slate-800">
                            Compartilhar & Ações
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {planInvites.map((inv) => {
                          const inviteLink =
                            typeof window !== 'undefined'
                              ? `${window.location.origin}/?convite=${encodeURIComponent(inv.code)}`
                              : `/?convite=${inv.code}`;
                          const isExpiredInv =
                            !!inv.expiresAt && new Date(`${inv.expiresAt}T23:59:59`).getTime() < Date.now();
                          const effectiveStatus =
                            inv.status === 'active' && isExpiredInv ? 'expired' : inv.status;

                          return (
                            <tr key={inv.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                              <td className="p-2.5 font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                                {inv.code}
                              </td>
                              {inviteCols.isVisible('recipient') && (
                                <td className="p-2.5 text-slate-600 dark:text-slate-300">
                                  <div className="font-medium">{inv.recipientHint || 'Convite Avulso'}</div>
                                  {inv.redeemedByBusinessName && (
                                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block">
                                      Resgatado por: {inv.redeemedByBusinessName}
                                    </span>
                                  )}
                                </td>
                              )}
                              {inviteCols.isVisible('uses') && (
                                <td className="p-2.5 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                                  {inv.usedCount} / {inv.maxUses}
                                </td>
                              )}
                              {inviteCols.isVisible('status') && (
                                <td className="p-2.5">
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                      effectiveStatus === 'active'
                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                        : effectiveStatus === 'used'
                                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                                        : effectiveStatus === 'revoked'
                                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                                        : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                                    }`}
                                  >
                                    {effectiveStatus === 'active'
                                      ? 'Ativo'
                                      : effectiveStatus === 'used'
                                      ? 'Utilizado'
                                      : effectiveStatus === 'revoked'
                                      ? 'Revogado'
                                      : 'Expirado'}
                                  </span>
                                </td>
                              )}
                              <td className="p-2.5 text-right sticky right-0 bg-white dark:bg-slate-900">
                              <div className="inline-flex items-center gap-1.5 justify-end">
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleCopy(`inv-link-${inv.id}`, inviteLink);
                                    showAdminToast(`Link de convite copiado para ${inv.code}!`);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900 text-indigo-700 dark:text-indigo-300 font-bold text-[11px] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                  title="Copiar link completo de cadastro/ativação com convite"
                                >
                                  {copiedKey === `inv-link-${inv.id}` ? (
                                    <Check className="w-3 h-3 text-emerald-600" />
                                  ) : (
                                    <Link2 className="w-3 h-3" />
                                  )}
                                  <span>{copiedKey === `inv-link-${inv.id}` ? 'Copiado!' : 'Copiar Link'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleCopy(`inv-code-${inv.id}`, inv.code);
                                    showAdminToast(`Código ${inv.code} copiado!`);
                                  }}
                                  className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-[11px] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                  title="Copiar apenas o código"
                                >
                                  <Copy className="w-3 h-3" />
                                  <span>Código</span>
                                </button>
                                {inv.status === 'active' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      void revokePlanInvite(inv.id).then((r) => {
                                        if (r.success) showAdminToast(`Convite ${inv.code} revogado.`);
                                      });
                                    }}
                                    className="px-2 py-1 rounded-lg text-amber-700 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/40 font-bold text-[11px] cursor-pointer"
                                    title="Revogar convite"
                                  >
                                    Revogar
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    void deletePlanInvite(inv.id).then((r) => {
                                      if (r.success) showAdminToast(`Convite ${inv.code} excluído.`);
                                    });
                                  }}
                                  className="p-1 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                                  title="Excluir convite"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-center text-xs text-slate-500">
                  Nenhum convite gerado ainda. Use o formulário acima para gerar códigos e links exclusivos.
                </div>
              )}
            </div>

            <form ref={planFormRef} onSubmit={handleSavePlan} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4" />
                  <span>{editingPlanId ? 'Editar Plano de Assinatura' : 'Cadastrar Novo Plano de Divulgação'}</span>
                </h4>
                {editingPlanId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPlanId(null);
                      setPlanForm({
                        name: '',
                        priceMonthly: 0,
                        priceOnce: 0,
                        billingType: 'recurring',
                        trialMonths: 6,
                        isInviteOnly: false,
                        vipTier: 'none',
                        productLimit: 5,
                        businessLimit: 1,
                        badge: 'Popular',
                        featuresText: 'Cadastro da empresa\nDivulgação de produtos\nContato WhatsApp',
                        highlighted: false,
                        showOnHome: true,
                        color: '#1D4ED8',
                        useCustomDiscounts: false,
                        cycleDiscounts: {
                          annual: planDiscountConfig.annual,
                          biennial: planDiscountConfig.biennial,
                          triennial: planDiscountConfig.triennial,
                        },
                      });
                    }}
                    className="text-xs text-slate-500 hover:underline cursor-pointer"
                  >
                    Cancelar Edição
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nome do Plano *
                  </label>
                  <input
                    type="text"
                    required
                    value={planForm.name}
                    onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                    placeholder="Ex: Plano Diamante"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Modalidade de Cobrança *
                  </label>
                  <select
                    value={planForm.billingType}
                    onChange={(e) =>
                      setPlanForm({
                        ...planForm,
                        billingType: e.target.value as PlanBillingType,
                        isInviteOnly:
                          e.target.value === 'invite_trial' ? true : planForm.isInviteOnly,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white cursor-pointer"
                  >
                    <option value="recurring">Recorrente (Mensal / Anual / Bienal / Trienal)</option>
                    <option value="lifetime">Vitalício (Pagamento Único)</option>
                    <option value="invite_trial">Convite Gratuito (Meses Grátis)</option>
                  </select>
                </div>

                {planForm.billingType === 'recurring' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Preço Base Mensal (R$) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={planForm.priceMonthly}
                      onChange={(e) => setPlanForm({ ...planForm, priceMonthly: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                )}

                {planForm.billingType === 'lifetime' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Valor Único Vitalício (R$) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={planForm.priceOnce}
                      onChange={(e) => setPlanForm({ ...planForm, priceOnce: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                )}

                {planForm.billingType === 'invite_trial' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Meses Grátis do Convite *
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="36"
                      required
                      value={planForm.trialMonths}
                      onChange={(e) => setPlanForm({ ...planForm, trialMonths: parseInt(e.target.value, 10) || 6 })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Limite de Lojas por Conta *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={planForm.businessLimit}
                    onChange={(e) => setPlanForm({ ...planForm, businessLimit: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white font-mono font-bold text-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Limite Combinado (Produtos + Serviços) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={planForm.productLimit}
                    onChange={(e) => setPlanForm({ ...planForm, productLimit: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white font-mono font-bold text-orange-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Selo / Badge
                  </label>
                  <input
                    type="text"
                    value={planForm.badge}
                    onChange={(e) => setPlanForm({ ...planForm, badge: e.target.value })}
                    placeholder="Ex: Mais Popular, Destaque VIP"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nível VIP & Selo na Vitrine
                  </label>
                  <select
                    value={planForm.vipTier}
                    onChange={(e) => setPlanForm({ ...planForm, vipTier: e.target.value as PlanVipTier })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white cursor-pointer"
                  >
                    <option value="none">Padrão</option>
                    <option value="premium">Destaque VIP (Premium)</option>
                    <option value="founder">VIP + Selo Exclusivo Sócio Fundador</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Recursos Inclusos (1 por linha)
                  </label>
                  <textarea
                    rows={3}
                    value={planForm.featuresText}
                    onChange={(e) => setPlanForm({ ...planForm, featuresText: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Custom Per-Plan Cycle Discounts (Optional Override) */}
              {planForm.billingType === 'recurring' && planForm.priceMonthly > 0 && (() => {
                const draftPlan: Plan = {
                  id: editingPlanId || 'draft',
                  name: planForm.name || 'Prévia',
                  priceMonthly: Number(planForm.priceMonthly) || 0,
                  productLimit: planForm.productLimit,
                  businessLimit: planForm.businessLimit,
                  badge: planForm.badge,
                  features: [],
                  color: planForm.color,
                  useCustomDiscounts: planForm.useCustomDiscounts,
                  cycleDiscounts: planForm.cycleDiscounts,
                };

                return (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <label className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={planForm.useCustomDiscounts}
                          onChange={(e) =>
                            setPlanForm({ ...planForm, useCustomDiscounts: e.target.checked })
                          }
                          className="rounded text-orange-600"
                        />
                        <span>Personalizar descontos exclusivos para este plano (sobrescreve a regra global)</span>
                      </label>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {planForm.useCustomDiscounts ? 'Modo Personalizado' : 'Usando Regra Global'}
                      </span>
                    </div>

                    {planForm.useCustomDiscounts && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                            Anual Personalizado (%)
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="90"
                            step="0.5"
                            value={planForm.cycleDiscounts.annual}
                            onChange={(e) =>
                              setPlanForm({
                                ...planForm,
                                cycleDiscounts: {
                                  ...planForm.cycleDiscounts,
                                  annual: parseFloat(e.target.value) || 0,
                                },
                              })
                            }
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                            Bienal Personalizado (%)
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="90"
                            step="0.5"
                            value={planForm.cycleDiscounts.biennial}
                            onChange={(e) =>
                              setPlanForm({
                                ...planForm,
                                cycleDiscounts: {
                                  ...planForm.cycleDiscounts,
                                  biennial: parseFloat(e.target.value) || 0,
                                },
                              })
                            }
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                            Trienal Personalizado (%)
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="90"
                            step="0.5"
                            value={planForm.cycleDiscounts.triennial}
                            onChange={(e) =>
                              setPlanForm({
                                ...planForm,
                                cycleDiscounts: {
                                  ...planForm.cycleDiscounts,
                                  triennial: parseFloat(e.target.value) || 0,
                                },
                              })
                            }
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono font-bold"
                          />
                        </div>
                      </div>
                    )}

                    {/* Live 4-cycle price preview */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                      {BILLING_CYCLE_LIST.map((cycle) => {
                        const preview = calculatePlanPricing(draftPlan, cycle, planDiscountConfig);
                        return (
                          <div
                            key={cycle}
                            className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-700 dark:text-slate-300">
                                {preview.shortLabel}
                              </span>
                              {preview.discountPercent > 0 && (
                                <span className="text-[10px] font-mono font-extrabold text-emerald-600">
                                  -{preview.discountPercent}%
                                </span>
                              )}
                            </div>
                            <div className="font-mono font-black text-slate-900 dark:text-white tabular-nums mt-0.5">
                              {formatBRL(preview.totalAmount)}
                            </div>
                            <div className="text-[10px] font-mono text-slate-500 tabular-nums">
                              {formatBRL(preview.effectiveMonthly)}/mês
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4">
                  <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={planForm.highlighted}
                      onChange={(e) => setPlanForm({ ...planForm, highlighted: e.target.checked })}
                      className="rounded text-blue-600"
                    />
                    <span>Destacar como Mais Escolhido</span>
                  </label>
                  <label
                    className={`flex items-center gap-2 text-xs cursor-pointer ${
                      planForm.isInviteOnly || planForm.billingType === 'invite_trial'
                        ? 'text-slate-400 cursor-not-allowed'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={planForm.isInviteOnly || planForm.billingType === 'invite_trial'}
                      checked={
                        planForm.isInviteOnly || planForm.billingType === 'invite_trial'
                          ? false
                          : planForm.showOnHome
                      }
                      onChange={(e) => setPlanForm({ ...planForm, showOnHome: e.target.checked })}
                      className="rounded text-emerald-600"
                    />
                    <span>Exibir na Página Inicial (Home)</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={planForm.isInviteOnly}
                      onChange={(e) =>
                        setPlanForm({
                          ...planForm,
                          isInviteOnly: e.target.checked,
                          showOnHome: e.target.checked ? false : planForm.showOnHome,
                        })
                      }
                      className="rounded text-indigo-600"
                    />
                    <span>Exclusivo por Convite (ocultar na página pública)</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <span>{editingPlanId ? 'Salvar Modificações' : 'Criar Plano'}</span>
                </button>
              </div>
            </form>

            {/* Plan Order, Home Visibility Summary & Sócio Fundador Sales Page Shortcut */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Ordem dos Planos e Exibição na Página Inicial</span>
                  <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    ({plans.filter((p) => !p.isInviteOnly && p.showOnHome !== false).length} ativo(s) na Home)
                  </span>
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Use as setas nos cards abaixo para reordenar os planos em todo o site e alterne o botão para escolher quais aparecem na página inicial.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const url =
                      typeof window !== 'undefined'
                        ? `${window.location.origin}/socio-fundador`
                        : '/socio-fundador';
                    navigator.clipboard?.writeText(url);
                    showAdminToast('Link da página de vendas Sócio Fundador copiado!');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-xs font-bold hover:bg-amber-100 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar Link Sócio Fundador</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('founder_sales');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Abrir Página de Vendas Sócio Fundador</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {plans.map((p, index) => {
                const pIsLifetime = isLifetimePlan(p);
                const pIsInvite = isInviteTrialPlan(p);
                const pIsFounder = isFounderPlan(p);
                const isHomeVisible = !p.isInviteOnly && p.showOnHome !== false;

                return (
                  <div
                    key={p.id}
                    className={`p-5 rounded-2xl border flex flex-col justify-between shadow-xs ${
                      pIsFounder
                        ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-400'
                        : p.highlighted
                        ? 'bg-blue-50/50 dark:bg-blue-950/30 border-blue-400'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div>
                      {/* Order Position & Home Visibility Bar */}
                      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200/80 dark:border-slate-800">
                        <div className="flex items-center gap-1">
                          <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 tabular-nums mr-1">
                            #{index + 1}
                          </span>
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => {
                              movePlanOrder(p.id, 'up');
                              showAdminToast(`Ordem atualizada: "${p.name}" movido para #${index}.`);
                            }}
                            className="p-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition"
                            title="Mover plano para cima na ordem"
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={index === plans.length - 1}
                            onClick={() => {
                              movePlanOrder(p.id, 'down');
                              showAdminToast(`Ordem atualizada: "${p.name}" movido para #${index + 2}.`);
                            }}
                            className="p-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition"
                            title="Mover plano para baixo na ordem"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={!!p.isInviteOnly}
                          onClick={() => {
                            const nextVal = !isHomeVisible;
                            updatePlan(p.id, { showOnHome: nextVal });
                            showAdminToast(
                              nextVal
                                ? `Plano "${p.name}" agora aparece na Página Inicial.`
                                : `Plano "${p.name}" ocultado da Página Inicial.`
                            );
                          }}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition whitespace-nowrap ${
                            p.isInviteOnly
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                              : isHomeVisible
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200 cursor-pointer'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer'
                          }`}
                          title={
                            p.isInviteOnly
                              ? 'Planos exclusivos por convite não são exibidos na Home pública'
                              : 'Alternar visibilidade deste plano na Página Inicial'
                          }
                        >
                          {isHomeVisible ? (
                            <>
                              <Eye className="w-3 h-3 shrink-0" />
                              <span>Na Home</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3 h-3 shrink-0" />
                              <span>{p.isInviteOnly ? 'Só Convite' : 'Oculto na Home'}</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <h5 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                          {pIsFounder && <Award className="w-4 h-4 text-amber-600 shrink-0" />}
                          <span>{p.name}</span>
                        </h5>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {p.badge}
                        </span>
                      </div>

                      <div className="mt-2 text-lg font-black text-slate-900 dark:text-white font-mono tabular-nums">
                        {pIsLifetime
                          ? `${formatBRL(p.priceOnce ?? 500)} único (Vitalício)`
                          : pIsInvite
                          ? `Grátis · ${p.trialMonths || 6} meses (Convite)`
                          : p.priceMonthly === 0
                          ? 'Grátis'
                          : `${formatBRL(p.priceMonthly)}/mês`}
                      </div>

                      {p.isInviteOnly && (
                        <span className="inline-block mt-1 text-[10px] font-bold text-indigo-700 dark:text-indigo-400">
                          Acesso exclusivo via Código / Link de Convite
                        </span>
                      )}

                      {!pIsLifetime && !pIsInvite && p.priceMonthly > 0 && (
                        <div className="mt-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
                          <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                            <span>Valores por ciclo</span>
                            <span className={p.useCustomDiscounts ? 'text-orange-600' : 'text-blue-600'}>
                              {p.useCustomDiscounts ? 'Desconto Personalizado' : 'Regra Global'}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-1.5 text-[11px] font-mono tabular-nums">
                            {(['annual', 'biennial', 'triennial'] as const).map((cycle) => {
                              const cp = calculatePlanPricing(p, cycle, planDiscountConfig);
                              return (
                                <div key={cycle} className="rounded-lg bg-white dark:bg-slate-900 px-2 py-1 border border-slate-200/70 dark:border-slate-700">
                                  <div className="text-[10px] font-sans font-semibold text-slate-500 flex items-center justify-between">
                                    <span>{cp.shortLabel}</span>
                                    <span className="text-emerald-600 font-bold">-{cp.discountPercent}%</span>
                                  </div>
                                  <div className="font-bold text-slate-900 dark:text-white">
                                    {formatBRL(cp.totalAmount)}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="mt-2 text-xs font-bold text-orange-600 dark:text-orange-400 tabular-nums">
                        Cotas: {p.businessLimit || 1} {p.businessLimit === 1 ? 'loja' : 'lojas'} · {p.productLimit} itens/loja (prods + servs)
                      </div>

                      <ul className="mt-3 space-y-1 text-[11px] text-slate-600 dark:text-slate-400">
                        {p.features.map((feat, idx) => (
                          <li key={idx} className="flex items-center gap-1">
                            <span className="text-emerald-500">✓</span> {feat}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                      {pIsFounder ? (
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentView('founder_sales');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="text-[11px] font-bold text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Página de Vendas</span>
                        </button>
                      ) : (
                        <span />
                      )}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPlanId(p.id);
                            setPlanForm({
                              name: p.name,
                              priceMonthly: p.priceMonthly,
                              priceOnce: p.priceOnce ?? 0,
                              billingType: getPlanBillingType(p),
                              trialMonths: p.trialMonths ?? 6,
                              isInviteOnly: !!p.isInviteOnly,
                              vipTier: p.vipTier || (pIsFounder ? 'founder' : isPaidPlan(p) && p.highlighted ? 'premium' : 'none'),
                              productLimit: p.productLimit,
                              businessLimit: p.businessLimit || 1,
                              badge: p.badge,
                              featuresText: p.features.join('\n'),
                              highlighted: !!p.highlighted,
                              showOnHome: p.isInviteOnly ? false : p.showOnHome !== false,
                              color: p.color,
                              useCustomDiscounts: !!p.useCustomDiscounts,
                              cycleDiscounts: {
                                annual: p.cycleDiscounts?.annual ?? planDiscountConfig.annual,
                                biennial: p.cycleDiscounts?.biennial ?? planDiscountConfig.biennial,
                                triennial: p.cycleDiscounts?.triennial ?? planDiscountConfig.triennial,
                              },
                            });
                            planFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }}
                          className="flex items-center gap-1 px-2.5 py-1.5 text-blue-600 hover:text-blue-800 rounded-lg bg-blue-50/70 hover:bg-blue-100 text-xs font-bold transition cursor-pointer"
                          title="Editar plano"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>

                      <button
                        type="button"
                        onClick={() =>
                          setPendingConfirm({
                            title: 'Excluir Plano',
                            message: `Tem certeza que deseja remover o plano "${p.name}"?`,
                            confirmLabel: 'Excluir Plano',
                            variant: 'danger',
                            onConfirm: () => {
                              deletePlan(p.id);
                              if (editingPlanId === p.id) {
                                setEditingPlanId(null);
                              }
                              showAdminToast(`Plano "${p.name}" removido com sucesso!`);
                            },
                          })
                        }
                        className="p-1.5 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer"
                        title="Excluir plano"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB: EMPRESAS */}
        {activeTab === 'businesses' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Todas as Empresas Cadastradas</span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-black bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                    {businesses.length}
                  </span>
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Como Administrador, você pode editar todos os dados, contatos, mídias, planos e credenciais de qualquer loja.
                </p>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={businessSearchQuery}
                    onChange={(e) => setBusinessSearchQuery(e.target.value)}
                    placeholder="Buscar loja, contato..."
                    className="pl-8 pr-7 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none w-full focus:ring-2 focus:ring-blue-500"
                  />
                  {businessSearchQuery && (
                    <button
                      onClick={() => setBusinessSearchQuery('')}
                      className="absolute right-2 top-1.5 text-slate-400 hover:text-slate-600 text-xs font-bold p-0.5"
                    >
                      ×
                    </button>
                  )}
                </div>

                <select
                  value={businessCityFilter}
                  onChange={(e) => setBusinessCityFilter(e.target.value)}
                  className="flex-1 sm:flex-none min-w-[130px] px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none cursor-pointer"
                >
                  <option value="all">Todas as Cidades</option>
                  {cities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                <select
                  value={businessStatusFilter}
                  onChange={(e) =>
                    setBusinessStatusFilter(
                      e.target.value as 'all' | 'active' | 'inactive' | 'no_photo'
                    )
                  }
                  className="flex-1 sm:flex-none min-w-[130px] px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none cursor-pointer"
                >
                  <option value="all">Todos os Status</option>
                  <option value="active">Ativas no site</option>
                  <option value="inactive">Desativadas (ocultas)</option>
                  <option value="no_photo">Sem foto / logo</option>
                </select>

                <button
                  type="button"
                  disabled={isBackfillingBizPhotos}
                  onClick={() => void handleBackfillBusinessPhotos()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-bold transition cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  title="Puxar imagem principal do Google Place para empresas sem Logomarca ou Capa"
                >
                  {isBackfillingBizPhotos ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ImageIcon className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isBackfillingBizPhotos ? 'Buscando Fotos...' : 'Puxar Fotos do Google Place'}
                  </span>
                </button>
              </div>
            </div>

            <AdminTableColumnPicker
              columns={ADMIN_BUSINESS_COLUMNS}
              visibleMap={businessCols.visibleMap}
              onToggle={businessCols.toggleColumn}
              onReset={businessCols.resetColumns}
            />

            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="p-2.5">Empresa</th>
                    {businessCols.isVisible('city') && <th className="p-2.5">Cidade</th>}
                    {businessCols.isVisible('share') && <th className="p-2.5">Compartilhar</th>}
                    {businessCols.isVisible('plan') && <th className="p-2.5">Plano Atual</th>}
                    {businessCols.isVisible('quota') && <th className="p-2.5">Cota (Prod+Serv)</th>}
                    {businessCols.isVisible('verified') && <th className="p-2.5">Verificada</th>}
                    <th className="p-2 md:p-2.5 text-right sticky right-0 bg-slate-100 dark:bg-slate-800 shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.08)] w-12 md:w-auto">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {businesses
                    .filter((b) => {
                      const query = businessSearchQuery.toLowerCase().trim();
                      const matchesSearch =
                        !query ||
                        b.name.toLowerCase().includes(query) ||
                        b.neighborhood?.toLowerCase().includes(query) ||
                        b.whatsapp?.includes(query) ||
                        b.ownerEmail?.toLowerCase().includes(query) ||
                        b.email?.toLowerCase().includes(query);
                      const matchesCity = businessCityFilter === 'all' || b.cityId === businessCityFilter;
                      const matchesStatus =
                        businessStatusFilter === 'all'
                          ? true
                          : businessStatusFilter === 'active'
                          ? b.subscriptionStatus !== 'cancelled'
                          : businessStatusFilter === 'inactive'
                          ? b.subscriptionStatus === 'cancelled'
                          : !getBusinessLogoUrl(b);
                      return matchesSearch && matchesCity && matchesStatus;
                    })
                    .map((biz) => {
                      const city = cities.find((c) => c.id === biz.cityId);
                      const quota = getBusinessQuotaUsage(biz.id);
                      const isDeactivated = biz.subscriptionStatus === 'cancelled';

                      return (
                        <tr
                          key={biz.id}
                          className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                            isDeactivated ? 'bg-rose-50/30 dark:bg-rose-950/10 opacity-75' : ''
                          }`}
                        >
                          <td className="p-2.5 min-w-[215px] sm:min-w-0 max-w-[260px] md:max-w-[230px]">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shrink-0 flex items-center justify-center">
                                {getBusinessLogoUrl(biz) ? (
                                  <img
                                    src={getBusinessLogoUrl(biz)}
                                    alt={biz.name}
                                    className="w-full h-full object-cover"
                                    referrerPolicy="no-referrer"
                                    onError={(e) => {
                                      e.currentTarget.style.display = 'none';
                                    }}
                                  />
                                ) : (
                                  <Building2 className="w-4 h-4 text-slate-400" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                                  <span className="truncate">{biz.name}</span>
                                  {biz.isVerified && (
                                    <span title="Loja Verificada" className="inline-flex shrink-0">
                                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600 inline" />
                                    </span>
                                  )}
                                  {isDeactivated && (
                                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 shrink-0">
                                      Desativada
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] text-slate-500 block truncate">
                                  {biz.neighborhood ? `${biz.neighborhood} · ` : ''}{biz.whatsapp}
                                  {biz.inviteCode ? ` · Convite: ${biz.inviteCode}` : ''}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingBusinessTab('contato');
                                    setEditingBusiness(biz);
                                  }}
                                  className={`mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold hover:underline cursor-pointer ${
                                    biz.googleMapsUri
                                      ? 'text-emerald-600 dark:text-emerald-400'
                                      : 'text-blue-600 dark:text-blue-400'
                                  }`}
                                  title="Editar endereço ou corrigir link da loja no Google Maps"
                                >
                                  <Compass className="w-3 h-3" />
                                  <span>{biz.googleMapsUri ? 'Link Maps salvo · Editar' : 'Definir link Maps'}</span>
                                </button>
                              </div>
                            </div>
                          </td>
                          {businessCols.isVisible('city') && (
                            <td className="p-2.5 text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">
                              {city?.name}
                            </td>
                          )}
                          {businessCols.isVisible('share') && (
                            <td className="p-2.5">
                              <BusinessShareControls
                                business={biz}
                                city={city}
                                categoryName={categories.find((cat) => cat.id === biz.categoryId)?.name}
                                variant="compact"
                                onOpenBusiness={() => openModal('business_detail', biz.id)}
                                onNotify={(msg) => showAdminToast(msg)}
                              />
                            </td>
                          )}
                          {businessCols.isVisible('plan') && (
                            <td className="p-2.5">
                              <select
                                value={biz.planId}
                                onChange={(e) => {
                                  updateBusiness(biz.id, { planId: e.target.value, subscriptionStatus: 'active' });
                                  setAdminToast(`Plano da empresa "${biz.name}" alterado.`);
                                  setTimeout(() => setAdminToast(null), 3000);
                                }}
                                className="max-w-[140px] w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md px-2 py-1 text-xs cursor-pointer font-medium truncate"
                              >
                                {plans.map((pl) => (
                                  <option key={pl.id} value={pl.id}>
                                    {pl.name} ({pl.productLimit} itens)
                                  </option>
                                ))}
                              </select>
                              {biz.planExpiresAt && (
                                <span className="block text-[10px] text-slate-500 mt-0.5 font-mono">
                                  Vence: {biz.planExpiresAt}
                                </span>
                              )}
                            </td>
                          )}
                          {businessCols.isVisible('quota') && (
                            <td className="p-2.5 whitespace-nowrap">
                              <div className={`font-mono tabular-nums font-bold ${quota.isFull ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-white'}`}>
                                {quota.totalUsed} / {quota.limit}
                              </div>
                              <span className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                                {quota.productsCount}p · {quota.servicesCount}s
                              </span>
                            </td>
                          )}
                          {businessCols.isVisible('verified') && (
                            <td className="p-2.5">
                              <button
                                onClick={() => {
                                  updateBusiness(biz.id, { isVerified: !biz.isVerified });
                                  setAdminToast(`Status de verificação da loja "${biz.name}" atualizado.`);
                                  setTimeout(() => setAdminToast(null), 3000);
                                }}
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition ${
                                  biz.isVerified
                                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-300 hover:bg-blue-200'
                                    : 'bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-400'
                                }`}
                                title="Clique para alternar o selo de verificação"
                              >
                                {biz.isVerified ? 'Sim' : 'Não'}
                              </button>
                            </td>
                          )}
                          <td className="p-2 md:p-2.5 text-right sticky right-0 bg-white dark:bg-slate-900 shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.08)]">
                            {/* Desktop Inline Action Buttons */}
                            <div className="hidden md:flex items-center justify-end gap-1.5">
                              {/* Invite Business to Claim Profile Button */}
                              <button
                                type="button"
                                onClick={() => setInvitingBusiness(biz)}
                                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-50 hover:bg-orange-100 dark:bg-orange-950/60 dark:hover:bg-orange-900 text-orange-700 dark:text-orange-300 font-bold text-xs transition cursor-pointer shadow-2xs whitespace-nowrap"
                                title="Gerar convite com detalhes, vantagens do app e link para reivindicar a empresa"
                              >
                                <Send className="w-3 h-3" />
                                <span>Convidar</span>
                              </button>

                              {/* Deactivate / Activate Business Button */}
                              <button
                                type="button"
                                onClick={() => {
                                  const nextStatus = isDeactivated ? 'active' : 'cancelled';
                                  updateBusiness(biz.id, { subscriptionStatus: nextStatus });
                                  showAdminToast(
                                    nextStatus === 'cancelled'
                                      ? `Empresa "${biz.name}" desativada e oculta do site.`
                                      : `Empresa "${biz.name}" reativada no site.`
                                  );
                                }}
                                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-xs transition cursor-pointer shadow-2xs whitespace-nowrap ${
                                  isDeactivated
                                    ? 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 dark:hover:bg-amber-900 text-amber-800 dark:text-amber-300'
                                }`}
                                title={
                                  isDeactivated
                                    ? 'Ativar empresa para aparecer no site'
                                    : 'Desativar empresa para não aparecer no site'
                                }
                              >
                                {isDeactivated ? (
                                  <>
                                    <Eye className="w-3 h-3" />
                                    <span>Ativar</span>
                                  </>
                                ) : (
                                  <>
                                    <EyeOff className="w-3 h-3" />
                                    <span>Desativar</span>
                                  </>
                                )}
                              </button>

                              {/* Edit Business Button */}
                              <button
                                onClick={() => {
                                  setEditingBusinessTab('geral');
                                  setEditingBusiness(biz);
                                }}
                                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900 text-blue-700 dark:text-blue-300 font-bold text-xs transition cursor-pointer shadow-2xs"
                                title="Editar dados cadastrais, contatos, mídias e senha da loja"
                              >
                                <Edit2 className="w-3 h-3" />
                                <span>Editar</span>
                              </button>

                              {/* Delete Business Button */}
                              <button
                                type="button"
                                onClick={() =>
                                  setPendingConfirm({
                                    title: 'Excluir Empresa',
                                    message: `Remover empresa "${biz.name}"? Todos os produtos e serviços vinculados a ela também serão excluídos permanentemente.`,
                                    confirmLabel: 'Excluir Empresa',
                                    variant: 'danger',
                                    onConfirm: () => {
                                      deleteBusiness(biz.id);
                                      showAdminToast(`Empresa "${biz.name}" removida com sucesso.`);
                                    },
                                  })
                                }
                                className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition cursor-pointer"
                                title="Excluir empresa"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Mobile Only: Compact Three-Dots Action Menu Trigger */}
                            <div className="flex md:hidden items-center justify-end">
                              <button
                                type="button"
                                onClick={(e) => {
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  const openUpward = rect.bottom + 320 > window.innerHeight - 16;
                                  setMobileBizMenu({
                                    business: biz,
                                    top: rect.bottom + 6,
                                    bottom: window.innerHeight - rect.top + 6,
                                    right: Math.max(12, window.innerWidth - rect.right),
                                    openUpward,
                                  });
                                }}
                                className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center transition cursor-pointer shadow-2xs"
                                aria-label={`Abrir ações para ${biz.name}`}
                                title="Ações da empresa"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>

              {businesses.filter((b) => {
                const query = businessSearchQuery.toLowerCase().trim();
                const matchesSearch =
                  !query ||
                  b.name.toLowerCase().includes(query) ||
                  b.neighborhood?.toLowerCase().includes(query) ||
                  b.whatsapp?.includes(query) ||
                  b.ownerEmail?.toLowerCase().includes(query) ||
                  b.email?.toLowerCase().includes(query);
                const matchesCity = businessCityFilter === 'all' || b.cityId === businessCityFilter;
                const matchesStatus =
                  businessStatusFilter === 'all'
                    ? true
                    : businessStatusFilter === 'active'
                    ? b.subscriptionStatus !== 'cancelled'
                    : businessStatusFilter === 'inactive'
                    ? b.subscriptionStatus === 'cancelled'
                    : !getBusinessLogoUrl(b);
                return matchesSearch && matchesCity && matchesStatus;
              }).length === 0 && (
                <div className="p-8 text-center text-slate-500 dark:text-slate-400 text-xs">
                  Nenhuma loja encontrada para o filtro selecionado.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: BANNERS & PUBLICIDADE (Admin exclusive & separate billing) */}
        {activeTab === 'banners' && (
          <div className="space-y-6">
            {/* Informational Banner */}
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
              <Megaphone className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Controle de Banners & Publicidade em Destaque
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Gerencie os banners publicitários exibidos nas áreas de destaque do portal e acompanhe o total de cliques de cada campanha.
                </p>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total de Banners</span>
                <div className="text-2xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-1">{banners.length}</div>
              </div>
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Banners Ativos</span>
                <div className="text-2xl font-black font-mono tabular-nums text-emerald-600 mt-1">
                  {banners.filter((b) => b.isActive).length}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-xs font-bold text-orange-600 uppercase tracking-wider">Cliques Totais</span>
                <div className="text-2xl font-black font-mono tabular-nums text-orange-600 mt-1">
                  {banners.reduce((acc, b) => acc + (b.clicksCount || 0), 0)}
                </div>
              </div>
            </div>

            {/* Banner Pricing Plans Management */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-emerald-600" />
                  <span>Planos de Banners para Visitantes & Lojistas ({bannerPlans.length})</span>
                </h4>
              </div>

              <form onSubmit={handleSaveBannerPlan} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="lg:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Nome do Plano *
                  </label>
                  <input
                    type="text"
                    required
                    value={bannerPlanForm.name}
                    onChange={(e) => setBannerPlanForm({ ...bannerPlanForm, name: e.target.value })}
                    placeholder="Ex: 15 dias de veiculação"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Dias (Duração) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={bannerPlanForm.durationDays}
                    onChange={(e) => setBannerPlanForm({ ...bannerPlanForm, durationDays: parseInt(e.target.value) || 30 })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Preço (R$) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    required
                    value={bannerPlanForm.price}
                    onChange={(e) => setBannerPlanForm({ ...bannerPlanForm, price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Visualizações Estimadas
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={bannerPlanForm.viewsLimit}
                    onChange={(e) => setBannerPlanForm({ ...bannerPlanForm, viewsLimit: parseInt(e.target.value) || 10000 })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none"
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition cursor-pointer shadow-xs whitespace-nowrap"
                  >
                    {editingBannerPlanId ? 'Atualizar Plano' : 'Criar Plano de Banner'}
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                {bannerPlans.map((bp) => (
                  <div key={bp.id} className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-900 dark:text-white">{bp.name}</span>
                        <span className="text-xs font-mono font-black text-emerald-600">{formatBRL(bp.price)}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">
                        Duração: <strong>{bp.durationDays} dias</strong>
                        {bp.viewsLimit ? ` · ${bp.viewsLimit.toLocaleString()} views` : ''}
                      </div>
                      {bp.description && (
                        <p className="text-[11px] text-slate-400 mt-1">{bp.description}</p>
                      )}
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBannerPlanId(bp.id);
                          setBannerPlanForm({
                            name: bp.name,
                            durationDays: bp.durationDays,
                            price: bp.price,
                            viewsLimit: bp.viewsLimit || 10000,
                            description: bp.description || '',
                            highlighted: !!bp.highlighted,
                          });
                        }}
                        className="text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBannerPlan(bp.id)}
                        className="text-[11px] font-bold text-red-500 hover:underline cursor-pointer"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Form: Cadastrar / Editar Banner */}
            <div ref={bannerFormRef} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  {editingBannerId ? <Edit2 className="w-4 h-4 text-blue-600" /> : <Plus className="w-4 h-4 text-orange-600" />}
                  {editingBannerId
                    ? 'Editar Banner Patrocinado'
                    : 'Cadastrar Novo Banner Patrocinado'}
                </h4>
                {editingBannerId && (
                  <button
                    type="button"
                    onClick={resetBannerForm}
                    className="text-xs font-semibold text-slate-500 hover:underline cursor-pointer"
                  >
                    Cancelar Edição
                  </button>
                )}
              </div>

              <form onSubmit={handleSaveBanner} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Título do Anúncio *
                    </label>
                    <input
                      type="text"
                      value={bannerForm.title}
                      onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                      placeholder="Ex: Super Festival Gastronômico"
                      required
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Nome do Anunciante / Empresa *
                    </label>
                    <input
                      type="text"
                      value={bannerForm.advertiserName}
                      onChange={(e) => setBannerForm({ ...bannerForm, advertiserName: e.target.value })}
                      placeholder="Ex: Rede de Restaurantes Sabor"
                      required
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Posição de Exibição *
                    </label>
                    <select
                      value={bannerForm.position}
                      onChange={(e) => setBannerForm({ ...bannerForm, position: e.target.value as any })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none cursor-pointer"
                    >
                      <option value="top">Topo da Home (Acima da Pesquisa)</option>
                      <option value="bottom">Rodapé da Home (Abaixo da Pesquisa)</option>
                      <option value="rotating_header">Topo Rotativo das Páginas (Lojas/Produtos/Categorias)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Cidade de Exibição
                    </label>
                    <select
                      value={bannerForm.cityId}
                      onChange={(e) => setBannerForm({ ...bannerForm, cityId: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none cursor-pointer"
                    >
                      <option value="all">Todas as Cidades (Global)</option>
                      {cities.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} - {c.state}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Texto do Selo / Badge
                    </label>
                    <input
                      type="text"
                      value={bannerForm.badgeText}
                      onChange={(e) => setBannerForm({ ...bannerForm, badgeText: e.target.value })}
                      placeholder="Ex: Patrocinador Master, Destaque"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Subtítulo / Chamada (Tagline)
                    </label>
                    <input
                      type="text"
                      value={bannerForm.tagline}
                      onChange={(e) => setBannerForm({ ...bannerForm, tagline: e.target.value })}
                      placeholder="Ex: Conheça os pratos premiados com entrega grátis em toda a região"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Link de Destino
                    </label>
                    <input
                      type="text"
                      value={bannerForm.linkUrl}
                      onChange={(e) => setBannerForm({ ...bannerForm, linkUrl: e.target.value })}
                      placeholder="Ex: #lojas, #produtos, #planos ou https://..."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <ImageUploadField
                    value={bannerForm.imageUrl}
                    onChange={(url) => setBannerForm({ ...bannerForm, imageUrl: url })}
                    label="Imagem de Fundo do Banner Publicitário"
                    helpText="Envie um arquivo de imagem em formato panorâmico (1200x300px recomendado), faça upload do computador ou selecione um modelo pronto."
                    presetSamples={[
                      { label: 'Gastronomia', url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&h=300&fit=crop&q=80' },
                      { label: 'Tecnologia', url: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200&h=300&fit=crop&q=80' },
                      { label: 'Comércio & Serviços', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&h=300&fit=crop&q=80' },
                      { label: 'Moda & Vendas', url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=300&fit=crop&q=80' },
                    ]}
                    aspectRatio="banner"
                    required
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    {editingBannerId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    <span>{editingBannerId ? 'Atualizar Banner' : 'Salvar e Ativar Banner'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* List of Registered Banners */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Banners Publicitários Cadastrados ({banners.length})
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {banners.map((b) => (
                  <div
                    key={b.id}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      {/* Image Preview */}
                      <div className="relative h-24 rounded-xl overflow-hidden mb-3 bg-slate-950">
                        <img
                          src={b.imageUrl}
                          alt={b.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                        <span className="absolute top-2 left-2 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-orange-600 text-white">
                          {b.position === 'top' ? 'Topo Home' : b.position === 'bottom' ? 'Rodapé Home' : 'Rotativo Páginas'}
                        </span>
                        <span className="absolute bottom-2 left-2 text-xs font-bold text-white drop-shadow-sm truncate max-w-[80%]">
                          {b.title}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-bold text-slate-900 dark:text-white">{b.advertiserName}</span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>Cidade: {b.cityId === 'all' ? 'Todas' : cities.find(c => c.id === b.cityId)?.name || b.cityId}</span>
                        <span>{b.clicksCount || 0} cliques</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleBannerStatus(b.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                          b.isActive
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                        }`}
                      >
                        {b.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        <span>{b.isActive ? 'Ativo' : 'Pausado'}</span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBannerId(b.id);
                            setBannerForm({
                              title: b.title,
                              tagline: b.tagline || '',
                              position: b.position,
                              imageUrl: b.imageUrl,
                              linkUrl: b.linkUrl || '#produtos',
                              advertiserName: b.advertiserName,
                              cityId: b.cityId || 'all',
                              isActive: b.isActive,
                              badgeText: b.badgeText || 'Patrocinador Oficial',
                            });
                            bannerFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900 text-blue-700 dark:text-blue-300 font-bold text-xs transition cursor-pointer"
                          title="Editar banner"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Editar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setPendingConfirm({
                              title: 'Excluir Banner',
                              message: `Tem certeza que deseja excluir o banner publicitário "${b.title}"?`,
                              confirmLabel: 'Excluir Banner',
                              variant: 'danger',
                              onConfirm: () => {
                                deleteBanner(b.id);
                                if (editingBannerId === b.id) {
                                  resetBannerForm();
                                }
                                showAdminToast(`Banner "${b.title}" excluído com sucesso!`);
                              },
                            })
                          }
                          className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition cursor-pointer"
                          title="Excluir banner"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Google AdSense & Scripts Option (Disabled by default until activated) */}
            <form
              onSubmit={handleSaveAdSense}
              className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center shrink-0">
                    <Code2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        Google AdSense &amp; Scripts de Anúncios
                      </h4>
                      <span
                        className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          adSenseForm.enabled
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {adSenseForm.enabled ? 'Ativado' : 'Desativado (Reserva)'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Deixe seus scripts e blocos do Google AdSense configurados aqui. Enquanto estiver desativado, nenhum anúncio automático será exibido nos banners.
                    </p>
                  </div>
                </div>

                <label className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={adSenseForm.enabled}
                    onChange={(e) => {
                      setAdSenseForm((prev) => ({ ...prev, enabled: e.target.checked }));
                      setAdSenseUnsaved(true);
                    }}
                    className="w-4 h-4 accent-blue-600 rounded"
                  />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    Ativar AdSense no Portal
                  </span>
                </label>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    ID do Editor AdSense (Publisher ID)
                  </label>
                  <input
                    type="text"
                    value={adSenseForm.publisherId}
                    onChange={(e) => {
                      setAdSenseForm((prev) => ({ ...prev, publisherId: e.target.value }));
                      setAdSenseUnsaved(true);
                    }}
                    placeholder="Ex: ca-pub-1234567890123456"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Preenchido automaticamente se você colar o script completo ao lado.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Script Global do Google AdSense (&lt;head&gt;)
                  </label>
                  <textarea
                    rows={3}
                    value={adSenseForm.scriptCode}
                    onChange={(e) => {
                      const val = e.target.value;
                      const detectedPub = extractAdSensePublisherId(val);
                      setAdSenseForm((prev) => ({
                        ...prev,
                        scriptCode: val,
                        publisherId: detectedPub || prev.publisherId,
                      }));
                      setAdSenseUnsaved(true);
                    }}
                    placeholder={'<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-..." crossorigin="anonymous"></script>'}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Bloco Topo da Home (Slot ID ou &lt;ins&gt;)
                  </label>
                  <input
                    type="text"
                    value={adSenseForm.topSlotId}
                    onChange={(e) => {
                      const val = e.target.value;
                      const parsed = extractAdSenseSlotId(val);
                      setAdSenseForm((prev) => ({
                        ...prev,
                        topSlotId: parsed || val,
                        topSlotHtml: val.includes('<ins') ? val : prev.topSlotHtml,
                      }));
                      setAdSenseUnsaved(true);
                    }}
                    placeholder="Ex: 1234567890"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Bloco Rodapé da Home (Slot ID ou &lt;ins&gt;)
                  </label>
                  <input
                    type="text"
                    value={adSenseForm.bottomSlotId}
                    onChange={(e) => {
                      const val = e.target.value;
                      const parsed = extractAdSenseSlotId(val);
                      setAdSenseForm((prev) => ({
                        ...prev,
                        bottomSlotId: parsed || val,
                        bottomSlotHtml: val.includes('<ins') ? val : prev.bottomSlotHtml,
                      }));
                      setAdSenseUnsaved(true);
                    }}
                    placeholder="Ex: 2345678901"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Bloco Topo Rotativo (Slot ID ou &lt;ins&gt;)
                  </label>
                  <input
                    type="text"
                    value={adSenseForm.rotatingHeaderSlotId}
                    onChange={(e) => {
                      const val = e.target.value;
                      const parsed = extractAdSenseSlotId(val);
                      setAdSenseForm((prev) => ({
                        ...prev,
                        rotatingHeaderSlotId: parsed || val,
                        rotatingHeaderSlotHtml: val.includes('<ins') ? val : prev.rotatingHeaderSlotHtml,
                      }));
                      setAdSenseUnsaved(true);
                    }}
                    placeholder="Ex: 3456789012"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Os blocos do AdSense aparecem automaticamente nos espaços sem banner patrocinado ativo quando a chave estiver ligada.
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetAdSenseConfig();
                      showAdminToast('Configurações do Google AdSense limpas e desativadas.');
                    }}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                  >
                    Limpar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>{adSenseUnsaved ? 'Salvar Script AdSense *' : 'Salvar Script AdSense'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* TAB: PAGAMENTOS (MERCADO PAGO) */}
        {activeTab === 'payments' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display">
                    Integração com Mercado Pago (Planos & Assinaturas)
                  </h4>
                  <span
                    className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                      !mpForm.enabled
                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        : mpForm.environment === 'production'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {!mpForm.enabled
                      ? 'Desativado'
                      : mpForm.environment === 'production'
                      ? 'Produção (Ao Vivo)'
                      : 'Sandbox (Testes)'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Configure as chaves da sua conta Mercado Pago para receber pagamentos de planos das lojas via PIX com QR Code dinâmico e Cartão de Crédito.
                </p>
              </div>

              {/* Botão de Testar Conexão Rápido */}
              <button
                type="button"
                onClick={handleTestMercadoPagoConnection}
                disabled={isTestingConnection}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 hover:bg-sky-100 text-xs font-bold transition cursor-pointer shadow-2xs shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isTestingConnection ? 'animate-spin' : ''}`} />
                <span>{isTestingConnection ? 'Testando Conexão...' : 'Testar Conexão'}</span>
              </button>
            </div>

            {/* Test Connection Alert Banner */}
            {connectionTestResult.status === 'success' && (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-2xl flex items-start gap-3 text-xs text-emerald-800 dark:text-emerald-200 animate-fade-in shadow-2xs">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-bold">Conexão Estabelecida com Sucesso!</strong>
                  <span>{connectionTestResult.message}</span>
                </div>
              </div>
            )}

            {connectionTestResult.status === 'error' && (
              <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 rounded-2xl flex items-start gap-3 text-xs text-red-800 dark:text-red-200 animate-fade-in shadow-2xs">
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-bold">Falha no Teste de Conexão</strong>
                  <span>{connectionTestResult.message}</span>
                </div>
              </div>
            )}

            {/* Formulário de Configuração das Chaves */}
            <form onSubmit={handleSaveMercadoPagoConfig} className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <Key className="w-5 h-5 text-sky-600" />
                  <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                    Credenciais da API do Mercado Pago
                  </h5>
                </div>

                {/* Switch Ativar / Desativar */}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mpForm.enabled}
                    onChange={(e) => setMpForm({ ...mpForm, enabled: e.target.checked })}
                    className="w-4 h-4 accent-blue-600 cursor-pointer rounded"
                  />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Habilitar Pagamentos
                  </span>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Ambiente */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Ambiente de Execução *
                  </label>
                  <select
                    value={mpForm.environment}
                    onChange={(e) => setMpForm({ ...mpForm, environment: e.target.value as 'sandbox' | 'production' })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white outline-none cursor-pointer focus:ring-2 focus:ring-blue-500 font-semibold"
                  >
                    <option value="sandbox">Sandbox (Modo de Teste / Simulação sem cobrança real)</option>
                    <option value="production">Produção (Modo Real / Recebimento Oficial)</option>
                  </select>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Em Sandbox você pode testar todo o fluxo do PIX e Cartão sem movimentar dinheiro real.
                  </span>
                </div>

                {/* Nome na Fatura */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Nome na Fatura do Cartão (Statement Descriptor)
                  </label>
                  <input
                    type="text"
                    maxLength={16}
                    value={mpForm.statementDescriptor}
                    onChange={(e) => setMpForm({ ...mpForm, statementDescriptor: e.target.value.toUpperCase() })}
                    placeholder="ACHENACIDADE"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm font-mono text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 uppercase"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Texto curto de até 16 caracteres que aparece no extrato bancário do lojista.
                  </span>
                </div>

                {/* Public Key */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Public Key (Chave Pública) *
                  </label>
                  <div className="relative">
                    <Key className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={mpForm.publicKey}
                      onChange={(e) => setMpForm({ ...mpForm, publicKey: e.target.value.trim() })}
                      placeholder="Ex: TEST-b8830182-1209-42b7-... ou APP_USR-..."
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Utilizada no checkout do frontend para tokenização segura do cartão.
                  </span>
                </div>

                {/* Access Token */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Access Token (Token de Acesso Privado) *
                    </label>
                    {mpServerMeta.hasAccessToken && (
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        Salvo: {mpServerMeta.accessTokenMasked || 'Configurado no servidor'}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type={showAccessToken ? 'text' : 'password'}
                      required={!mpServerMeta.hasAccessToken}
                      value={mpForm.accessToken}
                      onChange={(e) => setMpForm({ ...mpForm, accessToken: e.target.value.trim() })}
                      placeholder={
                        mpServerMeta.hasAccessToken
                          ? 'Deixe em branco para manter o token atual ou cole um novo'
                          : 'Ex: TEST-192837465012-... ou APP_USR-...'
                      }
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAccessToken(!showAccessToken)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition"
                      title={showAccessToken ? 'Ocultar token' : 'Revelar token'}
                    >
                      {showAccessToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Token secreto mantido apenas no servidor para gerar QR Code PIX oficial e validar pagamentos.
                  </span>
                </div>

                {/* Chave PIX Padrão */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Chave PIX Principal da Plataforma (Referência / Fallback Sandbox)
                  </label>
                  <div className="relative">
                    <QrCode className="w-4 h-4 absolute left-3 top-3 text-emerald-600" />
                    <input
                      type="text"
                      value={mpForm.pixKey}
                      onChange={(e) => setMpForm({ ...mpForm, pixKey: e.target.value.trim() })}
                      placeholder="Ex: financeiro@achenacidade.com.br ou 12.345.678/0001-90"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Em Produção, o PIX é gerado diretamente na API do Mercado Pago (certifique-se de ter uma chave PIX ativa cadastrada dentro do app Mercado Pago).
                  </span>
                </div>

                {/* Webhook URL */}
                <div className="md:col-span-2 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="text-xs">
                    <strong className="text-slate-800 dark:text-slate-200 block">
                      URL de Webhook (Notificações Instantâneas MP)
                    </strong>
                    <span className="font-mono text-[11px] text-slate-500 break-all">
                      {typeof window !== 'undefined' ? `${window.location.origin}/api/webhooks/mercadopago` : '/api/webhooks/mercadopago'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        'mp-webhook',
                        typeof window !== 'undefined' ? `${window.location.origin}/api/webhooks/mercadopago` : '/api/webhooks/mercadopago'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-bold cursor-pointer shrink-0"
                  >
                    {copiedKey === 'mp-webhook' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'mp-webhook' ? 'Copiado' : 'Copiar Webhook'}</span>
                  </button>
                </div>
              </div>

              {/* Botões do Formulário */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <span className="text-xs text-slate-500">
                  Clique em Salvar e depois em Testar Conexão para validar suas credenciais ao vivo no Mercado Pago.
                </span>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition flex items-center gap-2 cursor-pointer shrink-0"
                >
                  <Check className="w-4 h-4" />
                  <span>Salvar Configurações do Mercado Pago</span>
                </button>
              </div>
            </form>

            {/* Guia Passo a Passo: Como obter chaves */}
            <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-sky-600" />
                <h5 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Como obter suas credenciais no Mercado Pago Developers:
                </h5>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
                <div className="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 font-black flex items-center justify-center text-[11px]">
                    1
                  </span>
                  <strong className="block text-slate-900 dark:text-white">Acesse o Portal</strong>
                  <p className="text-slate-500 text-[11px]">
                    Entre em <strong>mercadopago.com.br/developers</strong> e faça login com sua conta Mercado Pago / Mercado Livre.
                  </p>
                </div>

                <div className="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 font-black flex items-center justify-center text-[11px]">
                    2
                  </span>
                  <strong className="block text-slate-900 dark:text-white">Crie a Aplicação</strong>
                  <p className="text-slate-500 text-[11px]">
                    Acesse <em>Suas integrações</em> e clique em <em>Criar aplicação</em> (ex: <em>Achenacidade Planos</em>).
                  </p>
                </div>

                <div className="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 font-black flex items-center justify-center text-[11px]">
                    3
                  </span>
                  <strong className="block text-slate-900 dark:text-white">Copie as Chaves</strong>
                  <p className="text-slate-500 text-[11px]">
                    Copie a <strong>Public Key</strong> e o <strong>Access Token</strong> (seja de Teste/Sandbox ou Produção).
                  </p>
                </div>

                <div className="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 font-black flex items-center justify-center text-[11px]">
                    4
                  </span>
                  <strong className="block text-slate-900 dark:text-white">Cole e Salve</strong>
                  <p className="text-slate-500 text-[11px]">
                    Cole nos campos acima, clique em <strong>Testar Conexão</strong> e depois em <strong>Salvar</strong>. Pronto!
                  </p>
                </div>
              </div>
            </div>

            {/* Histórico de Transações de Pagamento */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h5 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Histórico de Transações Mercado Pago</span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-black bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                      {paymentTransactions.length}
                    </span>
                  </h5>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Registro de pagamentos de assinaturas realizados pelos lojistas via PIX e Cartão de Crédito.
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-[11px] text-slate-400 block font-medium">Total Arrecadado:</span>
                  <span className="text-sm sm:text-base font-black font-mono text-emerald-600 dark:text-emerald-400">
                    R$ {paymentTransactions.reduce((acc, t) => acc + (t.status === 'approved' ? t.amount : 0), 0).toFixed(2).replace('.', ',')}
                  </span>
                </div>
              </div>

              <AdminTableColumnPicker
                columns={ADMIN_TRANSACTION_COLUMNS}
                visibleMap={txCols.visibleMap}
                onToggle={txCols.toggleColumn}
                onReset={txCols.resetColumns}
              />

              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="p-3">Empresa</th>
                      {txCols.isVisible('plan') && <th className="p-3">Plano</th>}
                      {txCols.isVisible('method') && <th className="p-3">Método</th>}
                      {txCols.isVisible('amount') && <th className="p-3">Valor</th>}
                      {txCols.isVisible('status') && <th className="p-3 text-right">Status</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {paymentTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="p-3 font-bold text-slate-900 dark:text-white">
                          {tx.businessName}
                        </td>
                        {txCols.isVisible('plan') && (
                          <td className="p-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 font-bold text-[11px]">
                                {tx.planName}
                              </span>
                              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                {BILLING_CYCLE_META[tx.billingCycle || 'monthly'].shortLabel}
                                {tx.discountPercent && tx.discountPercent > 0 ? ` (-${tx.discountPercent}%)` : ''}
                              </span>
                            </div>
                          </td>
                        )}
                        {txCols.isVisible('method') && (
                          <td className="p-3">
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                              {tx.paymentMethod === 'pix' ? (
                                <>
                                  <QrCode className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>PIX</span>
                                </>
                              ) : (
                                <>
                                  <CreditCard className="w-3.5 h-3.5 text-blue-600" />
                                  <span>
                                    Cartão ({tx.cardBrand || 'Crédito'}
                                    {tx.installments && tx.installments > 1 ? ` · ${tx.installments}x` : ''})
                                  </span>
                                </>
                              )}
                            </span>
                          </td>
                        )}
                        {txCols.isVisible('amount') && (
                          <td className="p-3 font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                            {formatBRL(tx.amount)}
                          </td>
                        )}
                        {txCols.isVisible('status') && (
                          <td className="p-3 text-right">
                            {tx.status === 'approved' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                <Check className="w-3 h-3 text-emerald-600" /> Aprovado
                              </span>
                            ) : tx.status === 'rejected' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                                Recusado
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                                Pendente
                              </span>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>

                {paymentTransactions.length === 0 && (
                  <div className="p-8 text-center text-slate-500 dark:text-slate-400 text-xs">
                    Nenhum pagamento registrado até o momento.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB: GOOGLE MAPS IMPORTER */}
        {activeTab === 'google_maps' && (
          <AdminGoogleMapsTab
            onNotify={(msg) => showAdminToast(msg)}
            onPendingCountChange={setPendingMapsDraftsCount}
          />
        )}

        {/* TAB: GOOGLE MAPS RASCUNHOS PAGINADOS */}
        {activeTab === 'google_maps_drafts' && (
          <AdminGoogleMapsDraftsTab
            onNotify={(msg) => showAdminToast(msg)}
            onPendingCountChange={setPendingMapsDraftsCount}
            onNavigateToImporter={() => setActiveTab('google_maps')}
          />
        )}

        {/* TAB: CRIATIVOS INSTAGRAM & STORIES */}
        {activeTab === 'creatives' && <SocialCreativesStudio />}

        {/* TAB: PÁGINA DE BIO DO INSTAGRAM */}
        {activeTab === 'bio_page' && (
          <AdminBioPageTab onNotify={(msg) => showAdminToast(msg)} />
        )}

        {/* TAB: TEMA */}
        {activeTab === 'theme' && (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Identidade Visual e Cores da Marca (achenacidade)
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Selecione uma paleta pré-definida ou personalize as cores primárias e de destaque da plataforma.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {themesList.map((th, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setAdminTheme(th);
                    showAdminToast(`Paleta "${th.themeName}" aplicada em toda a plataforma!`);
                  }}
                  className={`p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                    adminTheme.themeName === th.themeName
                      ? 'border-blue-600 bg-blue-50/40 dark:bg-blue-950/30 ring-2 ring-blue-500/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white">{th.themeName}</h5>
                    <div className="mt-2 flex items-center gap-2">
                      <div
                        className="w-5 h-5 rounded-full shadow-xs border border-black/10"
                        style={{ backgroundColor: th.primaryColor }}
                        title={`Primária: ${th.primaryColor}`}
                      />
                      <div
                        className="w-5 h-5 rounded-full shadow-xs border border-black/10"
                        style={{ backgroundColor: th.primaryHover }}
                        title={`Hover: ${th.primaryHover}`}
                      />
                      <div
                        className="w-5 h-5 rounded-full shadow-xs border border-black/10"
                        style={{ backgroundColor: th.accentColor }}
                        title={`Acento: ${th.accentColor}`}
                      />
                      <span className="text-[11px] text-slate-500 font-mono">
                        {th.primaryColor} / {th.accentColor}
                      </span>
                    </div>
                  </div>

                  {adminTheme.themeName === th.themeName && (
                    <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: E-MAILS & SMTP */}
        {activeTab === 'emails' && <AdminEmailTab />}

        {/* TAB: LANÇAMENTO & MANUTENÇÃO */}
        {activeTab === 'sitemode' && <AdminSiteModeTab />}

        {/* TAB: LOGIN, SESSÃO & SEGURANÇA */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-400 mb-1">
                  <Lock className="w-4 h-4" />
                  <span>Autenticação & Controle de Sessão no Banco de Dados</span>
                </div>
                <h3 className="text-lg font-black font-display">
                  Regras de Login, Tempo de Expiração e Senha Master
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Usuário autenticado: <strong className="text-white">{authSession.email}</strong> · Sessões registradas na tabela <code className="font-mono text-orange-300">auth_sessions</code>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  void renewSession().then((res) => {
                    if (res.success) showAdminToast('Sessão renovada com novo prazo de expiração!');
                  });
                }}
                className="px-4 py-2.5 rounded-xl bg-white text-slate-900 font-extrabold text-xs hover:bg-blue-50 transition flex items-center gap-2 cursor-pointer shrink-0"
              >
                <RefreshCw className="w-4 h-4 text-blue-600" />
                <span>Renovar Sessão Atual</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Session Duration Settings */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const adminMins = Math.max(5, Math.min(43200, Number(sessionDurationForm.adminMinutes) || 480));
                  const bizMins = Math.max(5, Math.min(43200, Number(sessionDurationForm.businessMinutes) || 1440));
                  updateSessionConfig({
                    adminSessionDurationMinutes: adminMins,
                    businessSessionDurationMinutes: bizMins,
                  });
                  showAdminToast('Tempos de expiração das sessões salvos no banco de dados!');
                }}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4"
              >
                <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Tempo de Expiração das Sessões (Minutos)
                  </h4>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Sessão do Administrador (minutos)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={43200}
                    required
                    value={sessionDurationForm.adminMinutes}
                    onChange={(e) =>
                      setSessionDurationForm({ ...sessionDurationForm, adminMinutes: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono text-slate-900 dark:text-white"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {[
                      { label: '30 min', val: 30 },
                      { label: '2 horas', val: 120 },
                      { label: '8 horas (Padrão)', val: 480 },
                      { label: '24 horas', val: 1440 },
                    ].map((preset) => (
                      <button
                        key={preset.val}
                        type="button"
                        onClick={() =>
                          setSessionDurationForm({ ...sessionDurationForm, adminMinutes: preset.val })
                        }
                        className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Sessão do Lojista / Empresas (minutos)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={43200}
                    required
                    value={sessionDurationForm.businessMinutes}
                    onChange={(e) =>
                      setSessionDurationForm({ ...sessionDurationForm, businessMinutes: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono text-slate-900 dark:text-white"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {[
                      { label: '2 horas', val: 120 },
                      { label: '12 horas', val: 720 },
                      { label: '24 horas (Padrão)', val: 1440 },
                      { label: '7 dias', val: 10080 },
                    ].map((preset) => (
                      <button
                        key={preset.val}
                        type="button"
                        onClick={() =>
                          setSessionDurationForm({ ...sessionDurationForm, businessMinutes: preset.val })
                        }
                        className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition cursor-pointer"
                >
                  Salvar Regras de Tempo de Sessão
                </button>
              </form>

              {/* Change Admin Master Password */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setAdminPwdFeedback(null);

                  if (adminPwdForm.newPassword.length < 6) {
                    setAdminPwdFeedback({
                      type: 'error',
                      text: 'A nova senha deve ter no mínimo 6 caracteres.',
                    });
                    return;
                  }
                  if (adminPwdForm.newPassword !== adminPwdForm.confirmPassword) {
                    setAdminPwdFeedback({
                      type: 'error',
                      text: 'A confirmação não confere com a nova senha.',
                    });
                    return;
                  }
                  if (!authSession.token) {
                    setAdminPwdFeedback({
                      type: 'error',
                      text: 'Token de sessão ausente. Faça login novamente.',
                    });
                    return;
                  }

                  setIsSavingAdminPwd(true);
                  const res = await changeAdminPasswordViaApi({
                    token: authSession.token,
                    currentPassword: adminPwdForm.currentPassword,
                    newPassword: adminPwdForm.newPassword,
                  });
                  setIsSavingAdminPwd(false);

                  if (res.success) {
                    setAdminPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                    setAdminPwdFeedback({
                      type: 'success',
                      text: 'Senha do Administrador atualizada e criptografada no MySQL!',
                    });
                    showAdminToast('Senha do Administrador atualizada com sucesso!');
                  } else {
                    setAdminPwdFeedback({
                      type: 'error',
                      text: res.error || 'Falha ao alterar a senha.',
                    });
                  }
                }}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Key className="w-4 h-4 text-orange-600" />
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Alterar Senha do Administrador Master
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAdminPwds((p) => !p)}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 flex items-center gap-1 cursor-pointer"
                  >
                    {showAdminPwds ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showAdminPwds ? 'Ocultar' : 'Mostrar'}</span>
                  </button>
                </div>

                {adminPwdFeedback && (
                  <div
                    className={`p-3 rounded-xl text-xs font-semibold border ${
                      adminPwdFeedback.type === 'success'
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                        : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {adminPwdFeedback.text}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Senha Atual *
                  </label>
                  <input
                    type={showAdminPwds ? 'text' : 'password'}
                    required
                    value={adminPwdForm.currentPassword}
                    onChange={(e) => setAdminPwdForm({ ...adminPwdForm, currentPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Nova Senha (mínimo 6 caracteres) *
                  </label>
                  <input
                    type={showAdminPwds ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={adminPwdForm.newPassword}
                    onChange={(e) => setAdminPwdForm({ ...adminPwdForm, newPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Confirmar Nova Senha *
                  </label>
                  <input
                    type={showAdminPwds ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={adminPwdForm.confirmPassword}
                    onChange={(e) => setAdminPwdForm({ ...adminPwdForm, confirmPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSavingAdminPwd}
                  className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition cursor-pointer disabled:opacity-60"
                >
                  {isSavingAdminPwd ? 'Atualizando...' : 'Atualizar Senha do Administrador'}
                </button>
              </form>
            </div>

            {/* Active Security Rules Summary */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Regras de Segurança Ativas no Sistema</span>
              </h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong>Criptografia de senhas:</strong> todas as senhas de administradores (<code className="font-mono">admin_users</code>) e lojas (<code className="font-mono">businesses.password</code>) são armazenadas com <code className="font-mono">scrypt</code> + salt aleatório e nunca são retornadas nas APIs públicas.
                </li>
                <li>
                  <strong>Zero login automático:</strong> atalhos de 1 clique e seletores automáticos de acesso foram removidos. O acesso exige e-mail e senha válidos.
                </li>
                <li>
                  <strong>Controle de sessão no banco:</strong> tokens aleatórios de 256 bits são validados e renovados na tabela <code className="font-mono">auth_sessions</code>, com expiração automática e revogação ao sair.
                </li>
                <li>
                  <strong>Proteção contra força bruta:</strong> bloqueio automático temporário após 8 tentativas inválidas consecutivas dentro de 15 minutos.
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* TAB: CONFIGURAÇÕES GERAIS, WHATSAPP, REDES SOCIAIS & SEO */}
        {activeTab === 'general_seo' && (
          <AdminGeneralSettingsTab onNotify={(msg) => showAdminToast(msg)} />
        )}

        {/* TAB: BANCO DE DADOS MYSQL */}
        {activeTab === 'database' && (
          <AdminDatabaseTab onNotify={(msg) => showAdminToast(msg)} />
        )}

        {/* TAB: HOSTGATOR */}
        {activeTab === 'hostgator' && (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-600 to-red-600 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-200 mb-1">
                  <Server className="w-4 h-4" />
                  <span>Gerador & Exportador HostGator</span>
                </div>
                <h3 className="text-lg font-black font-display">
                  Deploy Completo em PHP 8.x & MySQL para HostGator (cPanel)
                </h3>
                <p className="text-xs text-white/90 max-w-xl mt-1">
                  Baixe os scripts PHP com conexão PDO segura, o arquivo schema.sql completo para importar no phpMyAdmin e o passo a passo de configuração.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    downloadFile('schema.sql', hgPackage.schemaSql, 'application/sql');
                    downloadFile('config.php', hgPackage.configPhp, 'application/x-httpd-php');
                    downloadFile('api.php', hgPackage.apiPhp, 'application/x-httpd-php');
                    downloadFile('export_sql.php', hgPackage.exportSqlPhp, 'application/x-httpd-php');
                    downloadFile('.htaccess', hgPackage.htaccess, 'text/plain');
                    downloadFile('INSTRUCOES_HOSTGATOR.txt', hgPackage.instructionsTxt, 'text/plain');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white text-slate-900 font-extrabold text-xs shadow-md hover:bg-slate-100 transition flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Download className="w-4 h-4 text-orange-600" />
                  <span>Baixar Todos os Arquivos (PHP + SQL)</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
              {[
                { id: 'instructions', label: '1. Manual cPanel HostGator' },
                { id: 'sql', label: '2. schema.sql (DDL + Dados)' },
                { id: 'config', label: '3. config.php (PDO)' },
                { id: 'api', label: '4. api.php (REST)' },
                { id: 'export_sql', label: '5. export_sql.php (Exportador SQL)' },
                { id: 'htaccess', label: '6. .htaccess' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setHgTab(item.id as typeof hgTab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    hgTab === item.id
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="relative rounded-2xl bg-slate-950 text-slate-200 p-4 font-mono text-xs overflow-x-auto border border-slate-800 max-h-96">
              <div className="absolute top-3 right-3 flex items-center gap-2">
                <button
                  onClick={() => {
                    let content = '';
                    let filename = '';
                    if (hgTab === 'sql') { content = hgPackage.schemaSql; filename = 'schema.sql'; }
                    else if (hgTab === 'config') { content = hgPackage.configPhp; filename = 'config.php'; }
                    else if (hgTab === 'api') { content = hgPackage.apiPhp; filename = 'api.php'; }
                    else if (hgTab === 'export_sql') { content = hgPackage.exportSqlPhp; filename = 'export_sql.php'; }
                    else if (hgTab === 'htaccess') { content = hgPackage.htaccess; filename = '.htaccess'; }
                    else { content = hgPackage.instructionsTxt; filename = 'INSTRUCOES_HOSTGATOR.txt'; }
                    
                    downloadFile(filename, content);
                  }}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-white text-[11px] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Baixar Arquivo</span>
                </button>

                <button
                  onClick={() => {
                    let content = '';
                    if (hgTab === 'sql') content = hgPackage.schemaSql;
                    else if (hgTab === 'config') content = hgPackage.configPhp;
                    else if (hgTab === 'api') content = hgPackage.apiPhp;
                    else if (hgTab === 'export_sql') content = hgPackage.exportSqlPhp;
                    else if (hgTab === 'htaccess') content = hgPackage.htaccess;
                    else content = hgPackage.instructionsTxt;
                    handleCopy(hgTab, content);
                  }}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-[11px] cursor-pointer"
                >
                  {copiedKey === hgTab ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === hgTab ? 'Copiado!' : 'Copiar Código'}</span>
                </button>
              </div>

              <pre className="pr-36">
                {hgTab === 'sql' && hgPackage.schemaSql}
                {hgTab === 'config' && hgPackage.configPhp}
                {hgTab === 'api' && hgPackage.apiPhp}
                {hgTab === 'export_sql' && hgPackage.exportSqlPhp}
                {hgTab === 'htaccess' && hgPackage.htaccess}
                {hgTab === 'instructions' && hgPackage.instructionsTxt}
              </pre>
            </div>
          </div>
        )}

      </main>
            </div>
          </>
        );
      })()}

      {/* Modal de Edição Completa da Loja pelo Administrador */}
      {editingBusiness && (
        <AdminBusinessEditModal
          isOpen={!!editingBusiness}
          onClose={() => {
            setEditingBusiness(null);
            setEditingBusinessTab('geral');
          }}
          business={editingBusiness}
          initialTab={editingBusinessTab}
          onSave={(businessId, updates) => {
            updateBusiness(businessId, updates);
            showAdminToast(`Dados da loja "${updates.name || editingBusiness.name}" foram atualizados com sucesso!`);
          }}
          cities={cities}
          categories={categories}
          plans={plans}
        />
      )}

      {/* Menu de Ações Mobile (3 Pontos) para Empresas */}
      {mobileBizMenu && (
        <div
          className="fixed inset-0 z-[65] md:hidden bg-black/25 backdrop-blur-[1px]"
          onClick={() => setMobileBizMenu(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              right: mobileBizMenu.right,
              ...(mobileBizMenu.openUpward
                ? { bottom: mobileBizMenu.bottom }
                : { top: mobileBizMenu.top }),
            }}
            className="fixed w-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
          >
            <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800">
              <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                {mobileBizMenu.business.name}
              </div>
              {mobileBizMenu.business.whatsapp && (
                <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  WhatsApp: {mobileBizMenu.business.whatsapp}
                </div>
              )}
            </div>

            <div className="p-2 space-y-1">
              {/* Primary Action: Convidar (WhatsApp) */}
              <button
                type="button"
                onClick={() => {
                  const target = mobileBizMenu.business;
                  setMobileBizMenu(null);
                  setInvitingBusiness(target);
                }}
                className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white text-xs font-extrabold shadow-xs transition cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Send className="w-4 h-4 shrink-0" />
                  <span>Convidar no WhatsApp</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold">
                  Principal
                </span>
              </button>

              {/* Share Business */}
              <button
                type="button"
                onClick={() => {
                  const target = mobileBizMenu.business;
                  const targetCity = cities.find((c) => c.id === target.cityId);
                  const targetCat = categories.find((cat) => cat.id === target.categoryId)?.name;
                  setMobileBizMenu(null);
                  void shareBusinessDirectly({
                    business: target,
                    city: targetCity,
                    categoryName: targetCat,
                  }).then((status) => {
                    if (status === 'unavailable') {
                      const shareData = buildBusinessShareData(target, targetCity, targetCat);
                      const text = `${shareData.businessName}\n${shareData.shortDescription}\n${shareData.publicUrl}`;
                      if (navigator.clipboard?.writeText) {
                        void navigator.clipboard.writeText(text);
                      }
                      showAdminToast('Nome, descrição e link copiados para compartilhar!');
                    }
                  });
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 transition cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Compartilhar empresa</span>
              </button>

              {/* Edit Business */}
              <button
                type="button"
                onClick={() => {
                  const target = mobileBizMenu.business;
                  setMobileBizMenu(null);
                  setEditingBusinessTab('geral');
                  setEditingBusiness(target);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 transition cursor-pointer"
              >
                <Edit2 className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>Editar</span>
              </button>

              {/* Deactivate / Activate Business */}
              <button
                type="button"
                onClick={() => {
                  const target = mobileBizMenu.business;
                  const isDeactivated = target.subscriptionStatus === 'cancelled';
                  const nextStatus = isDeactivated ? 'active' : 'cancelled';
                  setMobileBizMenu(null);
                  updateBusiness(target.id, { subscriptionStatus: nextStatus });
                  showAdminToast(
                    nextStatus === 'cancelled'
                      ? `Empresa "${target.name}" desativada e oculta do site.`
                      : `Empresa "${target.name}" reativada no site.`
                  );
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-amber-700 dark:text-amber-300 transition cursor-pointer"
              >
                {mobileBizMenu.business.subscriptionStatus === 'cancelled' ? (
                  <>
                    <Eye className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-emerald-700 dark:text-emerald-300">Ativar empresa</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-4 h-4 shrink-0" />
                    <span>Desativar empresa</span>
                  </>
                )}
              </button>

              {/* Delete Business */}
              <div className="pt-1 mt-1 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    const target = mobileBizMenu.business;
                    setMobileBizMenu(null);
                    setPendingConfirm({
                      title: 'Excluir Empresa',
                      message: `Remover empresa "${target.name}"? Todos os produtos e serviços vinculados a ela também serão excluídos permanentemente.`,
                      confirmLabel: 'Excluir Empresa',
                      variant: 'danger',
                      onConfirm: () => {
                        deleteBusiness(target.id);
                        showAdminToast(`Empresa "${target.name}" removida com sucesso.`);
                      },
                    });
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-bold text-red-600 dark:text-red-400 transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                  <span>Deletar</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Convite para Empresa Reivindicar Perfil */}
      <AdminBusinessInviteModal
        business={invitingBusiness}
        onClose={() => setInvitingBusiness(null)}
        onNotify={(msg) => showAdminToast(msg)}
      />

      {/* Modal de Confirmação Unificado (compatível com iFrame / Mobile / Desktop) */}
      <ConfirmModal
        isOpen={!!pendingConfirm}
        title={pendingConfirm?.title || ''}
        message={pendingConfirm?.message || ''}
        confirmLabel={pendingConfirm?.confirmLabel}
        variant={pendingConfirm?.variant || 'danger'}
        onConfirm={() => {
          pendingConfirm?.onConfirm();
        }}
        onCancel={() => setPendingConfirm(null)}
      />
    </div>
  );
};
