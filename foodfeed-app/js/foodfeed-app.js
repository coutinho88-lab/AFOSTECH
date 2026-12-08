/**
 * AFOSTECH Phone App Engine (Feed + Marketplace + Innovations + Theses + Portal + Profile)
 * Linked to the AFOSTECH SQLite Backend & DB with localStorage offline fallback.
 */

const AppState = {
  isBackendOnline: false,
  isInternetOnline: typeof navigator !== 'undefined' ? navigator.onLine !== false : true,
  apiBase: '',
  authToken: null,
  appUser: null,
  canAccessMemberSections: false,
  achievements: { universitiesCount: 7, scientistsCount: 23, prototypesCount: 8, patentsCount: 8 },
  notifications: { unreadMessagesCount: 0, savedPostsCount: 0, myPostsCount: 0 },
  currentTab: 'feed',
  portalSubtab: 'overview',
  // Feed
  feedPosts: [],
  selectedFeedTopic: 'all',
  selectedFeedMedia: 'all',
  feedSearchQuery: '',
  feedSortBy: 'recent',
  pendingFeedMediaDataUrl: '',
  pendingAuthAvatarDataUrl: '',
  pendingInnImageDataUrl: 'assets/spirocracker.svg',
  messages: [],
  // Shared AFOSTECH Data
  organization: {},
  universities: [],
  projects: [],
  theses: [],
  innovators: [],
  news: [],
  competitions: [],
  upvotedIds: new Set(),
  // Marketplace
  marketplaceOrders: [],
  cart: [],
  activeTryProjectId: null,
  activeTryTier: 'single',
  activeTryQty: 1,
  // Filters
  innovCat: 'all',
  profileAuthMode: 'signup',
  profileSubTab: 'edit',
  deferredInstallPrompt: null,
  isAppInstalled: false
};

const FEED_TOPICS = [
  { id: 'all', label: 'All Topics', icon: '🥑' },
  { id: 'saved', label: 'Saved', icon: '🔖' },
  { id: '#FoodChemistry', label: 'Food Chemistry', icon: '🧪' },
  { id: '#FoodSafetyTips', label: 'Food Safety', icon: '🛡️' },
  { id: '#FermentationTech', label: 'Fermentation', icon: '🌾' },
  { id: '#WasteUpcycling', label: 'Upcycling', icon: '♻️' },
  { id: '#AlternativeProtein', label: 'Alt Proteins', icon: '🦗' },
  { id: '#FoodProcessingTech', label: 'Processing', icon: '⚙️' },
  { id: '#KitchenScience', label: 'Kitchen Physics', icon: '🍳' },
  { id: '#ClinicalNutrition', label: 'Nutrition', icon: '🩺' }
];

const TAB_TITLES = {
  feed: 'Food Science Feed',
  marketplace: 'Product Marketplace',
  innovations: 'AFOSTECH Innovations',
  theses: 'Research Theses Hub',
  portal: 'AFOSTECH Consortium',
  profile: 'Account & Profile'
};

function isHttpOrigin() {
  return window.location.protocol === 'http:' || window.location.protocol === 'https:';
}

function resolveMediaUrl(url) {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  if (url.startsWith('/uploads/') && AppState.apiBase) return AppState.apiBase + url;
  return url;
}

async function detectBackendBase() {
  if (AppState.apiBase) return AppState.apiBase;

  let customBase = '';
  try {
    customBase = (localStorage.getItem('afostech_custom_api_base') || '').trim().replace(/\/+$/, '');
  } catch (e) {}

  const host = window.location.hostname;
  const hints = (typeof window !== 'undefined' && window.__AFOSTECH_DOWNLOAD_HINTS__) || null;
  const isLocalContext = !isHttpOrigin() || host === 'localhost' || host === '127.0.0.1' || /^192\.168\.|^10\./.test(host);

  const checkHealth = async (base) => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 700);
    try {
      const resp = await fetch(base + '/api/health', { signal: ctrl.signal });
      if (!resp.ok) throw new Error('bad status');
      const data = await resp.json();
      if (data && (data.ok === true || data.status === 'ok')) return base;
    } finally {
      clearTimeout(timer);
    }
    throw new Error('unavailable');
  };

  if (customBase) {
    try {
      const matched = await checkHealth(customBase);
      AppState.apiBase = matched;
      return matched;
    } catch (e) {}
  }

  if (isHttpOrigin()) {
    try {
      const same = await checkHealth('');
      if (same === '') return '';
    } catch (e) {}
  }

  if (!isLocalContext && !hints) return '';

  const candidates = [...new Set([
    ...((hints && Array.isArray(hints.candidates)) ? hints.candidates : []),
    'http://127.0.0.1:3001',
    'http://localhost:3001',
    'http://127.0.0.1:3000',
    'http://localhost:3000'
  ].filter(Boolean))];

  try {
    const winner = await Promise.any(candidates.map(checkHealth));
    AppState.apiBase = winner;
    return winner;
  } catch (e) {
    return '';
  }
}

function getMainPortalUrl() {
  if (AppState.apiBase) return AppState.apiBase + (AppState.apiBase.endsWith(':3000') ? '/index.html' : '/portal/');
  if (window.location.pathname.includes('/foodfeed-app')) return '../index.html';
  const hints = (typeof window !== 'undefined' && window.__AFOSTECH_DOWNLOAD_HINTS__) || null;
  if (!isHttpOrigin()) {
    if (hints && AppState.isInternetOnline && hints.portalWebUrl) return hints.portalWebUrl;
    return hints ? 'https://coutinho88-lab.github.io/AFOSTECH/' : '../AFOSTECH/index.html';
  }
  if (AppState.isBackendOnline || window.location.port === '3001') return '/portal/';
  return '../AFOSTECH/index.html';
}

function hasLocalFeedAppInstalledFlag() {
  try {
    if (localStorage.getItem('afostech_feed_app_installed') === '1') return true;
  } catch (e) {}
  return false;
}

function markFeedAppInstalledLocally() {
  try {
    localStorage.setItem('afostech_feed_app_installed', '1');
  } catch (e) {}
  const portalLink = document.getElementById('openMainPortalLink');
  if (portalLink) portalLink.href = getMainPortalNavUrl();
}

function getMainPortalNavUrl() {
  const base = getMainPortalUrl();
  if (!AppState.isAppInstalled && !hasLocalFeedAppInstalledFlag()) return base;
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}app_installed=1`;
}

function buildJoinAfostechUrl() {
  const baseUrl = getMainPortalUrl();
  const params = new URLSearchParams();
  params.set('action', 'register');
  params.set('fromApp', '1');
  if (AppState.isAppInstalled || hasLocalFeedAppInstalledFlag()) {
    params.set('app_installed', '1');
  }
  if (AppState.appUser) {
    const u = AppState.appUser;
    if (u.name) params.set('name', u.name);
    if (u.email) params.set('email', u.email);
    if (u.profession) params.set('profession', u.profession);
    if (u.phone) params.set('phone', u.phone);
    if (u.about) params.set('about', u.about);
    if (u.id) params.set('appAccountId', u.id);
    if (AppState.authToken) params.set('appToken', AppState.authToken);
    try {
      localStorage.setItem('afostech_pending_join_profile', JSON.stringify({
        name: u.name || '',
        email: u.email || '',
        profession: u.profession || '',
        phone: u.phone || '',
        about: u.about || '',
        appAccountId: u.id || ''
      }));
    } catch (e) {}
  }
  const sep = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${sep}${params.toString()}`;
}

function navigateToJoinAfostech(event) {
  if (event && event.preventDefault) event.preventDefault();
  window.location.href = buildJoinAfostechUrl();
}

async function apiRequest(url, options = {}) {
  const base = AppState.apiBase || '';
  const targetUrl = /^https?:\/\//i.test(url) ? url : (base + url);
  const headers = {
    'Content-Type': 'application/json',
    ...(AppState.authToken ? { Authorization: 'Bearer ' + AppState.authToken } : {}),
    ...(options.headers || {})
  };
  const resp = await fetch(targetUrl, { credentials: base ? 'include' : 'same-origin', ...options, headers });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const err = new Error(data.error || `Request failed (${resp.status})`);
    err.status = resp.status;
    throw err;
  }
  return data;
}

function escapeHtml(text) {
  if (text === null || text === undefined) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function showToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 3400);
}

function defaultCommercialForProject(p) {
  const originCountry = (p.universityName && p.universityName.includes('Makerere'))
    ? 'Uganda'
    : (p.universityName && p.universityName.includes('KNUST'))
      ? 'Ghana'
      : (p.universityName && p.universityName.includes('Ibadan'))
        ? 'Nigeria'
        : (p.universityName && p.universityName.includes('Stellenbosch'))
          ? 'South Africa'
          : 'Kenya';
  return {
    singleUnit: 'Single Prototype Pack (150g)',
    singlePriceUSD: 2.5,
    singlePriceFormatted: '$2.50',
    wholesaleUnit: 'Wholesale Carton (20 Units)',
    wholesalePriceUSD: 42,
    wholesalePriceFormatted: '$42.00',
    originCountry,
    originCity: originCountry === 'Kenya' ? 'Nairobi' : 'Campus Hub',
    leadTimeDays: '2 - 4 Days Domestic / 5 - 8 Days Regional',
    stockists: [
      {
        name: `${p.universityName || 'AFOSTECH'} Pilot Plant Outlet`,
        city: originCountry === 'Kenya' ? 'Nairobi' : 'Campus Center',
        country: originCountry,
        address: `Department of Food Science, ${p.universityName || 'Partner University'}`,
        phone: '+254 700 120 450',
        hours: 'Mon-Sat 8:00 AM - 5:00 PM',
        status: 'In Stock'
      }
    ]
  };
}

function normalizeProjectList(projects) {
  const fallbackCommercialMap = {};
  if (typeof MARKETPLACE_DATA !== 'undefined' && Array.isArray(MARKETPLACE_DATA.products)) {
    MARKETPLACE_DATA.products.forEach(mp => {
      if (mp && mp.id && mp.commercial) fallbackCommercialMap[mp.id] = mp.commercial;
    });
  }
  return (projects || []).map(p => ({
    ...p,
    commercial: p.commercial || fallbackCommercialMap[p.id] || defaultCommercialForProject(p)
  }));
}

// ============================================================================
// STARTUP & BOOTSTRAP
// ============================================================================
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const savedToken = localStorage.getItem('afostech_app_token') || localStorage.getItem('afostech_auth_token');
    if (savedToken) AppState.authToken = savedToken;
  } catch (e) {}

  const portalLink = document.getElementById('openMainPortalLink');
  if (portalLink) portalLink.href = getMainPortalNavUrl();

  registerServiceWorkerAndInstallHooks();
  loadMarketplaceCart();
  setupAppEventListeners();
  await bootstrapAppData();

  // Deep-link handling (?tab=marketplace&product=proj-1 or ?product=proj-1 or ?install=1)
  const params = new URLSearchParams(window.location.search);
  const requestedProduct = params.get('product');
  const requestedTab = params.get('tab') || (requestedProduct ? 'marketplace' : 'feed');

  if (TAB_TITLES[requestedTab]) {
    switchAppTab(requestedTab);
  } else {
    switchAppTab('feed');
  }

  if (requestedProduct && AppState.projects.some(p => p.id === requestedProduct)) {
    setTimeout(() => {
      const card = document.getElementById(`mkt-card-${requestedProduct}`);
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.style.boxShadow = '0 0 0 3px #10b981, 0 12px 26px rgba(5, 150, 105, 0.22)';
      }
      openTryProductModal(requestedProduct);
    }, 150);
  }

  if (params.get('install') === '1') {
    setTimeout(() => openDownloadAppModal(), 180);
  }
});

function isAfostechMember() {
  return Boolean(AppState.canAccessMemberSections || (AppState.appUser && AppState.appUser.canSubmitAFOSTECH));
}

function syncNavigationVisibility() {
  const member = isAfostechMember();
  const bnav = document.getElementById('appBottomNav');
  const bInn = document.getElementById('bnavInnovationsBtn');
  const bTh = document.getElementById('bnavThesesBtn');
  const drawerMember = document.getElementById('drawerMemberSections');
  const drawerJoin = document.getElementById('drawerJoinAfostechBtn');
  const portalTabs = document.getElementById('portalSubTabs');

  if (bInn) bInn.style.display = member ? 'flex' : 'none';
  if (bTh) bTh.style.display = member ? 'flex' : 'none';
  if (bnav) bnav.style.gridTemplateColumns = member ? 'repeat(5, 1fr)' : 'repeat(3, 1fr)';
  if (drawerMember) drawerMember.style.display = member ? 'block' : 'none';
  if (drawerJoin) drawerJoin.style.display = member ? 'none' : 'flex';
  if (portalTabs) portalTabs.style.display = member ? 'flex' : 'none';
}

async function bootstrapAppData() {
  await detectBackendBase();
  if (isHttpOrigin() || AppState.apiBase) {
    try {
      const data = await apiRequest('/api/app/bootstrap');
      AppState.isBackendOnline = true;
      AppState.appUser = data.appUser || null;
      AppState.canAccessMemberSections = Boolean(data.canAccessMemberSections || (data.appUser && data.appUser.canSubmitAFOSTECH));
      if (data.achievements) AppState.achievements = data.achievements;
      if (data.notifications) AppState.notifications = data.notifications;
      AppState.feedPosts = data.feedPosts || [];
      AppState.marketplaceOrders = data.marketplaceOrders || [];
      AppState.organization = data.organization || {};
      AppState.universities = data.universities || [];
      AppState.projects = normalizeProjectList(data.projects || []);
      AppState.theses = data.theses || [];
      AppState.innovators = data.innovators || [];
      AppState.news = data.news || [];
      AppState.competitions = data.competitions || [];
      AppState.upvotedIds = new Set(data.upvotedIds || []);
      AppState.messages = data.messages || [];
      const portalLink = document.getElementById('openMainPortalLink');
      if (portalLink) portalLink.href = getMainPortalNavUrl();
      await flushOfflineSyncQueue();
      syncAllUI();
      return;
    } catch (err) {
      console.warn('Backend unavailable, switching to local offline data:', err.message);
    }
  }

  // Static / offline fallback using bundled datasets + localStorage
  AppState.isBackendOnline = false;
  const fallbackAfo = typeof AFOSTECH_DATA !== 'undefined' ? AFOSTECH_DATA : {};
  const fallbackFeed = typeof FEED_DATA !== 'undefined' ? FEED_DATA : {};
  const fallbackMkt = typeof MARKETPLACE_DATA !== 'undefined' ? MARKETPLACE_DATA : {};

  AppState.organization = fallbackAfo.organization || {};
  AppState.universities = JSON.parse(JSON.stringify(fallbackAfo.universities || []));
  AppState.innovators = JSON.parse(JSON.stringify(fallbackAfo.innovators || []));
  AppState.news = JSON.parse(JSON.stringify(fallbackAfo.news || []));
  AppState.competitions = JSON.parse(JSON.stringify(fallbackAfo.competitions || []));

  try {
    const savedPosts = localStorage.getItem('afostech_feed_posts');
    AppState.feedPosts = savedPosts ? JSON.parse(savedPosts) : JSON.parse(JSON.stringify(fallbackFeed.feedPosts || []));
  } catch (e) {
    AppState.feedPosts = JSON.parse(JSON.stringify(fallbackFeed.feedPosts || []));
  }

  try {
    const savedProjs = localStorage.getItem('afostech_app_projects');
    AppState.projects = normalizeProjectList(savedProjs ? JSON.parse(savedProjs) : JSON.parse(JSON.stringify(fallbackAfo.projects || fallbackMkt.products || [])));
  } catch (e) {
    AppState.projects = normalizeProjectList(fallbackAfo.projects || fallbackMkt.products || []);
  }

  try {
    const savedTheses = localStorage.getItem('afostech_app_theses');
    AppState.theses = savedTheses ? JSON.parse(savedTheses) : JSON.parse(JSON.stringify(fallbackAfo.theses || []));
  } catch (e) {
    AppState.theses = JSON.parse(JSON.stringify(fallbackAfo.theses || []));
  }

  try {
    const savedOrders = localStorage.getItem('afostech_product_orders');
    AppState.marketplaceOrders = savedOrders ? JSON.parse(savedOrders) : JSON.parse(JSON.stringify(fallbackMkt.productOrders || []));
  } catch (e) {
    AppState.marketplaceOrders = JSON.parse(JSON.stringify(fallbackMkt.productOrders || []));
  }

  try {
    const activeEmail = localStorage.getItem('afostech_app_current_email');
    const allAccounts = JSON.parse(localStorage.getItem('afostech_app_accounts') || '[]');
    if (activeEmail) {
      const found = allAccounts.find(a => a.email.toLowerCase() === activeEmail.toLowerCase());
      if (found) AppState.appUser = enrichOfflineAppUser(found);
    }
  } catch (e) {}

  syncAllUI();
}

function enrichOfflineAppUser(acc) {
  if (!acc) return null;
  const linked = (AppState.innovators || []).find(i => i.email && i.email.toLowerCase() === acc.email.toLowerCase()) || null;
  return {
    ...acc,
    linkedAfostechUserId: linked ? linked.id : null,
    linkedAfostechUser: linked,
    isAFOSTECHLinked: Boolean(linked),
    canSubmitAFOSTECH: Boolean(linked)
  };
}

function saveOfflineStorage() {
  if (AppState.isBackendOnline) return;
  try {
    localStorage.setItem('afostech_feed_posts', JSON.stringify(AppState.feedPosts));
    localStorage.setItem('afostech_product_orders', JSON.stringify(AppState.marketplaceOrders));
    localStorage.setItem('afostech_app_projects', JSON.stringify(AppState.projects));
    localStorage.setItem('afostech_app_theses', JSON.stringify(AppState.theses));
  } catch (e) {}
}

function syncAllUI() {
  AppState.canAccessMemberSections = Boolean(AppState.appUser && AppState.appUser.canSubmitAFOSTECH);
  updateNetworkStatusUI();
  syncNavigationVisibility();
  updateHeaderProfileFrame();
  populateAppSelects();
  renderFeed();
  renderMarketplaceView();
  if (isAfostechMember()) {
    renderInnovationsView();
    renderThesesView();
  }
  renderPortalSubView();
  renderProfileView();
}

// ============================================================================
// NAVIGATION, SIDE DRAWER & TOP-RIGHT PROFILE PICTURE FRAME
// ============================================================================
function setupAppEventListeners() {
  const drawerBtn = document.getElementById('appDrawerOpenBtn');
  const drawerClose = document.getElementById('appDrawerCloseBtn');
  const drawerBackdrop = document.getElementById('appDrawerBackdrop');

  if (drawerBtn) drawerBtn.addEventListener('click', openAppDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeAppDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeAppDrawer);

  document.querySelectorAll('[data-app-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-app-tab');
      if (tab) switchAppTab(tab);
      closeAppDrawer();
    });
  });

  document.querySelectorAll('[data-portal-sub]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sub = btn.getAttribute('data-portal-sub');
      switchAppTab('portal');
      switchPortalSubtab(sub);
      closeAppDrawer();
    });
  });

  document.querySelectorAll('.js-open-create-post').forEach(btn => {
    btn.addEventListener('click', () => openCreateFeedPostModal());
  });

  const searchFeed = document.getElementById('searchFeedInput');
  if (searchFeed) {
    searchFeed.addEventListener('input', (e) => {
      AppState.feedSearchQuery = e.target.value.toLowerCase().trim();
      renderFeed();
    });
  }

  const searchMkt = document.getElementById('searchMarketplaceInput');
  if (searchMkt) searchMkt.addEventListener('input', renderMarketplaceView);

  const searchInn = document.getElementById('searchInnovationsInput');
  if (searchInn) searchInn.addEventListener('input', renderInnovationsView);

  const searchTh = document.getElementById('searchAppThesesInput');
  if (searchTh) searchTh.addEventListener('input', renderThesesView);

  document.querySelectorAll('.js-modal-close').forEach(btn => btn.addEventListener('click', closeModal));
  document.querySelectorAll('.modal-backdrop').forEach(modal => {
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeAppDrawer();
    }
  });
}

function openAppDrawer() {
  const drawer = document.getElementById('appSideDrawer');
  const backdrop = document.getElementById('appDrawerBackdrop');
  const btn = document.getElementById('appDrawerOpenBtn');
  if (drawer) {
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
  }
  if (backdrop) {
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
  }
  if (btn) btn.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeAppDrawer() {
  const drawer = document.getElementById('appSideDrawer');
  const backdrop = document.getElementById('appDrawerBackdrop');
  const btn = document.getElementById('appDrawerOpenBtn');
  if (drawer) {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  }
  if (backdrop) {
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
  }
  if (btn) btn.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

function switchAppTab(tabName) {
  if ((tabName === 'innovations' || tabName === 'theses') && !isAfostechMember()) {
    showToast('🔒 Innovations & Research sections are restricted to authenticated AFOSTECH members.');
    tabName = 'portal';
  }
  AppState.currentTab = tabName;
  const views = ['feed', 'marketplace', 'innovations', 'theses', 'portal', 'profile'];
  views.forEach(v => {
    const el = document.getElementById(`${v}View`);
    if (el) el.style.display = v === tabName ? 'block' : 'none';
  });

  document.querySelectorAll('.bottom-nav-btn, .drawer-nav-item[data-app-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-app-tab') === tabName);
  });

  const sub = document.getElementById('appActiveSubtitle');
  if (sub) sub.textContent = TAB_TITLES[tabName] || 'AFOSTECH App';

  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (tabName !== 'feed') pauseAllFeedVideos();

  if (tabName === 'feed') renderFeed();
  else if (tabName === 'marketplace') renderMarketplaceView();
  else if (tabName === 'innovations') renderInnovationsView();
  else if (tabName === 'theses') renderThesesView();
  else if (tabName === 'portal') renderPortalSubView();
  else if (tabName === 'profile') renderProfileView();
}

function openProfileSection() {
  switchAppTab('profile');
}

function getUserInnovatorBadgeStatus(user) {
  if (!user || !user.canSubmitAFOSTECH || !user.linkedAfostechUser) {
    return { isInnovator: false, isVerified: false };
  }
  const linked = user.linkedAfostechUser;
  const isInn = linked.role ? linked.role === 'innovator' : true;
  if (!isInn || linked.membershipStatus === 'Pending Institutional Confirmation') {
    return { isInnovator: false, isVerified: false };
  }
  return { isInnovator: true, isVerified: Boolean(linked.verified) };
}

function resolvePostAuthorInnovatorBadge(p) {
  if (p && p.authorIsInnovator !== undefined) {
    return { isInnovator: Boolean(p.authorIsInnovator), isVerified: Boolean(p.authorVerified) };
  }
  const innList = (AppState.innovators && AppState.innovators.length)
    ? AppState.innovators
    : (typeof AFOSTECH_DATA !== 'undefined' ? (AFOSTECH_DATA.innovators || []) : []);
  const match = innList.find(i =>
    (p.linkedUserId && i.id === p.linkedUserId) ||
    (p.authorAdmissionNo && i.admissionNo && i.admissionNo.toLowerCase() === p.authorAdmissionNo.toLowerCase()) ||
    (p.authorName && i.name && i.name.toLowerCase() === p.authorName.toLowerCase())
  );
  if (match) return { isInnovator: true, isVerified: Boolean(match.verified) };
  if (p && (p.authorAdmissionNo || p.linkedUserId)) return { isInnovator: true, isVerified: false };
  return { isInnovator: false, isVerified: false };
}

function renderInnovatorTickHTML(isInnovator, isVerified) {
  if (!isInnovator) return '';
  if (isVerified) {
    return '<span class="innovator-tick-badge gold" title="Verified AFOSTECH Innovator">✓</span>';
  }
  return '<span class="innovator-tick-badge" title="AFOSTECH Innovator">✓</span>';
}

function updateHeaderProfileFrame() {
  const user = AppState.appUser;
  const ring = document.getElementById('headerProfileFrameRing');
  const img = document.getElementById('headerProfileAvatarImg');
  const fallback = document.getElementById('headerProfileAvatarFallback');
  const badgeDot = document.getElementById('headerProfileLinkedDot');
  const unreadBadge = document.getElementById('headerProfileUnreadBadge');

  const dImg = document.getElementById('drawerAvatarImg');
  const dFallback = document.getElementById('drawerAvatarFallback');
  const dName = document.getElementById('drawerUserName');
  const dProf = document.getElementById('drawerUserProf');
  const mini = document.getElementById('composerMiniAvatar');

  if (!user) {
    if (ring) ring.className = 'profile-frame-ring';
    if (img) img.style.display = 'none';
    if (fallback) { fallback.style.display = 'flex'; fallback.textContent = '👤'; }
    if (badgeDot) {
      badgeDot.style.display = 'none';
      badgeDot.className = 'profile-frame-badge';
    }
    if (unreadBadge) unreadBadge.style.display = 'none';
    if (dImg) dImg.style.display = 'none';
    if (dFallback) { dFallback.style.display = 'flex'; dFallback.textContent = '👤'; }
    if (dName) dName.textContent = 'Guest Explorer';
    if (dProf) dProf.textContent = 'Tap to Sign Up / Sign In';
    if (mini) mini.innerHTML = '🥑';
    return;
  }

  const badgeStatus = getUserInnovatorBadgeStatus(user);
  const initials = (user.name || 'FS').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const resolvedAvatar = resolveMediaUrl(user.avatarUrl);
  if (ring) {
    ring.className = 'profile-frame-ring signed-in' +
      (badgeStatus.isVerified ? ' verified-gold' : (badgeStatus.isInnovator ? ' afostech-linked' : ''));
  }
  if (resolvedAvatar) {
    if (img) { img.src = resolvedAvatar; img.style.display = 'block'; }
    if (fallback) fallback.style.display = 'none';
    if (dImg) { dImg.src = resolvedAvatar; dImg.style.display = 'block'; }
    if (dFallback) dFallback.style.display = 'none';
    if (mini) mini.innerHTML = `<img src="${escapeHtml(resolvedAvatar)}" alt="">`;
  } else {
    if (img) img.style.display = 'none';
    if (fallback) { fallback.style.display = 'flex'; fallback.textContent = initials; }
    if (dImg) dImg.style.display = 'none';
    if (dFallback) { dFallback.style.display = 'flex'; dFallback.textContent = initials; }
    if (mini) mini.textContent = initials;
  }

  const unreadCount = (AppState.messages || []).filter(m => !m.isRead && !m.is_read).length;
  if (unreadBadge) {
    if (unreadCount > 0) {
      unreadBadge.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
      unreadBadge.style.display = 'flex';
    } else {
      unreadBadge.style.display = 'none';
    }
  }
  if (badgeDot) {
    if (badgeStatus.isInnovator) {
      badgeDot.style.display = 'flex';
      badgeDot.className = 'profile-frame-badge' + (badgeStatus.isVerified ? ' verified-gold' : '');
      badgeDot.title = badgeStatus.isVerified ? 'Verified AFOSTECH Innovator' : 'AFOSTECH Innovator';
    } else {
      badgeDot.style.display = 'none';
      badgeDot.className = 'profile-frame-badge';
    }
  }
  if (dName) dName.innerHTML = `${escapeHtml(user.name)} ${renderInnovatorTickHTML(badgeStatus.isInnovator, badgeStatus.isVerified)}`;
  if (dProf) {
    const suffix = badgeStatus.isVerified ? ' • Verified Innovator' : (badgeStatus.isInnovator ? ' • AFOSTECH Innovator' : '');
    dProf.textContent = user.profession + suffix;
  }
}

function closeModal() {
  document.querySelectorAll('.modal-backdrop.active').forEach(m => m.classList.remove('active'));
  document.body.style.overflow = '';
}

function populateAppSelects() {
  const univOptions = `<option value="all">All Universities (${AppState.universities.length})</option>` +
    AppState.universities.map(u => `<option value="${escapeHtml(u.id)}">${escapeHtml(u.shortName)} - ${escapeHtml(u.name)}</option>`).join('');

  const innUniv = document.getElementById('filterAppUniv');
  if (innUniv) innUniv.innerHTML = univOptions;
  const thUniv = document.getElementById('filterAppThesesUniv');
  if (thUniv) thUniv.innerHTML = univOptions;

  const submitUnivOpts = AppState.universities.map(u => `<option value="${escapeHtml(u.id)}">${escapeHtml(u.name)}</option>`).join('');
  const sInn = document.getElementById('innUniversity');
  if (sInn) sInn.innerHTML = submitUnivOpts;
  const sTh = document.getElementById('thUniversity');
  if (sTh) sTh.innerHTML = submitUnivOpts;

  const chips = document.getElementById('appInnovCategoryChips');
  if (chips) {
    const cats = [
      { id: 'all', name: 'All Categories' },
      { id: 'functional', name: '🍹 Functional' },
      { id: 'biofortified', name: '🍠 Biofortified' },
      { id: 'packaging', name: '♻️ Packaging' },
      { id: 'fermentation', name: '🧪 Fermentation' },
      { id: 'alt-protein', name: '🥩 Alt Protein' }
    ];
    chips.innerHTML = cats.map(c => `
      <button type="button" class="chip-btn ${AppState.innovCat === c.id ? 'active' : ''}" onclick="setAppInnovCategory('${c.id}')">${c.name}</button>
    `).join('');
  }
}

// ============================================================================
// SECTION 1: FOOD SCIENCE FEED (POSTS, VIDEO/PHOTO/TEXT, CAPTIONING & INTERACTIONS)
// ============================================================================
function renderFeed() {
  const container = document.getElementById('feedPostsContainer');
  const chipsContainer = document.getElementById('feedTopicChips');
  const countEl = document.getElementById('feedResultsCount');
  if (!container) return;

  if (chipsContainer) {
    chipsContainer.innerHTML = FEED_TOPICS.map(t => `
      <button type="button" class="chip-btn ${AppState.selectedFeedTopic === t.id ? 'active' : ''}" onclick="filterFeedByTopic('${t.id}')">
        ${t.icon} ${t.label}
      </button>
    `).join('');
  }

  let posts = (AppState.feedPosts || []).filter(p => {
    if (AppState.selectedFeedTopic === 'saved') {
      if (!p.isBookmarked) return false;
    } else if (AppState.selectedFeedTopic !== 'all') {
      if (p.topicTag !== AppState.selectedFeedTopic && !(p.content || '').includes(AppState.selectedFeedTopic)) return false;
    }
    if (AppState.selectedFeedMedia !== 'all') {
      if (AppState.selectedFeedMedia === 'image' && p.mediaType !== 'image') return false;
      if (AppState.selectedFeedMedia === 'video' && p.mediaType !== 'video') return false;
      if (AppState.selectedFeedMedia === 'text' && p.mediaType !== 'text' && p.mediaType !== 'none') return false;
    }
    if (AppState.feedSearchQuery) {
      const q = AppState.feedSearchQuery;
      const hay = [p.title, p.content, p.mediaCaption, p.authorName, p.authorProfession, p.universityName, p.topicTag].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (AppState.feedSortBy === 'likes') posts.sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0));
  else if (AppState.feedSortBy === 'comments') posts.sort((a, b) => (b.comments || []).length - (a.comments || []).length);
  else if (AppState.feedSortBy === 'reposts') posts.sort((a, b) => (b.repostsCount || 0) - (a.repostsCount || 0));

  if (countEl) countEl.textContent = `${posts.length} of ${(AppState.feedPosts || []).length} posts`;

  if (posts.length === 0) {
    container.innerHTML = `
      <div class="feed-card" style="text-align: center; padding: 32px 16px;">
        <div style="font-size: 2.2rem; margin-bottom: 8px;">🥑</div>
        <h4 style="font-weight: 900; margin-bottom: 6px;">No matching posts found</h4>
        <p style="font-size: 0.82rem; color: var(--muted); margin-bottom: 14px;">Try another keyword or clear your filters.</p>
        <button type="button" class="btn-primary" onclick="resetFeedFilters()">Show All Posts</button>
      </div>
    `;
    return;
  }

  container.innerHTML = posts.map(createFeedPostCardHTML).join('');
  setupLiveFeedVideos();
}

function pauseAllFeedVideos(exceptVideo = null) {
  document.querySelectorAll('.feed-live-video').forEach((vid) => {
    if (vid !== exceptVideo && !vid.paused) {
      try { vid.pause(); } catch (e) {}
    }
  });
}

function toggleFeedVideoMute(btn) {
  const wrap = btn && btn.closest('.feed-live-video-wrap');
  const vid = wrap && wrap.querySelector('video.feed-live-video');
  if (!vid) return;
  vid.muted = !vid.muted;
  btn.textContent = vid.muted ? '🔇' : '🔊';
  btn.title = vid.muted ? 'Tap for sound' : 'Mute sound';
  if (vid.paused) {
    vid.dataset.userPaused = '0';
    pauseAllFeedVideos(vid);
    vid.play().catch(() => {});
  }
}

function setupLiveFeedVideos() {
  if (AppState.videoObserver) {
    try { AppState.videoObserver.disconnect(); } catch (e) {}
    AppState.videoObserver = null;
  }

  const videos = Array.from(document.querySelectorAll('.feed-live-video'));
  if (!videos.length) return;

  if (!AppState._videoVisibilityBound) {
    AppState._videoVisibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pauseAllFeedVideos();
    });
  }

  videos.forEach((vid) => {
    const wrap = vid.closest('.feed-live-video-wrap');
    const muteBtn = wrap && wrap.querySelector('.feed-video-mute-btn');
    vid.addEventListener('play', () => {
      if (wrap) wrap.classList.add('is-playing');
      vid.dataset.userPaused = '0';
      pauseAllFeedVideos(vid);
    });
    vid.addEventListener('pause', () => {
      if (wrap) wrap.classList.remove('is-playing');
      if (vid.dataset.autoPausing === '1') {
        vid.dataset.autoPausing = '0';
      } else {
        vid.dataset.userPaused = '1';
      }
    });
    vid.addEventListener('volumechange', () => {
      if (muteBtn) {
        muteBtn.textContent = vid.muted ? '🔇' : '🔊';
        muteBtn.title = vid.muted ? 'Tap for sound' : 'Mute sound';
      }
    });
  });

  if (typeof IntersectionObserver !== 'function') return;

  AppState.videoObserver = new IntersectionObserver((entries) => {
    if (AppState.currentTab !== 'feed' || document.hidden) return;
    entries.forEach((entry) => {
      const vid = entry.target;
      if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
        if (vid.dataset.userPaused === '1') return;
        pauseAllFeedVideos(vid);
        const playPromise = vid.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            vid.muted = true;
            vid.play().catch(() => {});
          });
        }
      } else if (!entry.isIntersecting || entry.intersectionRatio < 0.3) {
        if (!vid.paused) {
          vid.dataset.autoPausing = '1';
          try { vid.pause(); } catch (e) {}
        }
        vid.dataset.userPaused = '0';
      }
    });
  }, { threshold: [0, 0.25, 0.5, 0.75] });

  videos.forEach((vid) => AppState.videoObserver.observe(vid));
}

function createFeedPostCardHTML(p) {
  const authorName = p.authorName || 'Food Scientist';
  const profession = p.authorProfession || p.authorRole || p.authorDegree || 'Food Science Contributor';
  const initials = p.authorAvatar || authorName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const resolvedAuthorAvatar = resolveMediaUrl(p.authorAvatarUrl);
  const avatarInner = resolvedAuthorAvatar
    ? `<img src="${escapeHtml(resolvedAuthorAvatar)}" alt="${escapeHtml(authorName)}">`
    : escapeHtml(initials);

  const resolvedMedia = resolveMediaUrl(p.mediaUrl);
  const isVideoFile = Boolean(
    resolvedMedia && (
      /\.(mp4|m4v|webm|mov|3gp|ogv|ogg|mkv)(\?.*)?$/i.test(resolvedMedia) ||
      resolvedMedia.startsWith('data:video/') ||
      resolvedMedia.startsWith('blob:') ||
      resolvedMedia.includes('/uploads/videos/')
    )
  );

  let mediaHTML = '';
  if (p.mediaType === 'image' && resolvedMedia) {
    mediaHTML = `
      <div class="feed-media-box">
        <img src="${escapeHtml(resolvedMedia)}" alt="${escapeHtml(p.title || 'Post picture')}" loading="lazy" onclick="openMediaLightbox('image', '${escapeHtml(resolvedMedia)}', '${escapeHtml(p.title || p.mediaCaption || 'Photo')}')">
        ${p.mediaCaption ? `<div class="feed-media-caption">📷 ${escapeHtml(p.mediaCaption)}</div>` : ''}
      </div>
    `;
  } else if (p.mediaType === 'video' && resolvedMedia) {
    mediaHTML = isVideoFile ? `
      <div class="feed-media-box">
        <div class="feed-live-video-wrap">
          <video class="feed-live-video" data-post-id="${escapeHtml(p.id)}" src="${escapeHtml(resolvedMedia)}" controls muted loop playsinline webkit-playsinline preload="auto"></video>
          <span class="feed-video-live-badge">▶ Live</span>
          <button type="button" class="feed-video-mute-btn" onclick="toggleFeedVideoMute(this)" aria-label="Toggle video sound" title="Tap for sound">🔇</button>
        </div>
        ${p.mediaCaption ? `<div class="feed-media-caption">🎥 ${escapeHtml(p.mediaCaption)}</div>` : ''}
      </div>
    ` : `
      <div class="feed-media-box">
        <div class="feed-video-poster" onclick="openMediaLightbox('video-demo', '${escapeHtml(resolvedMedia)}', '${escapeHtml(p.title || 'Pilot Video')}')">
          <img src="${escapeHtml(resolvedMedia)}" alt="${escapeHtml(p.title || 'Video')}">
          <div class="feed-video-play-badge">
            <div class="feed-video-play-circle">▶</div>
          </div>
        </div>
        ${p.mediaCaption ? `<div class="feed-media-caption">🎥 (${escapeHtml(p.videoDuration || '02:30')}) ${escapeHtml(p.mediaCaption)}</div>` : ''}
      </div>
    `;
  } else if (p.mediaCaption) {
    mediaHTML = `<div class="feed-media-caption" style="border: 1px solid var(--border); border-radius: 10px; margin-bottom: 10px;">📝 <strong>Caption:</strong> ${escapeHtml(p.mediaCaption)}</div>`;
  }

  const formattedBody = escapeHtml(p.content || '')
    .replace(/(^|\s)(#[A-Za-z][A-Za-z0-9_]*)/g, '$1<span style="color:#0284c7;font-weight:800;cursor:pointer;" onclick="filterFeedByTopic(\'$2\')">$2</span>')
    .replace(/\n/g, '<br>');

  const commentsHTML = (p.comments || []).map(c => {
    const cName = c.authorName || 'Reader';
    const cProf = c.authorProfession || c.authorRole || 'Community Reader';
    const cAv = c.authorAvatarUrl
      ? `<img src="${escapeHtml(c.authorAvatarUrl)}" alt="">`
      : escapeHtml(c.authorAvatar || cName.slice(0, 2).toUpperCase());
    return `
      <div class="feed-comment-item">
        <div class="comment-avatar">${cAv}</div>
        <div class="comment-body">
          <div class="comment-meta"><strong>${escapeHtml(cName)}</strong> &bull; ${escapeHtml(cProf)} &bull; ${escapeHtml(c.timeAgo || 'Just now')}</div>
          <div>${escapeHtml(c.text)}</div>
        </div>
      </div>
    `;
  }).join('');

  const loggedName = AppState.appUser ? AppState.appUser.name : '';
  const loggedProf = AppState.appUser ? AppState.appUser.profession : '';
  const authorBadge = resolvePostAuthorInnovatorBadge(p);
  const isOwner = Boolean(AppState.appUser && (
    (p.appAccountId && p.appAccountId === AppState.appUser.id) ||
    (!p.appAccountId && p.authorName && p.authorName.toLowerCase() === AppState.appUser.name.toLowerCase())
  ));

  return `
    <article class="feed-card" id="feed-post-${escapeHtml(p.id)}">
      <div class="feed-card-header">
        <div class="feed-author-block">
          <div class="feed-avatar-frame">
            <div class="feed-avatar-inner" style="${p.authorColor ? 'background:' + escapeHtml(p.authorColor) : ''}">${avatarInner}</div>
          </div>
          <div class="feed-author-details">
            <div class="feed-author-name">${escapeHtml(authorName)} ${renderInnovatorTickHTML(authorBadge.isInnovator, authorBadge.isVerified)}</div>
            <div class="feed-author-profession">${escapeHtml(profession)}</div>
            <div class="feed-author-sub">${escapeHtml(p.universityName || 'AFOSTECH Community')} &bull; ${escapeHtml(p.timeAgo || 'Just now')}</div>
          </div>
        </div>
        <div class="feed-header-right">
          <span class="feed-topic-pill" onclick="filterFeedByTopic('${escapeHtml(p.topicTag)}')">${escapeHtml(p.topicTag || '#FoodScience')}</span>
          <button type="button" class="feed-dm-btn" onclick="openDirectMessageModal('${escapeHtml(p.id)}')">✉️ Message</button>
        </div>
      </div>

      ${isOwner ? `
        <div class="feed-owner-bar">
          <button type="button" class="feed-owner-btn" onclick="editFeedPost('${escapeHtml(p.id)}')">✏️ Edit</button>
          <button type="button" class="feed-owner-btn danger" onclick="deleteFeedPost('${escapeHtml(p.id)}')">🗑️ Delete</button>
        </div>
      ` : ''}

      ${p.title ? `<h3 class="feed-post-title">${escapeHtml(p.title)}</h3>` : ''}
      <div class="feed-post-text">${formattedBody}</div>

      ${mediaHTML}

      <div class="feed-actions-grid">
        <button type="button" class="feed-action-btn ${p.isLiked ? 'liked' : ''}" onclick="toggleFeedLike('${escapeHtml(p.id)}')">
          <span>${p.isLiked ? '❤️' : '🤍'}</span> <span id="like-count-${escapeHtml(p.id)}">${p.likesCount || 0}</span>
        </button>
        <button type="button" class="feed-action-btn ${p.isReposted ? 'reposted' : ''}" onclick="repostFeedPost('${escapeHtml(p.id)}')">
          <span>🔁</span> <span id="repost-count-${escapeHtml(p.id)}">${p.repostsCount || 0}</span>
        </button>
        <button type="button" class="feed-action-btn" onclick="toggleFeedComments('${escapeHtml(p.id)}')">
          <span>💬</span> <span id="comment-count-${escapeHtml(p.id)}">${(p.comments || []).length}</span>
        </button>
        <button type="button" class="feed-action-btn ${p.isBookmarked ? 'saved' : ''}" onclick="toggleFeedBookmark('${escapeHtml(p.id)}')">
          <span>🔖</span> <span>${p.isBookmarked ? 'Saved' : 'Save'}</span>
        </button>
        <button type="button" class="feed-action-btn" onclick="copyFeedShareLink('${escapeHtml(p.id)}')">
          <span>🔗</span> Share
        </button>
      </div>

      <div class="feed-comments-drawer" id="comments-section-${escapeHtml(p.id)}">
        <form class="feed-comment-form" onsubmit="addFeedComment('${escapeHtml(p.id)}', event)">
          <div class="feed-comment-row">
            <input type="text" id="comment-name-${escapeHtml(p.id)}" class="form-control" style="font-size:0.78rem;padding:6px 10px;" placeholder="Your Name *" required value="${escapeHtml(loggedName)}">
            <input type="text" id="comment-prof-${escapeHtml(p.id)}" class="form-control" style="font-size:0.78rem;padding:6px 10px;" placeholder="Profession" value="${escapeHtml(loggedProf)}">
          </div>
          <div class="feed-comment-row">
            <input type="text" id="comment-text-${escapeHtml(p.id)}" class="form-control" style="font-size:0.8rem;padding:7px 10px;" placeholder="Write a comment or food science question..." required>
            <button type="submit" class="btn-primary" style="padding:7px 14px;font-size:0.78rem;">Send</button>
          </div>
        </form>
        <div id="comments-list-${escapeHtml(p.id)}">${commentsHTML}</div>
      </div>
    </article>
  `;
}

function filterFeedByTopic(topicId) {
  AppState.selectedFeedTopic = topicId;
  renderFeed();
}

function handleFeedFilterChange() {
  const m = document.getElementById('filterFeedMedia');
  const s = document.getElementById('filterFeedSort');
  if (m) AppState.selectedFeedMedia = m.value;
  if (s) AppState.feedSortBy = s.value;
  renderFeed();
}

function resetFeedFilters() {
  AppState.selectedFeedTopic = 'all';
  AppState.selectedFeedMedia = 'all';
  AppState.feedSearchQuery = '';
  AppState.feedSortBy = 'recent';
  const s = document.getElementById('searchFeedInput'); if (s) s.value = '';
  const m = document.getElementById('filterFeedMedia'); if (m) m.value = 'all';
  const sort = document.getElementById('filterFeedSort'); if (sort) sort.value = 'recent';
  renderFeed();
}

async function toggleFeedLike(postId) {
  const post = AppState.feedPosts.find(p => p.id === postId);
  if (!post) return;
  if (AppState.isBackendOnline) {
    try {
      const res = await apiRequest(`/api/feed/posts/${postId}/like`, { method: 'POST' });
      post.isLiked = res.isLiked;
      post.likesCount = res.likesCount;
      renderFeed();
      return;
    } catch (e) {}
  }
  post.isLiked = !post.isLiked;
  post.likesCount = Math.max(0, (post.likesCount || 0) + (post.isLiked ? 1 : -1));
  saveOfflineStorage();
  renderFeed();
}

async function repostFeedPost(postId) {
  const post = AppState.feedPosts.find(p => p.id === postId);
  if (!post) return;
  if (AppState.isBackendOnline) {
    try {
      const res = await apiRequest(`/api/feed/posts/${postId}/repost`, { method: 'POST' });
      post.isReposted = res.isReposted;
      post.repostsCount = res.repostsCount;
      renderFeed();
      showToast('🔁 Reposted!');
      return;
    } catch (e) {}
  }
  if (!post.isReposted) {
    post.isReposted = true;
    post.repostsCount = (post.repostsCount || 0) + 1;
    saveOfflineStorage();
    renderFeed();
  }
  showToast('🔁 Reposted!');
}

function toggleFeedComments(postId) {
  const el = document.getElementById(`comments-section-${postId}`);
  if (!el) return;
  el.style.display = el.style.display === 'block' ? 'none' : 'block';
}

function copyFeedShareLink(postId) {
  const link = `${window.location.origin}${window.location.pathname}?tab=feed#feed-post-${postId}`;
  if (navigator.clipboard) navigator.clipboard.writeText(link).catch(() => {});
  showToast('🔗 Post link copied!');
}

async function toggleFeedBookmark(postId) {
  const post = AppState.feedPosts.find(p => p.id === postId);
  if (!post) return;
  if (AppState.isBackendOnline && AppState.appUser) {
    try {
      const res = await apiRequest(`/api/feed/posts/${postId}/bookmark`, { method: 'POST' });
      post.isBookmarked = Boolean(res.isBookmarked);
      renderFeed();
      renderProfileView();
      showToast(post.isBookmarked ? '🔖 Saved to your bookmarks!' : 'Removed from saved posts.');
      return;
    } catch (e) {
      showToast('⚠️ ' + e.message);
      return;
    }
  }
  post.isBookmarked = !post.isBookmarked;
  saveOfflineStorage();
  renderFeed();
  renderProfileView();
  showToast(post.isBookmarked ? '🔖 Saved locally!' : 'Removed from saved posts.');
}

async function editFeedPost(postId) {
  const post = AppState.feedPosts.find(p => p.id === postId);
  if (!post) return;
  const nextTitle = window.prompt('Edit post headline:', post.title || '');
  if (nextTitle === null) return;
  const nextContent = window.prompt('Edit post body / caption:', post.content || '');
  if (nextContent === null || !nextContent.trim()) return;

  if (AppState.isBackendOnline) {
    try {
      const res = await apiRequest(`/api/feed/posts/${postId}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: nextTitle.trim(),
          content: nextContent.trim(),
          mediaCaption: post.mediaCaption || '',
          topicTag: post.topicTag || '#FoodScience'
        })
      });
      const idx = AppState.feedPosts.findIndex(p => p.id === postId);
      if (idx >= 0) AppState.feedPosts[idx] = res.post;
      renderFeed();
      renderProfileView();
      showToast('✏️ Post updated!');
      return;
    } catch (err) {
      showToast('⚠️ ' + err.message);
      return;
    }
  }
  post.title = nextTitle.trim();
  post.content = nextContent.trim();
  saveOfflineStorage();
  renderFeed();
  renderProfileView();
  showToast('✏️ Post updated!');
}

async function deleteFeedPost(postId) {
  const post = AppState.feedPosts.find(p => p.id === postId);
  if (!post) return;
  if (!window.confirm('Delete this post permanently?')) return;

  if (AppState.isBackendOnline) {
    try {
      await apiRequest(`/api/feed/posts/${postId}`, { method: 'DELETE' });
      AppState.feedPosts = AppState.feedPosts.filter(p => p.id !== postId);
      renderFeed();
      renderProfileView();
      showToast('🗑️ Post deleted.');
      return;
    } catch (err) {
      showToast('⚠️ ' + err.message);
      return;
    }
  }
  AppState.feedPosts = AppState.feedPosts.filter(p => p.id !== postId);
  saveOfflineStorage();
  renderFeed();
  renderProfileView();
  showToast('🗑️ Post deleted.');
}

async function addFeedComment(postId, event) {
  if (event) event.preventDefault();
  const post = AppState.feedPosts.find(p => p.id === postId);
  if (!post) return;

  const authorName = document.getElementById(`comment-name-${postId}`)?.value.trim() || 'Reader';
  const authorProfession = document.getElementById(`comment-prof-${postId}`)?.value.trim() || 'Community Member';
  const text = document.getElementById(`comment-text-${postId}`)?.value.trim();
  if (!text) return;

  if (AppState.isBackendOnline) {
    try {
      const res = await apiRequest(`/api/feed/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ authorName, authorProfession, text })
      });
      if (!post.comments) post.comments = [];
      post.comments.push(res.comment);
      renderFeed();
      const drawer = document.getElementById(`comments-section-${postId}`);
      if (drawer) drawer.style.display = 'block';
      showToast('💬 Comment added!');
      return;
    } catch (err) {
      showToast('⚠️ ' + err.message);
      return;
    }
  }

  if (!post.comments) post.comments = [];
  post.comments.push({
    id: 'fc-' + Date.now(),
    authorName,
    authorProfession,
    authorAvatar: authorName.slice(0, 2).toUpperCase(),
    authorAvatarUrl: AppState.appUser ? AppState.appUser.avatarUrl : '',
    timeAgo: 'Just now',
    text
  });
  saveOfflineStorage();
  enqueueOfflineAction({ type: 'comment', postId, payload: { authorName, authorProfession, text } });
  renderFeed();
  const drawer = document.getElementById(`comments-section-${postId}`);
  if (drawer) drawer.style.display = 'block';
  showToast('💬 Comment added!');
}

function openCreateFeedPostModal(presetType) {
  if (!AppState.appUser) {
    showToast('👤 Sign up or sign in via the top-right profile icon to publish posts!');
    openProfileSection();
    return;
  }

  const banner = document.getElementById('composerModalAuthorBanner');
  if (banner) {
    banner.innerHTML = `Posting as <strong>${escapeHtml(AppState.appUser.name)}</strong> &bull; <span style="color:var(--primary-dark);font-weight:800;">${escapeHtml(AppState.appUser.profession)}</span>`;
  }

  const type = presetType || 'image';
  const radio = document.querySelector(`input[name="feedMediaType"][value="${type}"]`);
  if (radio) radio.checked = true;
  toggleFeedMediaInputs(type);
  clearFeedMediaPreview();

  const modal = document.getElementById('createFeedPostModal');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function toggleFeedMediaInputs(type) {
  const imgG = document.getElementById('feedImageInputGroup');
  const vidG = document.getElementById('feedVideoInputGroup');
  if (imgG) imgG.style.display = type === 'image' ? 'block' : 'none';
  if (vidG) vidG.style.display = type === 'video' ? 'block' : 'none';
}

function handleFeedPhotoUpload(input) {
  const file = input?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    AppState.pendingFeedMediaDataUrl = e.target.result;
    showFeedMediaPreview(`📷 Photo attached: ${file.name} (${Math.round(file.size / 1024)} KB)`);
  };
  reader.readAsDataURL(file);
}

function handleFeedVideoUpload(input) {
  const file = input?.files?.[0];
  if (!file) return;
  if (file.size > 18 * 1024 * 1024) {
    showToast('⚠️ Video exceeds 18 MB limit. Please upload a shorter clip.');
    input.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    AppState.pendingFeedMediaDataUrl = e.target.result;
    showFeedMediaPreview(`🎥 Video ready: ${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)`);
  };
  reader.readAsDataURL(file);
}

function applyFeedPresetMedia(url, type) {
  AppState.pendingFeedMediaDataUrl = '';
  if (type === 'image') {
    const el = document.getElementById('feedImageUrl');
    if (el) el.value = url;
  } else {
    const el = document.getElementById('feedVideoUrl');
    if (el) el.value = url;
  }
  showFeedMediaPreview(`${type === 'video' ? '🎥' : '📷'} Preset selected: ${url}`);
}

function showFeedMediaPreview(msg) {
  const box = document.getElementById('feedMediaPreviewBox');
  const txt = document.getElementById('feedMediaPreviewText');
  if (txt) txt.textContent = msg;
  if (box) box.style.display = 'flex';
}

function clearFeedMediaPreview() {
  AppState.pendingFeedMediaDataUrl = '';
  const box = document.getElementById('feedMediaPreviewBox');
  if (box) box.style.display = 'none';
  ['feedPhotoFile', 'feedVideoFile', 'feedImageUrl', 'feedVideoUrl'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
}

async function handleCreateFeedPostSubmit(e) {
  e.preventDefault();
  if (!AppState.appUser) {
    openProfileSection();
    return;
  }

  const mediaType = document.querySelector('input[name="feedMediaType"]:checked')?.value || 'text';
  const topicTag = document.getElementById('feedPostTopic').value;
  const title = document.getElementById('feedPostTitle').value.trim();
  const mediaCaption = document.getElementById('feedMediaCaption').value.trim();
  const content = document.getElementById('feedPostContent').value.trim();
  const videoDuration = document.getElementById('feedVideoDuration')?.value.trim() || '01:30';

  let mediaUrl = '';
  if (mediaType === 'image') mediaUrl = document.getElementById('feedImageUrl')?.value.trim() || '';
  if (mediaType === 'video') mediaUrl = document.getElementById('feedVideoUrl')?.value.trim() || '';

  const payload = {
    mediaType,
    topicTag,
    title,
    mediaCaption,
    content,
    videoDuration,
    mediaUrl: mediaUrl || (mediaType === 'image' && !AppState.pendingFeedMediaDataUrl ? 'assets/feed_avocado.svg' : (mediaType === 'video' && !AppState.pendingFeedMediaDataUrl ? 'assets/feed_microfluidizer.svg' : '')),
    mediaDataUrl: AppState.pendingFeedMediaDataUrl || ''
  };

  if (AppState.isBackendOnline) {
    try {
      const res = await apiRequest('/api/feed/posts', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      AppState.feedPosts.unshift(res.post);
      document.getElementById('createFeedPostForm').reset();
      clearFeedMediaPreview();
      closeModal();
      renderFeed();
      showToast('🎉 Published to Food Science Feed!');
      return;
    } catch (err) {
      showToast('⚠️ ' + err.message);
      return;
    }
  }

  const u = AppState.appUser;
  const offlineBadge = getUserInnovatorBadgeStatus(u);
  AppState.feedPosts.unshift({
    id: 'post-' + Date.now(),
    appAccountId: u.id,
    linkedUserId: u.linkedAfostechUserId || null,
    authorName: u.name,
    authorProfession: u.profession,
    authorAvatar: u.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
    authorAvatarUrl: u.avatarUrl || '',
    authorIsInnovator: offlineBadge.isInnovator,
    authorVerified: offlineBadge.isVerified,
    universityName: u.linkedAfostechUser ? (u.linkedAfostechUser.universityShortName || u.linkedAfostechUser.universityName) : 'AFOSTECH Community',
    topicTag,
    title,
    content,
    mediaType,
    mediaUrl: AppState.pendingFeedMediaDataUrl || payload.mediaUrl,
    mediaCaption,
    videoDuration,
    likesCount: 1,
    repostsCount: 0,
    isLiked: true,
    isReposted: false,
    timeAgo: 'Just now',
    comments: []
  });
  saveOfflineStorage();
  enqueueOfflineAction({ type: 'post', payload });
  document.getElementById('createFeedPostForm').reset();
  clearFeedMediaPreview();
  closeModal();
  renderFeed();
  showToast('🎉 Published to Food Science Feed!');
}

function openDirectMessageModal(postId) {
  const post = AppState.feedPosts.find(p => p.id === postId);
  if (!post) return;
  document.getElementById('dmPostId').value = post.id;
  document.getElementById('dmRecipientName').textContent = `Message ${post.authorName}`;
  document.getElementById('dmPostReference').innerHTML = `Post: <strong>${escapeHtml(post.title || post.topicTag)}</strong><br><small>${escapeHtml(post.authorProfession || '')}</small>`;
  if (AppState.appUser) {
    document.getElementById('dmSenderName').value = AppState.appUser.name;
    document.getElementById('dmSenderContact').value = AppState.appUser.email || AppState.appUser.phone || '';
  }
  const modal = document.getElementById('directMessageModal');
  if (modal) { modal.classList.add('active'); document.body.style.overflow = 'hidden'; }
}

async function handleDirectMessageSubmit(e) {
  e.preventDefault();
  const postId = document.getElementById('dmPostId').value;
  const senderName = document.getElementById('dmSenderName').value.trim();
  const senderContact = document.getElementById('dmSenderContact').value.trim();
  const inquiryType = document.getElementById('dmInquiryType').value;
  const messageText = document.getElementById('dmMessageText').value.trim();

  if (AppState.isBackendOnline) {
    try {
      await apiRequest(`/api/feed/posts/${postId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ senderName, senderContact, inquiryType, messageText })
      });
    } catch (err) {
      showToast('⚠️ ' + err.message);
      return;
    }
  }
  document.getElementById('directMessageForm').reset();
  closeModal();
  showToast('✉️ Message sent directly to the author!');
}

function openMediaLightbox(mode, url, title) {
  document.getElementById('lightboxTitle').textContent = title || 'Preview';
  const body = document.getElementById('lightboxBody');
  body.innerHTML = `<img src="${escapeHtml(url)}" alt="${escapeHtml(title)}" style="margin:0 auto;max-height:70vh;border-radius:10px;">`;
  if (mode === 'video-demo') {
    body.innerHTML += `<p style="margin-top:10px;font-size:0.8rem;color:#94a3b8;">Pilot plant visual reel preview. Innovators can upload full MP4/WebM clips via Share Post.</p>`;
  }
  const m = document.getElementById('mediaLightboxModal');
  if (m) { m.classList.add('active'); document.body.style.overflow = 'hidden'; }
}

// ============================================================================
// SECTION 2: MARKETPLACE (SHOWCASING ALL AFOSTECH INNOVATIONS + TRY PRODUCT)
// ============================================================================
function renderMarketplaceView() {
  const grid = document.getElementById('marketplaceProductsGrid');
  const badge = document.getElementById('mktCountBadge');
  if (!grid) return;

  const q = (document.getElementById('searchMarketplaceInput')?.value || '').toLowerCase().trim();
  const list = AppState.projects.filter(p => !q || `${p.title} ${p.tagline} ${p.universityName} ${p.categoryLabel}`.toLowerCase().includes(q));

  if (badge) badge.textContent = `${list.length} AFOSTECH Innovations Ready`;

  grid.innerHTML = list.map(p => {
    const comm = p.commercial || defaultCommercialForProject(p);
    const inCartQty = AppState.cart.filter(c => c.projectId === p.id).reduce((s, c) => s + Number(c.quantity || 0), 0);
    return `
      <article class="app-card" id="mkt-card-${escapeHtml(p.id)}">
        <div class="app-card-img-wrap" onclick="openTryProductModal('${escapeHtml(p.id)}')">
          <img src="${escapeHtml(p.image || 'assets/spirocracker.svg')}" alt="${escapeHtml(p.title)}">
          <span class="card-badge-tl">⭐ ${p.sensoryScore || 8.9}/10 Sensory</span>
          <span class="card-badge-tr">${escapeHtml(p.universityName)}</span>
        </div>
        <div class="app-card-body">
          <h3 class="app-card-title">${escapeHtml(p.title)}</h3>
          <p class="app-card-desc">${escapeHtml(p.tagline)}</p>
          <div class="pricing-box">
            <div class="pricing-row">
              <span>Sample (${escapeHtml(comm.singleUnit)}):</span>
              <strong style="color:var(--primary);">${escapeHtml(comm.singlePriceFormatted || '$' + Number(comm.singlePriceUSD || 2.5).toFixed(2))}</strong>
            </div>
            <div class="pricing-row">
              <span>Wholesale (${escapeHtml(comm.wholesaleUnit)}):</span>
              <strong style="color:var(--azure);">${escapeHtml(comm.wholesalePriceFormatted || '$' + Number(comm.wholesalePriceUSD || 40).toFixed(2))}</strong>
            </div>
          </div>
          ${isAfostechMember() ? `
            <div class="card-dual-btns">
              <button type="button" class="btn-try-product" onclick="openTryProductModal('${escapeHtml(p.id)}')">🛒 Try Product</button>
              <button type="button" class="btn-inspect" onclick="openProjectDetailModal('${escapeHtml(p.id)}')">🔬 Lab Info</button>
            </div>
          ` : `
            <button type="button" class="btn-try-product" style="width:100%;" onclick="openTryProductModal('${escapeHtml(p.id)}')">🛒 Try Product / Order</button>
          `}
          <div class="mkt-card-cart-row">
            ${inCartQty > 0 ? `
              <div class="mkt-qty-stepper" style="flex:1;justify-content:space-between;">
                <button type="button" class="mkt-qty-btn" onclick="updateCartItemQtyByProduct('${escapeHtml(p.id)}', -1)">−</button>
                <span>🛍️ ${inCartQty} in Cart</span>
                <button type="button" class="mkt-qty-btn" onclick="updateCartItemQtyByProduct('${escapeHtml(p.id)}', 1)">+</button>
              </div>
              <button type="button" class="btn-outline compact-btn" onclick="openMarketplaceCartModal()">View Cart</button>
            ` : `
              <button type="button" class="mkt-add-cart-btn" onclick="addToMarketplaceCart('${escapeHtml(p.id)}', 'single', 1)">🛍️ + Add Sample</button>
              <button type="button" class="mkt-add-cart-btn" style="background:#eff6ff;color:#0369a1;border-color:#bae6fd;" onclick="addToMarketplaceCart('${escapeHtml(p.id)}', 'wholesale', 1)">📦 + Box</button>
            `}
          </div>
        </div>
      </article>
    `;
  }).join('');

  renderMarketplaceCartBadge();
  renderMarketplaceOrders();
}

function renderMarketplaceOrders() {
  const list = document.getElementById('marketplaceOrdersList');
  const totals = document.getElementById('marketplaceRevenueTotals');
  if (!list) return;

  if (totals) {
    const innRev = AppState.marketplaceOrders.reduce((s, o) => s + Number(o.studentPayoutUSD || 0), 0);
    const orgRev = AppState.marketplaceOrders.reduce((s, o) => s + Number(o.afostechRevenueUSD || 0), 0);
    totals.innerHTML = `
      <span class="rev-pill green">Innovators (85%): $${innRev.toFixed(2)}</span>
      <span class="rev-pill blue">AFOSTECH (15%): $${orgRev.toFixed(2)}</span>
    `;
  }

  list.innerHTML = AppState.marketplaceOrders.map(o => `
    <div class="order-item-row">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <strong style="color:var(--primary-dark);">${escapeHtml(o.id)} &bull; ${escapeHtml(o.productName)}</strong>
        <strong style="font-size:0.82rem;">$${Number(o.totalUSD || 0).toFixed(2)}</strong>
      </div>
      <div style="font-size:0.75rem;color:var(--muted);">
        ${escapeHtml(o.buyerName)} (${escapeHtml(o.buyerCity)}, ${escapeHtml(o.buyerCountry)}) &bull; ${o.quantity}x ${escapeHtml(o.unitName)}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <span style="font-size:0.74rem;font-weight:800;color:var(--azure);">${escapeHtml(o.status)}</span>
        <button type="button" class="btn-outline compact-btn" onclick="cycleOrderStatus('${escapeHtml(o.id)}')">Advance Dispatch</button>
      </div>
    </div>
  `).join('') || '<p style="font-size:0.82rem;color:var(--muted);">No commercial orders placed yet.</p>';
}

function openTryProductModal(projectId) {
  const project = AppState.projects.find(p => p.id === projectId);
  if (!project) return;
  const comm = project.commercial || defaultCommercialForProject(project);
  AppState.activeTryProjectId = projectId;
  AppState.activeTryTier = 'single';
  AppState.activeTryQty = 1;

  document.getElementById('tryModalProductTitle').textContent = `Try ${project.title}`;
  document.getElementById('tryModalProductImg').src = project.image || 'assets/spirocracker.svg';
  document.getElementById('tryModalOriginBadge').textContent = `${project.universityName} • Origin: ${comm.originCountry || 'Kenya'}`;
  document.getElementById('trySingleUnitName').textContent = comm.singleUnit;
  document.getElementById('trySingleUnitPrice').textContent = comm.singlePriceFormatted || `$${Number(comm.singlePriceUSD).toFixed(2)}`;
  document.getElementById('tryWholesaleUnitName').textContent = comm.wholesaleUnit;
  document.getElementById('tryWholesaleUnitPrice').textContent = comm.wholesalePriceFormatted || `$${Number(comm.wholesalePriceUSD).toFixed(2)}`;
  document.getElementById('tryOrderQty').value = 1;

  const country = document.getElementById('tryBuyerCountry');
  if (country && comm.originCountry) country.value = comm.originCountry;

  if (AppState.appUser) {
    document.getElementById('tryBuyerName').value = AppState.appUser.name;
    document.getElementById('tryBuyerEmail').value = AppState.appUser.email || AppState.appUser.phone || '';
  }

  renderTryStockists(comm);
  switchTryProductTab('order');
  onBuyerLocationChange();

  const m = document.getElementById('tryProductModal');
  if (m) { m.classList.add('active'); document.body.style.overflow = 'hidden'; }
}

function switchTryProductTab(tab) {
  const b1 = document.getElementById('tryTabBtnOrder');
  const b2 = document.getElementById('tryTabBtnStockists');
  const c1 = document.getElementById('tryTabContentOrder');
  const c2 = document.getElementById('tryTabContentStockists');
  if (b1) b1.classList.toggle('active', tab === 'order');
  if (b2) b2.classList.toggle('active', tab === 'stockists');
  if (c1) c1.style.display = tab === 'order' ? 'block' : 'none';
  if (c2) c2.style.display = tab === 'stockists' ? 'block' : 'none';
}

function onBuyerLocationChange() {
  const project = AppState.projects.find(p => p.id === AppState.activeTryProjectId);
  if (!project) return;
  const comm = project.commercial || defaultCommercialForProject(project);
  const country = document.getElementById('tryBuyerCountry')?.value || 'Kenya';
  const crossBorder = country.toLowerCase() !== (comm.originCountry || 'Kenya').toLowerCase();

  const alertBox = document.getElementById('tryCrossBorderAlert');
  const alertTxt = document.getElementById('tryCrossBorderAlertText');
  const singleCard = document.getElementById('tierCardSingle');
  const singleRadio = document.getElementById('tryTierRadioSingle');

  if (crossBorder) {
    if (alertBox) alertBox.style.display = 'block';
    if (alertTxt) alertTxt.textContent = `Shipping from ${comm.originCountry} to ${country} uses wholesale export boxes.`;
    if (singleRadio) singleRadio.disabled = true;
    if (singleCard) singleCard.style.opacity = '0.5';
    selectTryOrderTier('wholesale');
  } else {
    if (alertBox) alertBox.style.display = 'none';
    if (singleRadio) singleRadio.disabled = false;
    if (singleCard) singleCard.style.opacity = '1';
  }
  updateOrderSummary();
}

function selectTryOrderTier(tier) {
  const singleRadio = document.getElementById('tryTierRadioSingle');
  if (tier === 'single' && singleRadio && singleRadio.disabled) tier = 'wholesale';
  AppState.activeTryTier = tier;
  document.getElementById('tierCardSingle')?.classList.toggle('selected', tier === 'single');
  document.getElementById('tierCardWholesale')?.classList.toggle('selected', tier === 'wholesale');
  updateOrderSummary();
}

function updateOrderSummary() {
  const project = AppState.projects.find(p => p.id === AppState.activeTryProjectId);
  if (!project) return;
  const comm = project.commercial || defaultCommercialForProject(project);
  const qty = Math.max(1, Number(document.getElementById('tryOrderQty')?.value) || 1);
  const country = document.getElementById('tryBuyerCountry')?.value || 'Kenya';
  const crossBorder = country.toLowerCase() !== (comm.originCountry || 'Kenya').toLowerCase();
  const unitPrice = AppState.activeTryTier === 'wholesale' ? Number(comm.wholesalePriceUSD || 40) : Number(comm.singlePriceUSD || 2.5);
  const subtotal = unitPrice * qty;
  const shipping = crossBorder ? (18 + qty * 6) : 3.5;
  const total = subtotal + shipping;
  document.getElementById('tryPriceSummaryBox').innerHTML = `
    <div>Subtotal: <strong>$${subtotal.toFixed(2)}</strong> &bull; Shipping: <strong>$${shipping.toFixed(2)}</strong></div>
    <div style="font-size:0.95rem;font-weight:900;color:var(--primary-dark);margin-top:2px;">Total: $${total.toFixed(2)}</div>
  `;
}

function renderTryStockists(comm) {
  const el = document.getElementById('tryStockistsList');
  if (!el) return;
  const list = comm.stockists || [];
  el.innerHTML = list.map(s => `
    <div class="step-card">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
        <strong>${escapeHtml(s.name)}</strong>
        <span style="color:var(--primary-dark);font-size:0.74rem;font-weight:800;">${escapeHtml(s.status)}</span>
      </div>
      <div style="font-size:0.78rem;color:var(--slate);">${escapeHtml(s.address)} (${escapeHtml(s.city)}, ${escapeHtml(s.country)})</div>
      <div style="font-size:0.74rem;color:var(--muted);margin-top:4px;">📞 ${escapeHtml(s.phone)} &bull; 🕒 ${escapeHtml(s.hours)}</div>
    </div>
  `).join('') || '<p style="font-size:0.82rem;color:var(--muted);">Campus outlet info available via direct order.</p>';
}

async function handleTryProductOrderSubmit(e) {
  e.preventDefault();
  const payload = {
    projectId: AppState.activeTryProjectId,
    buyerName: document.getElementById('tryBuyerName').value.trim(),
    buyerEmail: document.getElementById('tryBuyerEmail').value.trim(),
    buyerCountry: document.getElementById('tryBuyerCountry').value,
    buyerCity: document.getElementById('tryBuyerCity').value.trim(),
    tier: AppState.activeTryTier,
    quantity: Math.max(1, Number(document.getElementById('tryOrderQty').value) || 1)
  };

  if (AppState.isBackendOnline) {
    try {
      const res = await apiRequest('/api/marketplace/orders', { method: 'POST', body: JSON.stringify(payload) });
      AppState.marketplaceOrders.unshift(res.order);
      closeModal();
      renderMarketplaceOrders();
      showToast(`✅ Order ${res.order.id} placed ($${res.order.totalUSD.toFixed(2)})!`);
      return;
    } catch (err) {
      showToast('⚠️ ' + err.message);
      return;
    }
  }

  const project = AppState.projects.find(p => p.id === payload.projectId);
  const comm = (project && project.commercial) || defaultCommercialForProject(project || {});
  const crossBorder = payload.buyerCountry.toLowerCase() !== (comm.originCountry || 'Kenya').toLowerCase();
  const unitPrice = payload.tier === 'wholesale' ? Number(comm.wholesalePriceUSD || 40) : Number(comm.singlePriceUSD || 2.5);
  const subtotal = unitPrice * payload.quantity;
  const shipping = crossBorder ? (18 + payload.quantity * 6) : 3.5;

  AppState.marketplaceOrders.unshift({
    id: `AFOST-ORD-${Math.floor(1000 + Math.random() * 9000)}`,
    projectId: payload.projectId,
    productName: project ? project.title : 'Food Product',
    buyerName: payload.buyerName,
    buyerEmail: payload.buyerEmail,
    buyerCity: payload.buyerCity,
    buyerCountry: payload.buyerCountry,
    tier: payload.tier,
    quantity: payload.quantity,
    unitName: payload.tier === 'wholesale' ? comm.wholesaleUnit : comm.singleUnit,
    subtotalUSD: subtotal,
    shippingUSD: shipping,
    totalUSD: subtotal + shipping,
    studentPayoutUSD: Number((subtotal * 0.85).toFixed(2)),
    afostechRevenueUSD: Number((subtotal * 0.15).toFixed(2)),
    status: crossBorder ? 'Awaiting Cross-Border Export Dispatch' : 'Domestic Dispatch Scheduled (24h)'
  });
  saveOfflineStorage();
  closeModal();
  renderMarketplaceOrders();
  showToast('✅ Order confirmed!');
}

async function cycleOrderStatus(orderId) {
  if (AppState.isBackendOnline) {
    try {
      const res = await apiRequest(`/api/marketplace/orders/${orderId}/cycle`, { method: 'POST' });
      const idx = AppState.marketplaceOrders.findIndex(o => o.id === orderId);
      if (idx >= 0) AppState.marketplaceOrders[idx] = res.order;
      renderMarketplaceOrders();
      showToast(`📦 ${res.order.status}`);
      return;
    } catch (e) {}
  }
  const o = AppState.marketplaceOrders.find(x => x.id === orderId);
  if (!o) return;
  const list = ['Domestic Dispatch Scheduled (24h)', 'Dispatched via Cold-Chain Logistics', 'Delivered to Buyer'];
  o.status = list[(list.indexOf(o.status) + 1) % list.length];
  saveOfflineStorage();
  renderMarketplaceOrders();
}

// ============================================================================
// MARKETPLACE SHOPPING CART (PERSISTENT + MULTI-ITEM CHECKOUT)
// ============================================================================
function loadMarketplaceCart() {
  try {
    const raw = localStorage.getItem('afostech_marketplace_cart');
    AppState.cart = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(AppState.cart)) AppState.cart = [];
  } catch (e) {
    AppState.cart = [];
  }
  renderMarketplaceCartBadge();
}

function saveMarketplaceCart() {
  try {
    localStorage.setItem('afostech_marketplace_cart', JSON.stringify(AppState.cart || []));
  } catch (e) {}
  renderMarketplaceCartBadge();
}

function resolveCartLinePricing(item, buyerCountry = 'Kenya', isFirst = true) {
  const project = AppState.projects.find(p => p.id === item.projectId) || {};
  const comm = project.commercial || defaultCommercialForProject(project);
  const originCountry = comm.originCountry || item.originCountry || 'Kenya';
  const crossBorder = buyerCountry.toLowerCase() !== originCountry.toLowerCase();
  const effectiveTier = crossBorder ? 'wholesale' : (item.tier === 'wholesale' ? 'wholesale' : 'single');
  const unitPrice = effectiveTier === 'wholesale' ? Number(comm.wholesalePriceUSD || 40) : Number(comm.singlePriceUSD || 2.5);
  const unitName = effectiveTier === 'wholesale' ? (comm.wholesaleUnit || 'Wholesale Carton') : (comm.singleUnit || 'Sample Pack');
  const qty = Math.max(1, Number(item.quantity) || 1);
  const subtotal = Number((unitPrice * qty).toFixed(2));
  const shipping = Number((crossBorder ? ((isFirst ? 18 : 0) + qty * 6) : (isFirst ? 3.5 : 0)).toFixed(2));
  return {
    project,
    comm,
    originCountry,
    crossBorder,
    effectiveTier,
    unitPrice,
    unitName,
    qty,
    subtotal,
    shipping,
    total: Number((subtotal + shipping).toFixed(2)),
    studentPayout: Number((subtotal * 0.85).toFixed(2)),
    afostechRevenue: Number((subtotal * 0.15).toFixed(2))
  };
}

function getCartTotals(buyerCountry = 'Kenya') {
  const items = AppState.cart || [];
  let subtotalUSD = 0;
  let shippingUSD = 0;
  let studentPayoutUSD = 0;
  let afostechRevenueUSD = 0;
  let totalItemsQty = 0;
  let hasCrossBorderUpgrade = false;

  items.forEach((item, idx) => {
    const line = resolveCartLinePricing(item, buyerCountry, idx === 0);
    subtotalUSD += line.subtotal;
    shippingUSD += line.shipping;
    studentPayoutUSD += line.studentPayout;
    afostechRevenueUSD += line.afostechRevenue;
    totalItemsQty += line.qty;
    if (line.crossBorder && item.tier !== 'wholesale') hasCrossBorderUpgrade = true;
  });

  return {
    lineCount: items.length,
    totalItemsQty,
    subtotalUSD: Number(subtotalUSD.toFixed(2)),
    shippingUSD: Number(shippingUSD.toFixed(2)),
    totalUSD: Number((subtotalUSD + shippingUSD).toFixed(2)),
    studentPayoutUSD: Number(studentPayoutUSD.toFixed(2)),
    afostechRevenueUSD: Number(afostechRevenueUSD.toFixed(2)),
    hasCrossBorderUpgrade
  };
}

function renderMarketplaceCartBadge() {
  const badge = document.getElementById('mktCartCountBadge');
  const miniBar = document.getElementById('mktCartMiniBar');
  const miniSummary = document.getElementById('mktCartMiniSummary');
  const modalCount = document.getElementById('cartModalItemCount');

  const totals = getCartTotals('Kenya');
  if (badge) badge.textContent = String(totals.totalItemsQty);
  if (modalCount) modalCount.textContent = String(totals.totalItemsQty);
  if (miniBar && miniSummary) {
    if (totals.totalItemsQty > 0) {
      miniBar.style.display = 'flex';
      miniSummary.textContent = `🛍️ ${totals.totalItemsQty} item${totals.totalItemsQty === 1 ? '' : 's'} in cart • Subtotal: $${totals.subtotalUSD.toFixed(2)}`;
    } else {
      miniBar.style.display = 'none';
    }
  }
}

function addToMarketplaceCart(projectId, tier = 'single', qty = 1) {
  const project = AppState.projects.find(p => p.id === projectId);
  if (!project) return;
  const comm = project.commercial || defaultCommercialForProject(project);
  const safeTier = tier === 'wholesale' ? 'wholesale' : 'single';
  const safeQty = Math.max(1, Number(qty) || 1);

  const existing = AppState.cart.find(c => c.projectId === projectId && c.tier === safeTier);
  if (existing) {
    existing.quantity += safeQty;
  } else {
    AppState.cart.push({
      projectId,
      productName: project.title,
      image: project.image || 'assets/spirocracker.svg',
      originCountry: comm.originCountry || 'Kenya',
      tier: safeTier,
      quantity: safeQty
    });
  }
  saveMarketplaceCart();
  renderMarketplaceView();
  showToast(`🛍️ Added ${safeQty}x ${project.title} (${safeTier === 'wholesale' ? 'Wholesale' : 'Sample'}) to Cart!`);
}

function addActiveTryProductToCart() {
  if (!AppState.activeTryProjectId) return;
  const qty = Math.max(1, Number(document.getElementById('tryOrderQty')?.value) || 1);
  addToMarketplaceCart(AppState.activeTryProjectId, AppState.activeTryTier || 'single', qty);
  closeModal();
}

function updateCartItemQty(index, delta) {
  const item = AppState.cart[index];
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) AppState.cart.splice(index, 1);
  saveMarketplaceCart();
  renderMarketplaceView();
  renderMarketplaceCartModalBody();
}

function updateCartItemQtyByProduct(projectId, delta) {
  const idx = AppState.cart.findIndex(c => c.projectId === projectId);
  if (idx >= 0) updateCartItemQty(idx, delta);
}

function changeCartItemTier(index, tier) {
  const item = AppState.cart[index];
  if (!item) return;
  item.tier = tier === 'wholesale' ? 'wholesale' : 'single';
  saveMarketplaceCart();
  renderMarketplaceView();
  renderMarketplaceCartModalBody();
}

function removeCartItem(index) {
  AppState.cart.splice(index, 1);
  saveMarketplaceCart();
  renderMarketplaceView();
  renderMarketplaceCartModalBody();
}

function clearMarketplaceCart() {
  AppState.cart = [];
  saveMarketplaceCart();
  renderMarketplaceView();
  renderMarketplaceCartModalBody();
  showToast('🗑️ Cart cleared.');
}

function openMarketplaceCartModal() {
  if (AppState.appUser) {
    const nEl = document.getElementById('cartBuyerName');
    const eEl = document.getElementById('cartBuyerEmail');
    if (nEl && !nEl.value) nEl.value = AppState.appUser.name;
    if (eEl && !eEl.value) eEl.value = AppState.appUser.email || AppState.appUser.phone || '';
  }
  renderMarketplaceCartModalBody();
  const modal = document.getElementById('marketplaceCartModal');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function renderMarketplaceCartModalBody() {
  const listEl = document.getElementById('marketplaceCartItemsContainer');
  const formEl = document.getElementById('marketplaceCartCheckoutForm');
  const summaryEl = document.getElementById('cartTotalsSummaryBox');
  const crossNoteEl = document.getElementById('cartCrossBorderNote');
  if (!listEl) return;

  if (!AppState.cart.length) {
    listEl.innerHTML = `
      <div class="step-card" style="text-align:center;padding:24px 14px;">
        <div style="font-size:2rem;margin-bottom:6px;">🛍️</div>
        <h4 style="margin-bottom:6px;">Your Marketplace Cart is Empty</h4>
        <p style="font-size:0.8rem;color:var(--muted);margin-bottom:12px;">Add sample packs or wholesale boxes from AFOSTECH student innovations to order them together.</p>
        <button type="button" class="btn-primary js-modal-close" onclick="closeModal()">Browse Marketplace →</button>
      </div>
    `;
    if (formEl) formEl.style.display = 'none';
    renderMarketplaceCartBadge();
    return;
  }

  const buyerCountry = document.getElementById('cartBuyerCountry')?.value || 'Kenya';
  listEl.innerHTML = AppState.cart.map((item, idx) => {
    const line = resolveCartLinePricing(item, buyerCountry, idx === 0);
    return `
      <div class="cart-item-card">
        <img src="${escapeHtml(item.image || 'assets/spirocracker.svg')}" alt="${escapeHtml(item.productName)}" class="cart-item-thumb">
        <div class="cart-item-meta">
          <div style="font-size:0.86rem;font-weight:900;color:var(--navy);">${escapeHtml(item.productName)}</div>
          <div style="font-size:0.72rem;color:var(--muted);">Origin: ${escapeHtml(line.originCountry)} &bull; $${line.unitPrice.toFixed(2)} / unit</div>
          <select class="cart-tier-select" onchange="changeCartItemTier(${idx}, this.value)" ${line.crossBorder ? 'disabled' : ''}>
            <option value="single" ${line.effectiveTier === 'single' ? 'selected' : ''}>Sample (${escapeHtml(line.comm.singleUnit)})</option>
            <option value="wholesale" ${line.effectiveTier === 'wholesale' ? 'selected' : ''}>Wholesale (${escapeHtml(line.comm.wholesaleUnit)})</option>
          </select>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;">
          <div class="mkt-qty-stepper">
            <button type="button" class="mkt-qty-btn" onclick="updateCartItemQty(${idx}, -1)">−</button>
            <span>${item.quantity}</span>
            <button type="button" class="mkt-qty-btn" onclick="updateCartItemQty(${idx}, 1)">+</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <strong style="font-size:0.82rem;color:var(--primary-dark);">$${line.subtotal.toFixed(2)}</strong>
            <button type="button" style="background:none;border:none;color:#dc2626;font-weight:800;cursor:pointer;font-size:0.78rem;" onclick="removeCartItem(${idx})" title="Remove item">✕</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  const totals = getCartTotals(buyerCountry);
  if (crossNoteEl) {
    if (totals.hasCrossBorderUpgrade) {
      crossNoteEl.style.display = 'block';
      crossNoteEl.textContent = `🌍 Cross-border delivery to ${buyerCountry} automatically uses Wholesale Export boxes for international shipping compliance.`;
    } else {
      crossNoteEl.style.display = 'none';
    }
  }
  if (summaryEl) {
    summaryEl.innerHTML = `
      <div style="font-size:0.8rem;display:flex;flex-direction:column;gap:4px;">
        <div style="display:flex;justify-content:space-between;"><span>Items (${totals.totalItemsQty}):</span><strong>$${totals.subtotalUSD.toFixed(2)}</strong></div>
        <div style="display:flex;justify-content:space-between;"><span>Consolidated Shipping:</span><strong>$${totals.shippingUSD.toFixed(2)}</strong></div>
        <div style="display:flex;justify-content:space-between;font-size:0.98rem;font-weight:900;color:var(--primary-deep);border-top:1px solid #a7f3d0;padding-top:6px;margin-top:4px;">
          <span>Total Due:</span><span>$${totals.totalUSD.toFixed(2)}</span>
        </div>
        <div style="font-size:0.72rem;color:var(--primary-dark);margin-top:4px;">
          Revenue Split &bull; <strong>85% Student Innovators ($${totals.studentPayoutUSD.toFixed(2)})</strong> / <strong>15% AFOSTECH Grants ($${totals.afostechRevenueUSD.toFixed(2)})</strong>
        </div>
      </div>
    `;
  }
  if (formEl) formEl.style.display = 'block';
  renderMarketplaceCartBadge();
}

async function handleMarketplaceCartCheckout(e) {
  e.preventDefault();
  if (!AppState.cart.length) return;
  const buyerName = document.getElementById('cartBuyerName').value.trim();
  const buyerEmail = document.getElementById('cartBuyerEmail').value.trim();
  const buyerCountry = document.getElementById('cartBuyerCountry').value;
  const buyerCity = document.getElementById('cartBuyerCity').value.trim();

  const btn = document.getElementById('cartCheckoutSubmitBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Processing Order...'; }

  try {
    if (AppState.isBackendOnline) {
      const res = await apiRequest('/api/marketplace/cart/checkout', {
        method: 'POST',
        body: JSON.stringify({
          buyerName,
          buyerEmail,
          buyerCountry,
          buyerCity,
          items: AppState.cart.map(c => ({ projectId: c.projectId, tier: c.tier, quantity: c.quantity }))
        })
      });
      if (Array.isArray(res.orders)) {
        res.orders.slice().reverse().forEach(o => AppState.marketplaceOrders.unshift(o));
      }
      AppState.cart = [];
      saveMarketplaceCart();
      closeModal();
      renderMarketplaceView();
      showToast(`✅ Checked out ${res.summary?.itemCount || res.orders?.length || 1} product(s) — $${Number(res.summary?.totalUSD || 0).toFixed(2)}!`);
      return;
    }

    // Offline local checkout fallback
    const ordersBeforeClear = AppState.cart.map(c => ({ projectId: c.projectId, tier: c.tier, quantity: c.quantity }));
    AppState.cart.forEach((item, idx) => {
      const line = resolveCartLinePricing(item, buyerCountry, idx === 0);
      AppState.marketplaceOrders.unshift({
        id: `AFOST-ORD-${Math.floor(1000 + Math.random() * 9000)}-${idx + 1}`,
        projectId: item.projectId,
        productName: item.productName,
        buyerName,
        buyerEmail,
        buyerCity,
        buyerCountry,
        tier: line.effectiveTier,
        quantity: line.qty,
        unitName: line.unitName,
        subtotalUSD: line.subtotal,
        shippingUSD: line.shipping,
        totalUSD: line.total,
        studentPayoutUSD: line.studentPayout,
        afostechRevenueUSD: line.afostechRevenue,
        status: line.crossBorder ? 'Awaiting Cross-Border Export Dispatch' : 'Domestic Dispatch Scheduled (24h)'
      });
    });
    AppState.cart = [];
    saveMarketplaceCart();
    saveOfflineStorage();
    enqueueOfflineAction({
      type: 'cartCheckout',
      payload: {
        buyerName,
        buyerEmail,
        buyerCountry,
        buyerCity,
        items: ordersBeforeClear
      }
    });
    closeModal();
    renderMarketplaceView();
    showToast('✅ Cart orders saved! They will auto-sync when backend is connected.');
  } catch (err) {
    showToast('⚠️ ' + err.message);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Checkout All Items →'; }
  }
}

// ============================================================================
// SECTION 3 & 4: INNOVATIONS CATALOG & RESEARCH THESES (+ SUBMIT FOR LINKED INNOVATORS)
// ============================================================================
function setAppInnovCategory(cat) {
  AppState.innovCat = cat;
  populateAppSelects();
  renderInnovationsView();
}

function renderInnovationsView() {
  const grid = document.getElementById('appInnovationsGrid');
  const countEl = document.getElementById('appInnovationsCount');
  if (!grid) return;

  const q = (document.getElementById('searchInnovationsInput')?.value || '').toLowerCase().trim();
  const univId = document.getElementById('filterAppUniv')?.value || 'all';
  const sort = document.getElementById('filterAppSort')?.value || 'upvotes';

  let list = AppState.projects.filter(p => {
    if (AppState.innovCat !== 'all' && p.category !== AppState.innovCat) return false;
    if (univId !== 'all' && p.universityId !== univId) return false;
    if (q) {
      const hay = `${p.title} ${p.tagline} ${p.universityName} ${(p.ingredients || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (sort === 'upvotes') list.sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0));
  else if (sort === 'sensory') list.sort((a, b) => (b.sensoryScore || 0) - (a.sensoryScore || 0));
  else if (sort === 'sustainability') list.sort((a, b) => (b.sustainabilityScore || 0) - (a.sustainabilityScore || 0));
  else if (sort === 'title') list.sort((a, b) => a.title.localeCompare(b.title));

  if (countEl) countEl.textContent = `Showing ${list.length} AFOSTECH innovations`;

  grid.innerHTML = list.map(p => {
    const upvoted = AppState.upvotedIds.has(p.id);
    return `
      <article class="app-card" id="mkt-card-${escapeHtml(p.id)}">
        <div class="app-card-img-wrap" onclick="openProjectDetailModal('${escapeHtml(p.id)}')">
          <img src="${escapeHtml(p.image || 'assets/spirocracker.svg')}" alt="${escapeHtml(p.title)}">
          <span class="card-badge-tl">${escapeHtml(p.categoryLabel || p.category)}</span>
          <span class="card-badge-tr">${escapeHtml(p.universityName)}</span>
        </div>
        <div class="app-card-body">
          <h3 class="app-card-title">${escapeHtml(p.title)}</h3>
          <p class="app-card-desc">${escapeHtml(p.tagline)}</p>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;font-weight:800;">
            <span style="color:#b45309;">⭐ ${p.sensoryScore || 8.9}/10</span>
            <button type="button" class="feed-action-btn ${upvoted ? 'liked' : ''}" style="padding:4px 10px;" onclick="toggleProjectUpvote('${escapeHtml(p.id)}')">
              ${upvoted ? '❤️' : '🤍'} ${p.upvotes || 0}
            </button>
          </div>
          <div class="card-dual-btns">
            <button type="button" class="btn-try-product" onclick="openTryProductModal('${escapeHtml(p.id)}')">🛒 Try Product</button>
            <button type="button" class="btn-inspect" onclick="openProjectDetailModal('${escapeHtml(p.id)}')">Inspect →</button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

async function toggleProjectUpvote(projectId) {
  const proj = AppState.projects.find(p => p.id === projectId);
  if (!proj) return;
  if (AppState.isBackendOnline) {
    try {
      const res = await apiRequest(`/api/projects/${projectId}/upvote`, { method: 'POST' });
      proj.upvotes = res.upvotes;
      if (res.upvoted) AppState.upvotedIds.add(projectId);
      else AppState.upvotedIds.delete(projectId);
      renderInnovationsView();
      return;
    } catch (e) {}
  }
  const has = AppState.upvotedIds.has(projectId);
  if (has) { AppState.upvotedIds.delete(projectId); proj.upvotes = Math.max(0, (proj.upvotes || 1) - 1); }
  else { AppState.upvotedIds.add(projectId); proj.upvotes = (proj.upvotes || 0) + 1; }
  renderInnovationsView();
}

function openProjectDetailModal(projectId) {
  const p = AppState.projects.find(x => x.id === projectId);
  if (!p) return;
  document.getElementById('appDetailKicker').textContent = `${p.universityName} • ${p.categoryLabel || p.category}`;
  document.getElementById('appDetailTitle').textContent = p.title;

  const nutRows = Object.entries(p.nutritionPer100g || {}).map(([k, v]) => `
    <div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid #e2e8f0;font-size:0.8rem;">
      <span>${escapeHtml(k)}</span><strong>${escapeHtml(v)}</strong>
    </div>
  `).join('');

  const teamRows = (p.authors || []).map(a => `
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;font-size:0.8rem;">
      <strong>${escapeHtml(a.name)}</strong> &bull; ${escapeHtml(a.role || 'Researcher')}
      ${a.contribution ? `<div style="color:var(--muted);font-size:0.75rem;">${escapeHtml(a.contribution)}</div>` : ''}
    </div>
  `).join('');

  document.getElementById('appDetailBody').innerHTML = `
    <img src="${escapeHtml(p.image || 'assets/spirocracker.svg')}" alt="${escapeHtml(p.title)}" style="width:100%;max-height:220px;object-fit:cover;border-radius:12px;margin-bottom:12px;">
    <p style="font-size:0.86rem;color:var(--slate-dark);margin-bottom:12px;">${escapeHtml(p.summary || p.tagline)}</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
      <button type="button" class="btn-primary" onclick="closeModal(); switchAppTab('marketplace'); openTryProductModal('${escapeHtml(p.id)}')">🛒 Try / Order Product</button>
    </div>
    ${nutRows ? `<div class="step-card"><h4>Nutrition Profile (Per 100g)</h4>${nutRows}</div>` : ''}
    ${teamRows ? `<div class="step-card"><h4>Research Team</h4><div style="display:flex;flex-direction:column;gap:8px;">${teamRows}</div></div>` : ''}
  `;
  const m = document.getElementById('appDetailModal');
  if (m) { m.classList.add('active'); document.body.style.overflow = 'hidden'; }
}

function renderThesesView() {
  const grid = document.getElementById('appThesesGrid');
  if (!grid) return;

  const q = (document.getElementById('searchAppThesesInput')?.value || '').toLowerCase().trim();
  const univId = document.getElementById('filterAppThesesUniv')?.value || 'all';
  const sort = document.getElementById('filterAppThesesSort')?.value || 'comments';

  let list = AppState.theses.filter(t => {
    if (univId !== 'all' && t.universityId !== univId) return false;
    if (q) {
      const hay = `${t.title} ${t.author} ${t.abstract} ${(t.keywords || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (sort === 'comments') list.sort((a, b) => (b.comments || []).length - (a.comments || []).length);
  else if (sort === 'downloads') list.sort((a, b) => ((b.file && b.file.downloadsCount) || 0) - ((a.file && a.file.downloadsCount) || 0));
  else if (sort === 'views') list.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));

  grid.innerHTML = list.map(t => `
    <article class="app-card">
      <div class="app-card-body">
        <div style="display:flex;justify-content:space-between;gap:8px;font-size:0.74rem;font-weight:800;color:var(--primary-dark);">
          <span>${escapeHtml(t.universityName)}</span>
          <span>${escapeHtml(t.dateSubmitted || '2026')}</span>
        </div>
        <h3 class="app-card-title">${escapeHtml(t.title)}</h3>
        <div style="font-size:0.78rem;color:var(--slate);font-weight:700;">👤 ${escapeHtml(t.author)} &bull; ${escapeHtml(t.authorDegree || '')}</div>
        <p class="app-card-desc">${escapeHtml((t.abstract || '').slice(0, 150))}...</p>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.75rem;color:var(--muted);">
          <span>💬 ${(t.comments || []).length} reviews</span>
          <span>📥 ${(t.file && t.file.downloadsCount) || 0} downloads</span>
        </div>
        <button type="button" class="btn-primary" style="width:100%;" onclick="openThesisDetailModal('${escapeHtml(t.id)}')">Read Abstract &amp; Peer Review →</button>
      </div>
    </article>
  `).join('');
}

function openThesisDetailModal(thesisId) {
  const t = AppState.theses.find(x => x.id === thesisId);
  if (!t) return;
  document.getElementById('appDetailKicker').textContent = `${t.universityName} • ${t.authorDegree || 'Research Thesis'}`;
  document.getElementById('appDetailTitle').textContent = t.title;

  const comms = (t.comments || []).map(c => `
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;font-size:0.8rem;margin-bottom:6px;">
      <strong>${escapeHtml(c.author)}</strong> <small style="color:var(--muted);">(${escapeHtml(c.role || 'Peer Reviewer')})</small>
      <div>${escapeHtml(c.content || c.text)}</div>
    </div>
  `).join('');

  document.getElementById('appDetailBody').innerHTML = `
    <div style="font-size:0.82rem;margin-bottom:10px;">
      <strong>Author:</strong> ${escapeHtml(t.author)} &bull; <strong>Supervisors:</strong> ${escapeHtml(t.supervisors || 'Department Faculty')}
    </div>
    <div class="step-card"><h4>Abstract</h4><p style="font-size:0.84rem;">${escapeHtml(t.abstract)}</p></div>
    <div style="margin-bottom:14px;">
      <button type="button" class="btn-primary" onclick="downloadThesisDoc('${escapeHtml(t.id)}')">📥 Download Manuscript (${escapeHtml((t.file && t.file.fileSize) || 'PDF')})</button>
    </div>
    <div class="step-card">
      <h4>Peer Review Discussion</h4>
      <form onsubmit="submitAppThesisComment('${escapeHtml(t.id)}', event)" style="display:flex;gap:6px;margin-bottom:10px;">
        <input type="text" id="thCommInput-${escapeHtml(t.id)}" class="form-control" placeholder="Add scientific peer critique..." required>
        <button type="submit" class="btn-primary" style="white-space:nowrap;">Post</button>
      </form>
      ${comms || '<p style="font-size:0.8rem;color:var(--muted);">No peer reviews yet.</p>'}
    </div>
  `;
  const m = document.getElementById('appDetailModal');
  if (m) { m.classList.add('active'); document.body.style.overflow = 'hidden'; }
}

async function downloadThesisDoc(thesisId) {
  const t = AppState.theses.find(x => x.id === thesisId);
  if (!t) return;
  if (AppState.isBackendOnline) {
    try {
      const res = await apiRequest(`/api/theses/${thesisId}/download`, { method: 'POST' });
      if (t.file) t.file.downloadsCount = res.downloadsCount;
    } catch (e) {}
  } else if (t.file) {
    t.file.downloadsCount = (t.file.downloadsCount || 0) + 1;
    saveOfflineStorage();
  }
  renderThesesView();
  showToast(`📥 Preparing download for "${t.title.slice(0, 32)}..."`);
}

async function submitAppThesisComment(thesisId, e) {
  e.preventDefault();
  const text = document.getElementById(`thCommInput-${thesisId}`)?.value.trim();
  if (!text) return;
  const author = AppState.appUser ? AppState.appUser.name : 'App Reader';
  const role = AppState.appUser ? AppState.appUser.profession : 'Food Science Reader';

  if (AppState.isBackendOnline) {
    try {
      const res = await apiRequest(`/api/theses/${thesisId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ author, role, content: text })
      });
      const t = AppState.theses.find(x => x.id === thesisId);
      if (t) { t.comments = t.comments || []; t.comments.push(res.comment); }
      openThesisDetailModal(thesisId);
      renderThesesView();
      showToast('💬 Peer comment saved!');
      return;
    } catch (err) {
      showToast('⚠️ ' + err.message);
      return;
    }
  }
  const t = AppState.theses.find(x => x.id === thesisId);
  if (t) {
    t.comments = t.comments || [];
    t.comments.push({ id: 'tc-' + Date.now(), author, role, content: text, date: 'Just now' });
    saveOfflineStorage();
    openThesisDetailModal(thesisId);
    renderThesesView();
  }
}

// ============================================================================
// INNOVATOR SUBMISSIONS FROM APP (INNOVATIONS & THESES)
// ============================================================================
function requireLinkedInnovator(actionLabel) {
  if (!AppState.appUser) {
    showToast(`🔒 Sign up or sign in with your AFOSTECH email to ${actionLabel}.`);
    openProfileSection();
    return false;
  }
  if (!AppState.appUser.canSubmitAFOSTECH) {
    showToast(`🎓 Link your verified AFOSTECH email in Profile to ${actionLabel}.`);
    openProfileSection();
    return false;
  }
  return true;
}

function openSubmitInnovationModal() {
  if (!requireLinkedInnovator('submit an innovation')) return;
  const m = document.getElementById('submitInnovationModal');
  if (m) { m.classList.add('active'); document.body.style.overflow = 'hidden'; }
}

function handleInnovationPhotoFile(input) {
  const file = input?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    AppState.pendingInnImageDataUrl = e.target.result;
    document.getElementById('innImageDataUrl').value = e.target.result;
    document.getElementById('innPhotoThumb').src = e.target.result;
    document.getElementById('innPhotoStatus').textContent = `Uploaded: ${file.name}`;
  };
  reader.readAsDataURL(file);
}

async function handleSubmitInnovation(e) {
  e.preventDefault();
  if (!requireLinkedInnovator('submit an innovation')) return;

  const title = document.getElementById('innTitle').value.trim();
  const tagline = document.getElementById('innTagline').value.trim();
  const category = document.getElementById('innCategory').value;
  const universityId = document.getElementById('innUniversity').value;
  const ingredients = document.getElementById('innIngredients').value.split(',').map(s => s.trim()).filter(Boolean);
  const summary = document.getElementById('innSummary').value.trim();
  const image = document.getElementById('innImageDataUrl').value || 'assets/spirocracker.svg';

  if (AppState.isBackendOnline) {
    try {
      const res = await apiRequest('/api/projects', {
        method: 'POST',
        body: JSON.stringify({ title, tagline, category, universityId, ingredients, summary, image })
      });
      AppState.projects.unshift(normalizeProjectList([res.project])[0]);
      document.getElementById('appSubmitInnovationForm').reset();
      closeModal();
      syncAllUI();
      showToast('🚀 Innovation published to AFOSTECH & Marketplace!');
      return;
    } catch (err) {
      showToast('⚠️ ' + err.message);
      return;
    }
  }

  const univ = AppState.universities.find(u => u.id === universityId);
  const proj = normalizeProjectList([{
    id: 'custom-' + Date.now(),
    title, tagline, category, categoryLabel: category.toUpperCase(),
    universityId, universityName: univ ? univ.name : 'Partner University',
    authors: [{ name: AppState.appUser.name, role: 'Lead Innovator' }],
    upvotes: 1, sensoryScore: 8.9, sustainabilityScore: 4.8,
    summary, ingredients, image
  }])[0];
  AppState.projects.unshift(proj);
  saveOfflineStorage();
  document.getElementById('appSubmitInnovationForm').reset();
  closeModal();
  syncAllUI();
  showToast('🚀 Innovation published!');
}

function openSubmitThesisModal() {
  if (!requireLinkedInnovator('submit a research thesis')) return;
  const m = document.getElementById('submitThesisModal');
  if (m) { m.classList.add('active'); document.body.style.overflow = 'hidden'; }
}

async function handleSubmitThesis(e) {
  e.preventDefault();
  if (!requireLinkedInnovator('submit a research thesis')) return;

  const title = document.getElementById('thTitle').value.trim();
  const tagline = document.getElementById('thTagline').value.trim();
  const category = document.getElementById('thCategory').value;
  const universityId = document.getElementById('thUniversity').value;
  const supervisors = document.getElementById('thSupervisors').value.trim();
  const keywords = document.getElementById('thKeywords').value.split(',').map(s => s.trim()).filter(Boolean);
  const abstract = document.getElementById('thAbstract').value.trim();

  if (AppState.isBackendOnline) {
    try {
      const res = await apiRequest('/api/theses', {
        method: 'POST',
        body: JSON.stringify({ title, tagline, category, universityId, supervisors, keywords, abstract })
      });
      AppState.theses.unshift(res.thesis);
      document.getElementById('appSubmitThesisForm').reset();
      closeModal();
      syncAllUI();
      showToast('📚 Thesis indexed to AFOSTECH Repository!');
      return;
    } catch (err) {
      showToast('⚠️ ' + err.message);
      return;
    }
  }

  const univ = AppState.universities.find(u => u.id === universityId);
  AppState.theses.unshift({
    id: 'thesis-' + Date.now(),
    title, tagline, category, universityId,
    universityName: univ ? univ.shortName : 'Partner Univ',
    author: AppState.appUser.name,
    authorDegree: AppState.appUser.profession,
    supervisors: supervisors || 'Department Faculty',
    abstract, keywords,
    dateSubmitted: 'November 2026',
    file: { fileSize: '3.4 MB', downloadsCount: 1 },
    viewsCount: 1,
    comments: []
  });
  saveOfflineStorage();
  document.getElementById('appSubmitThesisForm').reset();
  closeModal();
  syncAllUI();
  showToast('📚 Thesis published!');
}

// ============================================================================
// SECTION 5: AFOSTECH CONSORTIUM HUB (Dashboard, Leaderboard, Honour Board, News, About)
// ============================================================================
function switchPortalSubtab(sub) {
  AppState.portalSubtab = sub || 'overview';
  document.querySelectorAll('.portal-subtab').forEach(b => b.classList.toggle('active', b.getAttribute('data-sub') === AppState.portalSubtab));
  renderPortalSubView();
}

function renderPortalSubView() {
  const el = document.getElementById('portalSubContent');
  if (!el) return;

  // Normal / Public App Users: show About AFOSTECH, Current Achievements, and Join Prompt ONLY
  if (!isAfostechMember()) {
    const ach = AppState.achievements || { universitiesCount: 7, scientistsCount: 23, prototypesCount: 8, patentsCount: 8 };
    const joinUrl = buildJoinAfostechUrl();
    el.innerHTML = `
      <div class="section-hero-banner">
        <div>
          <span class="banner-kicker">Association of Food Science &amp; Technology Students &bull; Est. 1997</span>
          <h2>About AFOSTECH &amp; Achievements</h2>
          <p>
            AFOSTECH unites collegiate food science and human nutrition innovators across accredited African universities to bridge classroom research, sensory science, agro-waste upcycling, and malnutrition eradication.
          </p>
        </div>
      </div>

      <div class="portal-stats-grid">
        <div class="portal-stat-box"><div class="portal-stat-num">${ach.universitiesCount}+</div><div class="portal-stat-label">Partner Universities</div></div>
        <div class="portal-stat-box"><div class="portal-stat-num">${ach.scientistsCount}+</div><div class="portal-stat-label">Student Scientists</div></div>
        <div class="portal-stat-box"><div class="portal-stat-num">${ach.prototypesCount}+</div><div class="portal-stat-label">Validated Prototypes</div></div>
        <div class="portal-stat-box"><div class="portal-stat-num">${ach.patentsCount}+</div><div class="portal-stat-label">Patent Filings</div></div>
      </div>

      <div class="profile-card">
        <h3 style="font-size:1.02rem;font-weight:900;margin-bottom:8px;">🏆 Current Consortium Milestones</h3>
        <div style="display:flex;flex-direction:column;gap:8px;font-size:0.83rem;color:var(--slate-dark);">
          <div>✅ Inter-university blind sensory panels and competitive Food Innovation Pitch Cups across East, West, and Southern Africa.</div>
          <div>✅ Commercialization pathway allocating <strong>85%</strong> direct revenue to student innovators and <strong>15%</strong> to collegiate research grants.</div>
          <div>✅ Open-access food biotechnology breakthroughs spanning biofortified staples, clean fermentation, and edible marine packaging.</div>
        </div>
      </div>

      <div class="afostech-link-banner" style="padding:18px 16px;">
        <div style="font-size:0.72rem;font-weight:900;text-transform:uppercase;letter-spacing:0.6px;color:var(--primary-dark);margin-bottom:4px;">
          Membership Eligibility &amp; Verification
        </div>
        <h3 style="font-size:1.05rem;font-weight:900;color:var(--navy);margin-bottom:6px;">
          Join the AFOSTECH Organization
        </h3>
        <p style="font-size:0.82rem;color:var(--slate-dark);line-height:1.5;margin-bottom:12px;">
          Full access to <strong>Innovations Submission</strong>, <strong>Research Theses Repository</strong>, and <strong>University Consortium Portals</strong> is reserved exclusively for <strong>food scientists in training or practice</strong> to uphold scientific credibility. All applicants undergo <strong>institutional authentication via University Admission No.</strong>
          ${AppState.appUser ? `<br><span style="color:var(--primary-dark);font-weight:700;">✓ Signed in as ${escapeHtml(AppState.appUser.name)} — your app account details will carry over so you only enter your institutional verification details.</span>` : ''}
        </p>
        <div class="card-dual-btns">
          <a href="${escapeHtml(joinUrl)}" onclick="navigateToJoinAfostech(event)" class="btn-try-product" style="text-decoration:none;">🎓 Join AFOSTECH Portal →</a>
          <button type="button" class="btn-outline" onclick="setProfileAuthMode('signin'); openProfileSection();">Already Verified? Sign In</button>
        </div>
      </div>
    `;
    return;
  }

  const sub = AppState.portalSubtab;

  if (sub === 'overview') {
    el.innerHTML = `
      <div class="section-hero-banner">
        <div>
          <span class="banner-kicker">Consortium Overview</span>
          <h2>AFOSTECH Inter-University Hub</h2>
          <p>Access live campus standings, verified student inventors on the Board of Honour, pitch cup news, and partner universities directly in this app.</p>
        </div>
        <a href="${escapeHtml(getMainPortalNavUrl())}" class="btn-outline" style="background:white;text-decoration:none;">Open Full Web Portal ↗</a>
      </div>
      <div class="portal-stats-grid">
        <div class="portal-stat-box"><div class="portal-stat-num">${AppState.universities.length}</div><div class="portal-stat-label">Universities</div></div>
        <div class="portal-stat-box"><div class="portal-stat-num">${AppState.innovators.length}+</div><div class="portal-stat-label">Verified Innovators</div></div>
        <div class="portal-stat-box"><div class="portal-stat-num">${AppState.projects.length}</div><div class="portal-stat-label">Innovations</div></div>
        <div class="portal-stat-box"><div class="portal-stat-num">${AppState.theses.length}</div><div class="portal-stat-label">Theses</div></div>
      </div>
      <div class="profile-card">
        <h3 style="font-size:1rem;font-weight:900;margin-bottom:8px;">Quick Jumps</h3>
        <div class="card-dual-btns">
          <button type="button" class="btn-try-product" onclick="switchAppTab('innovations')">🔬 Browse Innovations</button>
          <button type="button" class="btn-inspect" onclick="switchPortalSubtab('leaderboard')">🏆 Standings</button>
          <button type="button" class="btn-outline" onclick="switchPortalSubtab('honour')">🎖️ Honour Board</button>
          <button type="button" class="btn-outline" onclick="switchPortalSubtab('about')">🏛️ Partner Campuses</button>
        </div>
      </div>
    `;
  } else if (sub === 'leaderboard') {
    const ranked = [...AppState.universities].sort((a, b) => (a.rank || 99) - (b.rank || 99));
    el.innerHTML = `
      <div class="profile-card">
        <h3 style="font-size:1.05rem;font-weight:900;margin-bottom:10px;">🏆 Inter-University Innovation Leaderboard</h3>
        <div class="table-scroll-wrap">
          <table class="portal-table">
            <thead><tr><th>#</th><th>University</th><th>Country</th><th>Points</th></tr></thead>
            <tbody>
              ${ranked.map((u, i) => `
                <tr>
                  <td><strong>${i + 1}</strong></td>
                  <td><strong>${escapeHtml(u.name)}</strong><br><small style="color:var(--muted);">${escapeHtml(u.strengths || '')}</small></td>
                  <td>${escapeHtml(u.country)}</td>
                  <td><strong style="color:var(--primary-dark);">${u.calculatedPoints || u.totalPoints || 3000}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (sub === 'honour') {
    el.innerHTML = `
      <div class="app-cards-grid">
        ${AppState.innovators.map(inn => `
          <div class="app-card"><div class="app-card-body">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <strong style="font-size:0.95rem;">${escapeHtml(inn.name)}</strong>
              <span class="feed-topic-pill">${inn.verified ? '✓ Verified' : 'Innovator'}</span>
            </div>
            <div style="font-size:0.78rem;color:var(--primary-dark);font-weight:800;">${escapeHtml(inn.universityShortName || inn.universityName || '')} &bull; ${escapeHtml(inn.degree || '')}</div>
            <p style="font-size:0.8rem;color:var(--slate);">${escapeHtml(inn.bio || '')}</p>
            ${inn.productName ? `<div style="font-size:0.76rem;font-weight:800;">🔬 ${escapeHtml(inn.productName)}</div>` : ''}
          </div></div>
        `).join('')}
      </div>
    `;
  } else if (sub === 'news') {
    el.innerHTML = `
      <div class="app-cards-grid">
        ${AppState.news.map(n => `
          <div class="app-card"><div class="app-card-body">
            <span class="feed-topic-pill" style="align-self:flex-start;">${escapeHtml(n.badge || 'Bulletin')}</span>
            <h3 class="app-card-title">${escapeHtml(n.title)}</h3>
            <div style="font-size:0.74rem;color:var(--muted);">📅 ${escapeHtml(n.date)}</div>
            <p class="app-card-desc">${escapeHtml(n.summary)}</p>
          </div></div>
        `).join('')}
      </div>
    `;
  } else if (sub === 'about') {
    el.innerHTML = `
      <div class="profile-card">
        <h3 style="font-size:1.05rem;font-weight:900;margin-bottom:8px;">🏛️ About AFOSTECH (Est. 1997)</h3>
        <p style="font-size:0.84rem;color:var(--slate);margin-bottom:10px;">
          The Association of Food Science and Technology Students unites collegiate innovators across Africa to commercialize student prototypes, verify research theses, and combat malnutrition.
        </p>
      </div>
      <div class="app-cards-grid">
        ${AppState.universities.map(u => `
          <div class="app-card"><div class="app-card-body">
            <h4 class="app-card-title">${escapeHtml(u.name)}</h4>
            <div style="font-size:0.76rem;color:var(--primary-dark);font-weight:800;">📍 ${escapeHtml(u.city || '')}, ${escapeHtml(u.country)}</div>
            <div style="font-size:0.78rem;color:var(--slate);">Lead: ${escapeHtml(u.chapterLead || 'Faculty Lead')}</div>
            <div style="font-size:0.76rem;color:var(--muted);">${escapeHtml(u.strengths || '')}</div>
          </div></div>
        `).join('')}
      </div>
    `;
  }
}

// ============================================================================
// SECTION 6: ACCOUNT SIGN UP / SIGN IN / PROFILE & AFOSTECH EMAIL LINKING
// ============================================================================
function setProfileAuthMode(mode) {
  AppState.profileAuthMode = mode;
  renderProfileView();
}

function setProfileSubTab(tab) {
  AppState.profileSubTab = tab;
  renderProfileView();
}

function handleProfileAvatarSelected(input, targetPreviewImgId) {
  const file = input?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    AppState.pendingAuthAvatarDataUrl = e.target.result;
    const prev = document.getElementById(targetPreviewImgId);
    if (prev) {
      prev.src = e.target.result;
      prev.style.display = 'block';
    }
    showToast('🖼️ Profile picture ready!');
  };
  reader.readAsDataURL(file);
}

function renderProfileView() {
  const el = document.getElementById('profileViewContent');
  if (!el) return;
  const u = AppState.appUser;

  if (!u) {
    const isSignUp = AppState.profileAuthMode !== 'signin';
    el.innerHTML = `
      <div class="profile-card">
        <div class="auth-switch-tabs">
          <button type="button" class="auth-switch-btn ${isSignUp ? 'active' : ''}" onclick="setProfileAuthMode('signup')">Create Account</button>
          <button type="button" class="auth-switch-btn ${!isSignUp ? 'active' : ''}" onclick="setProfileAuthMode('signin')">Sign In</button>
        </div>

        ${isSignUp ? `
          <div class="afostech-link-banner">
            <strong>🎓 AFOSTECH Innovator?</strong> Create your app account using the <strong>same email used for AFOSTECH sign-in</strong> to automatically link your verified campus profile and submit innovations &amp; theses here.
          </div>
          <form onsubmit="handleAppRegister(event)">
            <div class="form-group">
              <label class="form-label">Profile Picture Frame (Optional)</label>
              <div style="display:flex;align-items:center;gap:12px;">
                <div class="profile-hero-frame" style="width:54px;height:54px;">
                  <div class="profile-hero-inner">
                    <img id="regAvatarPreview" src="" alt="" style="display:none;">
                    <span>📷</span>
                  </div>
                </div>
                <input type="file" class="form-control" accept="image/*" onchange="handleProfileAvatarSelected(this, 'regAvatarPreview')">
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label" for="regName">Full Name *</label>
                <input type="text" id="regName" class="form-control" required placeholder="e.g. Dr. Faith Wanjiru">
              </div>
              <div class="form-group">
                <label class="form-label" for="regProfession">Profession *</label>
                <input type="text" id="regProfession" class="form-control" required placeholder="e.g. Food Technologist, Chef, Nutritionist">
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label" for="regEmail">Email Address *</label>
                <input type="email" id="regEmail" class="form-control" required placeholder="you@example.com or AFOSTECH email">
              </div>
              <div class="form-group">
                <label class="form-label" for="regPhone">Phone Number (Optional)</label>
                <input type="tel" id="regPhone" class="form-control" placeholder="+254 7XX XXX XXX">
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="regAbout">About You (Optional — you can also add this later in Profile)</label>
              <textarea id="regAbout" class="form-control" rows="2" placeholder="Your food science focus, laboratory work, or culinary interests..."></textarea>
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label" for="regPassword">Password *</label>
                <div class="password-wrapper">
                  <input type="password" id="regPassword" class="form-control" required minlength="4" placeholder="Create password">
                  <button type="button" class="btn-password-toggle" onclick="toggleAppPasswordVisibility('regPassword', this)" aria-label="Show password" title="Show password">
                    <svg class="eye-icon eye-show" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    <svg class="eye-icon eye-hide" style="display:none;" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                  </button>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="regConfirmPassword">Confirm Password *</label>
                <div class="password-wrapper">
                  <input type="password" id="regConfirmPassword" class="form-control" required minlength="4" placeholder="Confirm password">
                  <button type="button" class="btn-password-toggle" onclick="toggleAppPasswordVisibility('regConfirmPassword', this)" aria-label="Show password" title="Show password">
                    <svg class="eye-icon eye-show" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    <svg class="eye-icon eye-hide" style="display:none;" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                  </button>
                </div>
              </div>
            </div>
            <button type="submit" class="btn-primary" style="width:100%;">Create Account &amp; Save Profile →</button>
          </form>
        ` : `
          <form onsubmit="handleAppSignIn(event)">
            <p style="font-size:0.82rem;color:var(--slate);margin-bottom:12px;">
              Already have an <strong>AFOSTECH Website</strong> account (e.g. Faith Wanjiru)? Sign in with that exact email &amp; password to unlock your unified profile automatically — no second account required!
            </p>
            <div class="form-group">
              <label class="form-label" for="loginEmail">Email Address *</label>
              <input type="email" id="loginEmail" class="form-control" required placeholder="you@example.com">
            </div>
            <div class="form-group">
              <label class="form-label" for="loginPassword">Password *</label>
              <div class="password-wrapper">
                <input type="password" id="loginPassword" class="form-control" required placeholder="Enter password">
                <button type="button" class="btn-password-toggle" onclick="toggleAppPasswordVisibility('loginPassword', this)" aria-label="Show password" title="Show password">
                  <svg class="eye-icon eye-show" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                  <svg class="eye-icon eye-hide" style="display:none;" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                </button>
              </div>
            </div>
            <button type="submit" class="btn-primary" style="width:100%;">Sign In to App →</button>
          </form>
        `}
      </div>
    `;
    return;
  }

  const badgeStatus = getUserInnovatorBadgeStatus(u);
  const initials = (u.name || 'FS').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const myPosts = AppState.feedPosts.filter(p => (p.appAccountId && p.appAccountId === u.id) || (p.authorName && p.authorName.toLowerCase() === u.name.toLowerCase()));

  el.innerHTML = `
    <div class="profile-card">
      <div class="profile-hero">
        <div class="profile-hero-frame">
          <div class="profile-hero-inner">
            <img id="profHeroAvatarImg" src="${escapeHtml(u.avatarUrl || '')}" alt="" style="${u.avatarUrl ? '' : 'display:none;'}">
            ${u.avatarUrl ? '' : `<span>${escapeHtml(initials)}</span>`}
          </div>
        </div>
        <div style="min-width:0;flex:1;">
          <h2 style="font-size:1.15rem;font-weight:900;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">${escapeHtml(u.name)} ${renderInnovatorTickHTML(badgeStatus.isInnovator, badgeStatus.isVerified)}</h2>
          <div style="font-size:0.82rem;font-weight:800;color:var(--primary-dark);">${escapeHtml(u.profession)}</div>
          <div style="font-size:0.75rem;color:var(--muted);word-break:break-word;">${escapeHtml(u.email)} ${u.phone ? ' • ' + escapeHtml(u.phone) : ''}</div>
        </div>
      </div>

      ${u.about ? `<p style="font-size:0.84rem;color:var(--slate-dark);background:#f8fafc;padding:10px 12px;border-radius:10px;border:1px solid var(--border);margin-bottom:12px;">${escapeHtml(u.about)}</p>` : ''}

      <div class="afostech-link-banner">
        ${u.isAFOSTECHLinked ? `
          <div style="font-weight:900;color:var(--primary-deep);margin-bottom:4px;">✅ Linked to AFOSTECH Account (${escapeHtml(u.linkedAfostechUser?.universityShortName || 'AFOSTECH Member')})</div>
          <div style="font-size:0.78rem;color:var(--slate);margin-bottom:10px;">
            Admission / ID: <strong>${escapeHtml(u.linkedAfostechUser?.admissionNo || 'Staff Official')}</strong> &bull; ${escapeHtml(u.linkedAfostechUser?.membershipStatus || 'Authenticated')}
          </div>
          ${u.canSubmitAFOSTECH ? `
            <div class="card-dual-btns">
              <button type="button" class="btn-try-product" onclick="openSubmitInnovationModal()">🔬 + Submit Innovation</button>
              <button type="button" class="btn-inspect" onclick="openSubmitThesisModal()">📚 + Submit Thesis</button>
            </div>
          ` : ''}
        ` : `
          <div style="font-weight:800;color:var(--navy);margin-bottom:2px;">🔗 AFOSTECH Link Status: Community Account</div>
          <div style="font-size:0.76rem;color:var(--slate);margin-bottom:8px;">Already a food science student or practitioner? Join AFOSTECH using your existing app profile (you&rsquo;ll only need to add your university &amp; admission no.).</div>
          <a href="${escapeHtml(buildJoinAfostechUrl())}" onclick="navigateToJoinAfostech(event)" class="btn-try-product" style="display:inline-flex;text-decoration:none;">🎓 Join AFOSTECH (Carry Over Profile) →</a>
        `}
      </div>

      <div class="auth-switch-tabs">
        <button type="button" class="auth-switch-btn ${AppState.profileSubTab === 'edit' ? 'active' : ''}" onclick="setProfileSubTab('edit')">Edit Profile</button>
        <button type="button" class="auth-switch-btn ${AppState.profileSubTab === 'activity' ? 'active' : ''}" onclick="setProfileSubTab('activity')">My Posts (${myPosts.length}) &amp; Inbox</button>
      </div>

      ${AppState.profileSubTab === 'edit' ? `
        <form onsubmit="handleProfileSave(event)">
          <div class="form-group">
            <label class="form-label">Change Profile Picture Frame</label>
            <input type="file" class="form-control" accept="image/*" onchange="handleProfileAvatarSelected(this, 'profHeroAvatarImg')">
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label" for="profEditName">Full Name *</label>
              <input type="text" id="profEditName" class="form-control" required value="${escapeHtml(u.name)}">
            </div>
            <div class="form-group">
              <label class="form-label" for="profEditProfession">Profession *</label>
              <input type="text" id="profEditProfession" class="form-control" required value="${escapeHtml(u.profession)}">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="profEditPhone">Phone Number (Optional)</label>
            <input type="tel" id="profEditPhone" class="form-control" value="${escapeHtml(u.phone || '')}" placeholder="Optional phone number">
          </div>
          <div class="form-group">
            <label class="form-label" for="profEditAbout">About (Bio &amp; Work Focus)</label>
            <textarea id="profEditAbout" class="form-control" rows="3" placeholder="Add or update details about your food science or industry background...">${escapeHtml(u.about || '')}</textarea>
          </div>
          <div class="card-dual-btns">
            <button type="submit" class="btn-try-product">Save Profile Changes</button>
            <button type="button" class="btn-outline" onclick="handleAppLogout()">Sign Out</button>
          </div>
        </form>
      ` : `
        <div style="margin-bottom:14px;">
          <h4 style="font-size:0.9rem;font-weight:900;margin-bottom:8px;">✉️ Direct Messages Inbox (${AppState.messages.length})</h4>
          ${AppState.messages.map(m => {
            const isRead = Boolean(m.isRead || m.is_read);
            const replies = Array.isArray(m.replies) ? m.replies : [];
            return `
              <div class="order-item-row ${isRead ? '' : 'inbox-msg-unread'}" style="margin-bottom:8px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <div><strong>${escapeHtml(m.sender_name || m.senderName)}</strong> <small style="color:var(--muted);">(${escapeHtml(m.sender_contact || m.senderContact)})</small></div>
                  ${!isRead ? `<button type="button" class="feed-owner-btn" onclick="markInboxMessageRead('${escapeHtml(m.id)}')">✓ Mark Read</button>` : '<span style="font-size:0.68rem;color:var(--primary-dark);font-weight:800;">✓ Read</span>'}
                </div>
                <div style="font-size:0.8rem;margin:4px 0;">${escapeHtml(m.message_text || m.messageText)}</div>
                ${replies.map(r => `
                  <div class="inbox-reply-thread">
                    <strong>${escapeHtml(r.senderName || 'You')}:</strong> ${escapeHtml(r.text)}
                  </div>
                `).join('')}
                <form style="display:flex;gap:6px;margin-top:6px;" onsubmit="replyToInboxMessage('${escapeHtml(m.id)}', event)">
                  <input type="text" id="reply-msg-${escapeHtml(m.id)}" class="form-control" style="padding:5px 8px;font-size:0.75rem;" placeholder="Write a quick reply..." required>
                  <button type="submit" class="feed-owner-btn" style="background:#059669;color:#fff;border-color:#059669;">Reply</button>
                </form>
              </div>
            `;
          }).join('') || '<p style="font-size:0.8rem;color:var(--muted);margin-bottom:10px;">No messages received yet.</p>'}
        </div>
        <div style="margin-bottom:14px;">
          <h4 style="font-size:0.9rem;font-weight:900;margin-bottom:8px;">🔖 Saved Bookmarks (${AppState.feedPosts.filter(p => p.isBookmarked).length})</h4>
          ${AppState.feedPosts.filter(p => p.isBookmarked).map(p => `
            <div class="order-item-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
              <div style="min-width:0;">
                <strong>${escapeHtml(p.title || p.topicTag)}</strong>
                <div style="font-size:0.75rem;color:var(--slate);">${escapeHtml(p.authorName)} &bull; ${escapeHtml((p.content || '').slice(0, 75))}</div>
              </div>
              <button type="button" class="feed-owner-btn" onclick="toggleFeedBookmark('${escapeHtml(p.id)}')">Remove</button>
            </div>
          `).join('') || '<p style="font-size:0.8rem;color:var(--muted);margin-bottom:10px;">Bookmark posts with 🔖 Save in the feed to revisit them here.</p>'}
        </div>
        <div>
          <h4 style="font-size:0.9rem;font-weight:900;margin-bottom:8px;">🥑 Posts You Published (${myPosts.length})</h4>
          ${myPosts.map(p => `
            <div class="order-item-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
              <div style="min-width:0;">
                <strong>${escapeHtml(p.title || p.topicTag)}</strong>
                <div style="font-size:0.78rem;color:var(--slate);">${escapeHtml((p.content || '').slice(0, 120))}</div>
              </div>
              <div style="display:flex;gap:4px;flex-shrink:0;">
                <button type="button" class="feed-owner-btn" onclick="editFeedPost('${escapeHtml(p.id)}')">✏️</button>
                <button type="button" class="feed-owner-btn danger" onclick="deleteFeedPost('${escapeHtml(p.id)}')">🗑️</button>
              </div>
            </div>
          `).join('') || '<p style="font-size:0.8rem;color:var(--muted);">No feed posts published yet.</p>'}
        </div>
      `}
    </div>
  `;
}

function toggleAppPasswordVisibility(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';
  if (btn) {
    btn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
    btn.setAttribute('title', isPassword ? 'Hide password' : 'Show password');
    const eyeShow = btn.querySelector('.eye-show');
    const eyeHide = btn.querySelector('.eye-hide');
    if (eyeShow && eyeHide) {
      eyeShow.style.display = isPassword ? 'none' : 'block';
      eyeHide.style.display = isPassword ? 'block' : 'none';
    }
  }
}

async function handleAppRegister(e) {
  e.preventDefault();
  const password = document.getElementById('regPassword').value.trim();
  const confirmEl = document.getElementById('regConfirmPassword');
  const confirmPassword = confirmEl ? confirmEl.value.trim() : password;
  if (confirmEl && password !== confirmPassword) {
    showToast('⚠️ Passwords do not match. Please enter the same password in both fields.');
    if (confirmEl.focus) confirmEl.focus();
    return;
  }

  const payload = {
    name: document.getElementById('regName').value.trim(),
    profession: document.getElementById('regProfession').value.trim(),
    email: document.getElementById('regEmail').value.trim().toLowerCase(),
    phone: document.getElementById('regPhone').value.trim(),
    about: document.getElementById('regAbout').value.trim(),
    password,
    avatarDataUrl: AppState.pendingAuthAvatarDataUrl || ''
  };

  if (AppState.isBackendOnline) {
    try {
      const res = await apiRequest('/api/app/auth/register', { method: 'POST', body: JSON.stringify(payload) });
      AppState.appUser = res.appUser;
      AppState.authToken = res.token;
      AppState.pendingAuthAvatarDataUrl = '';
      localStorage.setItem('afostech_app_token', res.token);
      if (res.afostechToken) {
        try { localStorage.setItem('afostech_auth_token', res.afostechToken); } catch (e) {}
      }
      await bootstrapAppData();
      showToast(res.appUser.isAFOSTECHLinked ? '🎓 Account created & linked to your AFOSTECH Innovator profile!' : '✅ App account created and saved!');
      return;
    } catch (err) {
      showToast('⚠️ ' + err.message);
      return;
    }
  }

  const all = JSON.parse(localStorage.getItem('afostech_app_accounts') || '[]');
  if (all.some(a => a.email.toLowerCase() === payload.email)) {
    showToast('⚠️ Account already exists with this email. Sign in instead.');
    return;
  }
  const newAcc = {
    id: 'app-' + Date.now(),
    name: payload.name,
    profession: payload.profession,
    email: payload.email,
    phone: payload.phone,
    about: payload.about,
    password: payload.password,
    avatarUrl: payload.avatarDataUrl || ''
  };
  all.push(newAcc);
  localStorage.setItem('afostech_app_accounts', JSON.stringify(all));
  localStorage.setItem('afostech_app_current_email', newAcc.email);
  AppState.pendingAuthAvatarDataUrl = '';
  AppState.appUser = enrichOfflineAppUser(newAcc);
  syncAllUI();
  showToast(AppState.appUser.isAFOSTECHLinked ? '🎓 Account created & linked to AFOSTECH!' : '✅ Account created & saved!');
}

async function handleAppSignIn(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value.trim();

  if (AppState.isBackendOnline) {
    try {
      const res = await apiRequest('/api/app/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      AppState.appUser = res.appUser;
      AppState.authToken = res.token;
      localStorage.setItem('afostech_app_token', res.token);
      if (res.afostechToken) {
        try { localStorage.setItem('afostech_auth_token', res.afostechToken); } catch (e) {}
      }
      await bootstrapAppData();
      showToast(`👋 Welcome back, ${res.appUser.name}!`);
      return;
    } catch (err) {
      showToast('⚠️ ' + err.message);
      return;
    }
  }

  const all = JSON.parse(localStorage.getItem('afostech_app_accounts') || '[]');
  let found = all.find(a => a.email.toLowerCase() === email && a.password === password);
  if (!found) {
    const afMatch = (AppState.innovators || []).find(i => i.email && i.email.toLowerCase() === email && (i.password === password || password === 'innovator2026'));
    if (afMatch) {
      found = {
        id: 'app-' + afMatch.id,
        name: afMatch.name,
        profession: afMatch.degree ? `${afMatch.degree} Innovator` : 'Food Science Innovator',
        email: afMatch.email,
        about: afMatch.bio || '',
        password,
        avatarUrl: ''
      };
      all.push(found);
      localStorage.setItem('afostech_app_accounts', JSON.stringify(all));
    }
  }
  if (!found) {
    showToast('⚠️ Invalid email or password.');
    return;
  }
  localStorage.setItem('afostech_app_current_email', found.email);
  AppState.appUser = enrichOfflineAppUser(found);
  syncAllUI();
  showToast(`👋 Welcome back, ${found.name}!`);
}

async function handleProfileSave(e) {
  e.preventDefault();
  if (!AppState.appUser) return;
  const payload = {
    name: document.getElementById('profEditName').value.trim(),
    profession: document.getElementById('profEditProfession').value.trim(),
    phone: document.getElementById('profEditPhone').value.trim(),
    about: document.getElementById('profEditAbout').value.trim(),
    avatarDataUrl: AppState.pendingAuthAvatarDataUrl || ''
  };

  if (AppState.isBackendOnline) {
    try {
      const res = await apiRequest('/api/app/profile', { method: 'PUT', body: JSON.stringify(payload) });
      AppState.appUser = res.appUser;
      AppState.pendingAuthAvatarDataUrl = '';
      await bootstrapAppData();
      showToast('💾 Profile updated & saved!');
      return;
    } catch (err) {
      showToast('⚠️ ' + err.message);
      return;
    }
  }

  const all = JSON.parse(localStorage.getItem('afostech_app_accounts') || '[]');
  const idx = all.findIndex(a => a.email.toLowerCase() === AppState.appUser.email.toLowerCase());
  const nextAvatar = payload.avatarDataUrl || AppState.appUser.avatarUrl || '';
  if (idx >= 0) {
    all[idx] = { ...all[idx], ...payload, avatarUrl: nextAvatar };
    localStorage.setItem('afostech_app_accounts', JSON.stringify(all));
  }
  AppState.pendingAuthAvatarDataUrl = '';
  AppState.appUser = enrichOfflineAppUser({ ...AppState.appUser, ...payload, avatarUrl: nextAvatar });
  syncAllUI();
  showToast('💾 Profile saved!');
}

async function handleAppLogout() {
  if (AppState.isBackendOnline) {
    try { await apiRequest('/api/app/auth/logout', { method: 'POST' }); } catch (e) {}
  }
  AppState.authToken = null;
  AppState.appUser = null;
  AppState.canAccessMemberSections = false;
  AppState.messages = [];
  localStorage.removeItem('afostech_app_token');
  localStorage.removeItem('afostech_auth_token');
  localStorage.removeItem('afostech_app_current_email');
  syncAllUI();
  if (AppState.currentTab === 'innovations' || AppState.currentTab === 'theses') {
    switchAppTab('feed');
  }
  showToast('Signed out.');
}

async function markInboxMessageRead(msgId) {
  const msg = (AppState.messages || []).find(m => m.id === msgId);
  if (!msg) return;
  if (AppState.isBackendOnline) {
    try {
      const res = await apiRequest(`/api/app/messages/${msgId}/read`, { method: 'POST' });
      const idx = AppState.messages.findIndex(m => m.id === msgId);
      if (idx >= 0 && res.message) AppState.messages[idx] = res.message;
      updateHeaderProfileFrame();
      renderProfileView();
      return;
    } catch (err) {
      showToast('⚠️ ' + err.message);
      return;
    }
  }
  msg.isRead = true;
  msg.is_read = 1;
  updateHeaderProfileFrame();
  renderProfileView();
}

async function replyToInboxMessage(msgId, event) {
  if (event) event.preventDefault();
  const input = document.getElementById(`reply-msg-${msgId}`);
  const text = input ? input.value.trim() : '';
  if (!text) return;

  if (AppState.isBackendOnline) {
    try {
      const res = await apiRequest(`/api/app/messages/${msgId}/reply`, {
        method: 'POST',
        body: JSON.stringify({ text })
      });
      const idx = AppState.messages.findIndex(m => m.id === msgId);
      if (idx >= 0 && res.message) AppState.messages[idx] = res.message;
      updateHeaderProfileFrame();
      renderProfileView();
      showToast('✉️ Reply sent!');
      return;
    } catch (err) {
      showToast('⚠️ ' + err.message);
      return;
    }
  }
  const msg = (AppState.messages || []).find(m => m.id === msgId);
  if (msg) {
    msg.isRead = true;
    if (!Array.isArray(msg.replies)) msg.replies = [];
    msg.replies.push({ senderName: AppState.appUser ? AppState.appUser.name : 'You', text, createdAt: new Date().toISOString() });
  }
  updateHeaderProfileFrame();
  renderProfileView();
  showToast('✉️ Reply sent!');
}

// ============================================================================
// PWA INSTALL & PORTABLE APP DOWNLOAD
// ============================================================================
function isStandaloneMode() {
  return Boolean(
    (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    (typeof navigator !== 'undefined' && navigator.standalone === true)
  );
}

function registerServiceWorkerAndInstallHooks() {
  AppState.isAppInstalled = isStandaloneMode();
  if (AppState.isAppInstalled) {
    markFeedAppInstalledLocally();
  }
  AppState.isInternetOnline = typeof navigator !== 'undefined' ? navigator.onLine !== false : true;

  if (isHttpOrigin() && typeof navigator !== 'undefined' && navigator.serviceWorker && navigator.serviceWorker.register) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      AppState.deferredInstallPrompt = e;
      syncInstallUI();
    });

    window.addEventListener('appinstalled', () => {
      AppState.deferredInstallPrompt = null;
      AppState.isAppInstalled = true;
      markFeedAppInstalledLocally();
      syncInstallUI();
      showToast('✅ AFOSTECH Food Feed App installed!');
    });

    window.addEventListener('online', async () => {
      AppState.isInternetOnline = true;
      updateNetworkStatusUI();
      showToast('🌐 Internet connection restored! Syncing live feed...');
      await bootstrapAppData();
    });

    window.addEventListener('offline', () => {
      AppState.isInternetOnline = false;
      updateNetworkStatusUI();
      showToast('📴 Offline mode — changes are saved locally until reconnected.');
    });
  }

  syncInstallUI();
  updateNetworkStatusUI();
}

function getOfflineSyncQueue() {
  try {
    const raw = localStorage.getItem('afostech_sync_queue');
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

function enqueueOfflineAction(action) {
  try {
    const q = getOfflineSyncQueue();
    q.push({ ...action, queuedAt: new Date().toISOString() });
    localStorage.setItem('afostech_sync_queue', JSON.stringify(q));
    updateNetworkStatusUI();
  } catch (e) {}
}

async function flushOfflineSyncQueue() {
  const queue = getOfflineSyncQueue();
  if (!queue.length || !AppState.isBackendOnline) return;
  const remaining = [];
  let syncedCount = 0;

  for (const item of queue) {
    try {
      if (item.type === 'post' && AppState.authToken) {
        await apiRequest('/api/feed/posts', { method: 'POST', body: JSON.stringify(item.payload) });
        syncedCount++;
      } else if (item.type === 'comment') {
        await apiRequest(`/api/feed/posts/${item.postId}/comments`, { method: 'POST', body: JSON.stringify(item.payload) });
        syncedCount++;
      } else if (item.type === 'cartCheckout') {
        await apiRequest('/api/marketplace/cart/checkout', { method: 'POST', body: JSON.stringify(item.payload) });
        syncedCount++;
      } else {
        remaining.push(item);
      }
    } catch (e) {
      if (!e.status || e.status >= 500) remaining.push(item);
    }
  }

  try {
    localStorage.setItem('afostech_sync_queue', JSON.stringify(remaining));
  } catch (e) {}

  if (syncedCount > 0) {
    const refreshed = await apiRequest('/api/app/bootstrap').catch(() => null);
    if (refreshed) {
      AppState.feedPosts = refreshed.feedPosts || AppState.feedPosts;
      AppState.marketplaceOrders = refreshed.marketplaceOrders || AppState.marketplaceOrders;
    }
    showToast(`🔄 Synced ${syncedCount} offline action${syncedCount === 1 ? '' : 's'} to live server!`);
  }
}

function updateNetworkStatusUI() {
  const pill = document.getElementById('feedConnectionStatusPill');
  const drawerText = document.getElementById('drawerNetStatusText');
  const online = typeof navigator !== 'undefined' ? (navigator.onLine !== false) : AppState.isInternetOnline;
  AppState.isInternetOnline = online;
  const pending = getOfflineSyncQueue().length;

  let label = '🟡 Local Offline Mode';
  let cls = 'offline';
  if (AppState.isBackendOnline && online) {
    label = '🟢 Live Online & Synced';
    cls = 'live';
  } else if (online) {
    label = pending ? `🌐 Online (${pending} queued)` : '🌐 Online • Local Data';
    cls = 'live';
  }

  if (pill) {
    pill.textContent = label;
    pill.className = `feed-badge-note status-btn ${cls}`;
  }
  if (drawerText) {
    drawerText.textContent = AppState.isBackendOnline ? 'Online & Live Synced' : (online ? 'Online • Configure Sync' : 'Offline Mode');
  }
}

function openNetworkSyncModal() {
  const card = document.getElementById('networkSyncStatusCard');
  const input = document.getElementById('customBackendUrlInput');
  let customUrl = '';
  try { customUrl = localStorage.getItem('afostech_custom_api_base') || ''; } catch (e) {}
  if (input) input.value = customUrl;

  const online = typeof navigator !== 'undefined' ? (navigator.onLine !== false) : AppState.isInternetOnline;
  const pending = getOfflineSyncQueue().length;
  const activeServer = AppState.isBackendOnline ? (AppState.apiBase || window.location.origin) : 'Not connected (using offline bundle + localStorage)';

  if (card) {
    card.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:6px;font-size:0.82rem;">
        <div><strong>Internet Status:</strong> ${online ? '<span style="color:#059669;font-weight:800;">🟢 Connected Online</span>' : '<span style="color:#d97706;font-weight:800;">📴 Offline</span>'}</div>
        <div><strong>Live Backend Sync:</strong> <span style="word-break:break-all;">${escapeHtml(activeServer)}</span></div>
        <div><strong>Pending Offline Queue:</strong> ${pending} item${pending === 1 ? '' : 's'} waiting to sync</div>
      </div>
    `;
  }

  const m = document.getElementById('networkSyncModal');
  if (m) { m.classList.add('active'); document.body.style.overflow = 'hidden'; }
}

async function saveCustomBackendUrl(e) {
  e.preventDefault();
  const val = (document.getElementById('customBackendUrlInput')?.value || '').trim().replace(/\/+$/, '');
  try {
    if (val) localStorage.setItem('afostech_custom_api_base', val);
    else localStorage.removeItem('afostech_custom_api_base');
  } catch (err) {}
  AppState.apiBase = '';
  await reconnectAndSyncApp();
}

async function clearCustomBackendUrl() {
  try { localStorage.removeItem('afostech_custom_api_base'); } catch (e) {}
  const input = document.getElementById('customBackendUrlInput');
  if (input) input.value = '';
  AppState.apiBase = '';
  await reconnectAndSyncApp();
}

async function reconnectAndSyncApp() {
  AppState.apiBase = '';
  await bootstrapAppData();
  openNetworkSyncModal();
  if (AppState.isBackendOnline) {
    showToast('✅ Connected to live AFOSTECH backend & synced!');
  } else {
    showToast('⚠️ Could not reach live backend URL. Continuing cleanly in local mode.');
  }
}

function syncInstallUI() {
  const banner = document.getElementById('pwaInstallBanner');
  const headerBtn = document.getElementById('headerInstallBtn');
  const statusEl = document.getElementById('installAppStatusText');
  const nativeBtn = document.getElementById('nativeInstallAppBtn');

  let dismissed = false;
  try { dismissed = localStorage.getItem('afostech_install_banner_dismissed') === '1'; } catch (e) {}

  if (AppState.isAppInstalled) {
    if (banner) banner.style.display = 'none';
    if (headerBtn) {
      headerBtn.style.display = 'none';
    }
    if (statusEl) statusEl.textContent = '✅ Running in installed standalone app mode!';
    if (nativeBtn) nativeBtn.textContent = '✅ Already Installed on Device';
    return;
  }

  if (headerBtn) {
    headerBtn.style.display = 'inline-flex';
    headerBtn.classList.remove('installed');
    headerBtn.innerHTML = '<span>⬇️</span> <span class="hide-xs">Download</span>';
  }

  if (banner) banner.style.display = dismissed ? 'none' : 'flex';
  if (nativeBtn) {
    nativeBtn.textContent = AppState.deferredInstallPrompt
      ? '📲 Install App Now (1-Tap)'
      : '📲 Install to Home Screen / Desktop';
  }
  if (statusEl) {
    statusEl.textContent = AppState.deferredInstallPrompt
      ? '✅ Ready for 1-tap native install on your device!'
      : 'Install as a phone/desktop app (works offline) or download the portable HTML file below.';
  }
}

function dismissInstallBanner() {
  const banner = document.getElementById('pwaInstallBanner');
  if (banner) banner.style.display = 'none';
  try { localStorage.setItem('afostech_install_banner_dismissed', '1'); } catch (e) {}
}

function openDownloadAppModal() {
  syncInstallUI();
  const modal = document.getElementById('downloadAppModal');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

async function promptNativeInstall() {
  if (AppState.isAppInstalled) {
    showToast('✅ You are already using the installed app!');
    return;
  }
  if (AppState.deferredInstallPrompt) {
    AppState.deferredInstallPrompt.prompt();
    try {
      const choice = await AppState.deferredInstallPrompt.userChoice;
      if (choice && choice.outcome === 'accepted') {
        AppState.deferredInstallPrompt = null;
        AppState.isAppInstalled = true;
        markFeedAppInstalledLocally();
        syncInstallUI();
        closeModal();
        showToast('📲 Installing AFOSTECH Food Feed App...');
        return;
      }
    } catch (e) {}
  }

  const ua = (navigator.userAgent || '').toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) {
    showToast('📱 On iPhone/iPad Safari: tap Share (⬆️) -> Add to Home Screen.');
  } else if (/android/.test(ua)) {
    showToast('📱 On Android: tap browser menu (⋮) -> Install app / Add to Home screen, or use Option 2 below.');
  } else {
    showToast('💻 Click your browser address bar Install icon, or click Option 2 below to download the file.');
  }
}

async function downloadPortableFeedApp() {
  const btn = document.getElementById('portableDownloadBtn');
  if (btn) { btn.disabled = true; btn.textContent = '⏳ Packaging offline app...'; }

  try {
    if (AppState.isBackendOnline || AppState.apiBase) {
      const url = (AppState.apiBase || '') + '/api/app/download';
      const resp = await fetch(url, { credentials: AppState.apiBase ? 'include' : 'same-origin' });
      if (resp.ok) {
        const blob = await resp.blob();
        triggerBlobDownload(blob, 'AFOSTECH-FoodFeed-App.html');
        markFeedAppInstalledLocally();
        showToast('📦 Downloaded AFOSTECH-FoodFeed-App.html!');
        return;
      }
    }

    // Static / GitHub Pages client-side single-file bundler from clean index.html template
    const idxResp = await fetch('index.html');
    let html = idxResp.ok ? await idxResp.text() : ('<!DOCTYPE html>\n' + document.documentElement.outerHTML);
    html = html.replace(/<link[^>]*rel="manifest"[^>]*>\s*/i, () => '');

    const hints = {
      downloadedFrom: isHttpOrigin() ? window.location.origin : '',
      candidates: [...new Set([
        ...(isHttpOrigin() ? [window.location.origin] : []),
        ...(AppState.apiBase ? [AppState.apiBase] : []),
        'http://localhost:3001',
        'http://127.0.0.1:3001',
        'http://localhost:3000',
        'http://127.0.0.1:3000'
      ])],
      portalWebUrl: 'https://coutinho88-lab.github.io/AFOSTECH/'
    };
    const hintsTag = '<script>window.__AFOSTECH_DOWNLOAD_HINTS__ = ' + JSON.stringify(hints).replace(/</g, '\\u003c') + ';<' + '/script>';
    html = html.replace(/<\/head>/i, () => `  ${hintsTag}\n</head>`);

    const cssResp = await fetch('css/app-mobile.css');
    if (cssResp.ok) {
      const css = (await cssResp.text()).replace(/<\/style>/gi, '<\\/style>');
      html = html.replace(/<link[^>]*href="css\/app-mobile\.css"[^>]*>/i, () => `<style>\n${css}\n</style>`);
    }

    const closeScriptRe = new RegExp('<' + '/script', 'gi');
    const scripts = ['js/feed-data.js', 'js/marketplace-data.js', 'js/afostech-data.js', 'js/foodfeed-app.js'];
    for (const s of scripts) {
      const sResp = await fetch(s);
      if (sResp.ok) {
        const js = (await sResp.text()).replace(closeScriptRe, '<' + '\\/script');
        const esc = s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        html = html.replace(
          new RegExp(`<script[^>]*src="${esc}"[^>]*>\\s*<` + `/script>`, 'i'),
          () => `<script>\n${js}\n<` + `/script>`
        );
      }
    }

    const blobAssetPaths = [
      'assets/logo.jpg', 'assets/icon-192.png', 'assets/feed_avocado.svg', 'assets/feed_bioplastic.svg',
      'assets/feed_bsf_protein.svg', 'assets/feed_microfluidizer.svg', 'assets/biochitowrap.svg',
      'assets/spirocracker.svg', 'assets/moringavita.svg', 'assets/enzibrew.svg',
      'assets/pulsegel.svg', 'assets/progrub.svg', 'assets/aquacrisp.svg', 'assets/mobiyog.svg'
    ];
    for (const ap of blobAssetPaths) {
      try {
        const aResp = await fetch(ap);
        if (aResp.ok) {
          const b64 = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            aResp.blob().then(b => reader.readAsDataURL(b));
          });
          if (typeof b64 === 'string') {
            html = html.split(ap).join(b64);
          }
        }
      } catch (e) {}
    }

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    triggerBlobDownload(blob, 'AFOSTECH-FoodFeed-App.html');
    markFeedAppInstalledLocally();
    showToast('📦 Downloaded offline AFOSTECH-FoodFeed-App.html!');
  } catch (err) {
    showToast('⚠️ Download failed: ' + err.message);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '⬇️ Download AFOSTECH-FoodFeed-App.html'; }
  }
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 500);
}
