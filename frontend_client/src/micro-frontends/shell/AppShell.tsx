import React, { useState, useEffect, useMemo } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate, useParams } from 'react-router-dom';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { MobileBottomNav } from '../../components/MobileBottomNav';
import { CatalogMFE } from '../catalog/CatalogMFE';
import { ExploreOffersMFE } from '../catalog/ExploreOffersMFE';
import { BrandDetailMFE } from '../catalog/BrandDetailMFE';
import { CategoryDetailMFE } from '../catalog/CategoryDetailMFE';
import { DashboardWalletMFE } from '../wallet/DashboardWalletMFE';
import { TrackingMFE } from '../tracking/TrackingMFE';
import { WalletMFE } from '../wallet/WalletMFE';
import { ReferralMFE } from '../referral/ReferralMFE';
import { MerchantMFE } from '../merchant/MerchantMFE';
import { PartnerMFE } from '../merchant/PartnerMFE';
import { MerchantDashboardMFE } from '../merchant/MerchantDashboardMFE';
import { AdminMFE } from '../admin/AdminMFE';
import { AdminDashboardMFE } from '../admin/AdminDashboardMFE';
import { LoginMFE } from '../auth/LoginMFE';
import { RegisterMFE } from '../auth/RegisterMFE';
import { CashflowEngineMFE } from '../financial/CashflowEngineMFE';
import { AuthModal } from '../../components/AuthModal';
import { CartDrawer } from '../../components/CartDrawer';
import { MerchantInfoModal } from '../../components/MerchantInfoModal';
import { User, UserBalances, Category, Merchant, Offer, Transaction, LedgerEntry, PayoutRequest } from '../../types';
import { DirectionsPageMFE } from '../directions/DirectionsPageMFE';
import { VietQRPaymentModal, VietQROrderInfo } from '../../components/VietQRPaymentModal';
import { ProductReviewModal, ReviewTargetInfo } from '../../components/ProductReviewModal';
import { ProductDetailPageMFE } from '../catalog/ProductDetailPageMFE';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';
import { handleLogoError } from '../../utils/imageUtils';

// Wrapper component to provide route param :slug to BrandDetailMFE
const BrandDetailRouteWrapper: React.FC<{
  merchants: Merchant[];
  offers: Offer[];
  onNavigateHome: () => void;
  onSelectMerchant: (slug: string) => void;
}> = ({ merchants, offers, onNavigateHome, onSelectMerchant }) => {
  const { slug } = useParams<{ slug: string }>();
  return (
    <BrandDetailMFE
      merchants={merchants}
      offers={offers}
      selectedSlug={slug || 'shopee'}
      onSelectMerchant={onSelectMerchant}
      onNavigateHome={onNavigateHome}
    />
  );
};

export const AppShell: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    const saved = localStorage.getItem('luvio_is_logged_in');
    return saved !== null ? saved === 'true' : true;
  });
  const [user, setUser] = useState<User | null>(null);
  const [balances, setBalances] = useState<UserBalances | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [payouts, setPayouts] = useState<PayoutRequest[]>([]);

  const [selectedBrandSlug, setSelectedBrandSlug] = useState<string>('shopee');
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>('food');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [selectedMerchantForInfo, setSelectedMerchantForInfo] = useState<Merchant | null>(null);
  const [globalQrOrder, setGlobalQrOrder] = useState<VietQROrderInfo | null>(null);

  // Compute activeTab string from current react-router location pathname
  const activeTab = useMemo((): any => {
    const p = location.pathname;
    if (p === '/') return 'home';
    if (p.startsWith('/offers')) return 'offers';
    if (p.startsWith('/category') || p.startsWith('/danh-muc')) return 'category-detail';
    if (p.startsWith('/directions') || p.startsWith('/chi-duong')) return 'directions';
    if (p.startsWith('/stores')) return 'stores';
    if (p.startsWith('/brand')) return 'brand-detail';
    if (p.startsWith('/wallet')) return 'wallet';
    if (p.startsWith('/login')) return 'login';
    if (p.startsWith('/register')) return 'register';
    if (p.startsWith('/partner')) return 'partner';
    if (p.startsWith('/merchant-dashboard')) return 'merchant-dashboard';
    if (p.startsWith('/admin-dashboard')) return 'admin-dashboard';
    if (p.startsWith('/financial-model') || p.startsWith('/mo-hinh-dong-tien')) return 'financial-model';
    if (p.startsWith('/guide')) return 'guide';
    if (p.startsWith('/about')) return 'about';
    return 'home';
  }, [location.pathname]);

  const safeFetchJson = async (url: string, options?: RequestInit) => {
    try {
      const res = await fetch(url, options);
      if (!res.ok) return null;
      const contentType = res.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) return null;
      return await res.json();
    } catch {
      return null;
    }
  };

  const fetchAppData = async (overrideAuth?: boolean) => {
    const shouldCheckAuth = overrideAuth !== undefined ? overrideAuth : isLoggedIn;
    try {
      if (shouldCheckAuth) {
        const meRes = await safeFetchJson('/api/v1/me');
        if (meRes?.user) setUser(meRes.user);
        if (meRes?.balances) setBalances(meRes.balances);
      }

      const [catRes, mercRes, offerRes, txRes, ledgerRes, payoutRes] = await Promise.all([
        safeFetchJson('/api/v1/categories'),
        safeFetchJson('/api/v1/merchants'),
        safeFetchJson('/api/v1/offers'),
        safeFetchJson('/api/v1/transactions'),
        safeFetchJson('/api/v1/ledger'),
        safeFetchJson('/api/v1/payouts'),
      ]);

      if (catRes?.data) setCategories(catRes.data);
      if (mercRes?.data) setMerchants(mercRes.data);
      if (offerRes?.data) setOffers(offerRes.data);
      if (txRes?.data) setTransactions(txRes.data);
      if (ledgerRes?.data) setLedgerEntries(ledgerRes.data);
      if (payoutRes?.data) setPayouts(payoutRes.data);
    } catch (err) {
      console.error('[MFE Shell] Failed to fetch data:', err);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.setItem('luvio_is_logged_in', 'false');
    setUser(null);
    setBalances(null);
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickLogin = async (role: 'shopper' | 'referrer' | 'merchant' | 'admin' = 'shopper') => {
    setIsLoggedIn(true);
    localStorage.setItem('luvio_is_logged_in', 'true');
    await handleSwitchRole(role);
    await fetchAppData(true);
    if (role === 'merchant') {
      navigate('/merchant-dashboard');
    } else if (role === 'admin') {
      navigate('/admin-dashboard');
    } else {
      navigate('/wallet');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = async (role?: string) => {
    setIsLoggedIn(true);
    localStorage.setItem('luvio_is_logged_in', 'true');
    await fetchAppData(true);
    if (role === 'merchant') {
      navigate('/merchant-dashboard');
    } else if (role === 'admin') {
      navigate('/admin-dashboard');
    } else {
      navigate('/wallet');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabChange = (tab: string) => {
    const tabPathMap: Record<string, string> = {
      home: '/',
      offers: '/offers',
      'category-detail': `/category/${selectedCategorySlug || 'food'}`,
      stores: '/stores',
      directions: '/directions',
      'brand-detail': `/brand/${selectedBrandSlug || 'shopee'}`,
      wallet: '/wallet',
      partner: '/partner',
      'merchant-dashboard': '/merchant-dashboard',
      'admin-dashboard': '/admin-dashboard',
      'financial-model': '/financial-model',
      'mo-hinh-dong-tien': '/financial-model',
      login: '/login',
      register: '/register',
      guide: '/guide',
      about: '/guide',
    };
    const target = tabPathMap[tab] || '/';
    if (tab === 'wallet' && !isLoggedIn) {
      navigate('/login');
    } else {
      navigate(target);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    fetchAppData();

    const unsubs = [
      eventBus.subscribe(MFE_EVENTS.NAVIGATE_TAB, (tab: any) => {
        handleTabChange(tab);
      }),
      eventBus.subscribe(MFE_EVENTS.OPEN_WALLET, () => {
        if (!isLoggedIn) {
          navigate('/login');
        } else {
          navigate('/wallet');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }),
      eventBus.subscribe(MFE_EVENTS.OPEN_BRAND_DETAIL, (payload: any) => {
        const slug = typeof payload === 'string' ? payload : payload?.slug || 'shopee';
        setSelectedBrandSlug(slug);
        navigate(`/brand/${slug}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }),
      eventBus.subscribe(MFE_EVENTS.DATA_REFRESH_REQUESTED, () => {
        fetchAppData();
      }),
      eventBus.subscribe(MFE_EVENTS.OPEN_AUTH, (mode: any) => {
        if (mode === 'login' || mode === 'register') {
          navigate(`/${mode}`);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          setAuthModalMode(mode || 'register');
        }
      }),
      eventBus.subscribe(MFE_EVENTS.OPEN_CATEGORY_DETAIL, (payload: any) => {
        const slug = typeof payload === 'string' ? payload : payload?.slug || 'food';
        setSelectedCategorySlug(slug);
        navigate(`/category/${slug}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }),
      eventBus.subscribe(MFE_EVENTS.OPEN_PARTNER, () => {
        navigate('/partner');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }),
      eventBus.subscribe(MFE_EVENTS.OPEN_ADMIN, () => {
        navigate('/admin-dashboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }),
      eventBus.subscribe(MFE_EVENTS.OPEN_CART, () => {
        setIsCartOpen(true);
      }),
      eventBus.subscribe(MFE_EVENTS.OPEN_MERCHANT_INFO, (payload: any) => {
        if (!payload) return;
        let found: Merchant | undefined;
        if (typeof payload === 'string') {
          found = merchants.find((m) => m.slug === payload || m._id === payload);
        } else if (payload && typeof payload === 'object') {
          if (payload.slug) {
            found = merchants.find((m) => m.slug === payload.slug) || payload;
          } else {
            found = payload;
          }
        }
        if (found) {
          setSelectedMerchantForInfo(found);
        }
      }),
      eventBus.subscribe(MFE_EVENTS.OPEN_DIRECTIONS, (payload: any) => {
        const id = typeof payload === 'string' ? payload : payload?.id || payload?.slug || 'pl';
        navigate(`/directions/${id}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }),
      eventBus.subscribe(MFE_EVENTS.OPEN_QR_PAYMENT, (payload: any) => {
        if (payload) {
          setGlobalQrOrder(payload);
        }
      }),
      eventBus.subscribe(MFE_EVENTS.OPEN_PRODUCT_DETAIL, (payload: any) => {
        const id = typeof payload === 'string' ? payload : payload?.id || payload?.slug;
        if (id) {
          navigate(`/product/${id}`);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }),
    ];

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [isLoggedIn, merchants]);

  const handleSwitchRole = async (role: 'shopper' | 'referrer' | 'merchant' | 'admin') => {
    try {
      const res = await safeFetchJson('/api/v1/users/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });

      if (res?.data || res?.activeUser) {
        setUser(res.data || res.activeUser);
        await fetchAppData();
      }
    } catch (err) {
      console.error('[MFE Shell] Failed to switch role:', err);
    }
  };

  const filteredMerchants = useMemo(() => {
    if (selectedCategory === 'all') return merchants;
    return merchants.filter((m) => m.category === selectedCategory);
  }, [merchants, selectedCategory]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 pb-[calc(60px+env(safe-area-inset-bottom,0px))] md:pb-0">
      {/* Shell Master Header & Global Navigation */}
      <Navbar
        isLoggedIn={isLoggedIn}
        user={user}
        balances={balances}
        onQuickLogin={handleQuickLogin}
        onLogout={handleLogout}
        onSwitchRole={handleSwitchRole}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWallet={() => {
          if (!isLoggedIn) {
            navigate('/login');
          } else {
            navigate('/wallet');
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenReferral={() => {
          if (!isLoggedIn) {
            navigate('/login');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            eventBus.emit(MFE_EVENTS.OPEN_REFERRAL);
          }
        }}
        onOpenPartner={() => {
          navigate('/partner');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAdmin={() => {
          navigate('/admin-dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAuth={(mode) => {
          navigate(`/${mode}`);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />

      <main className="flex-1 pt-[52px] md:pt-16">
        <Routes>
          {/* Active Route 1: Trang chủ (CatalogMFE) */}
          <Route
            path="/"
            element={
              <CatalogMFE
                merchants={merchants}
                categories={categories}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                isLoggedIn={isLoggedIn}
                user={user}
                balances={balances}
              />
            }
          />

          {/* Active Route 2: Chi tiết ngành hàng với slug động qua React Router */}
          <Route
            path="/category/:slug"
            element={
              <CategoryDetailMFE
                merchants={merchants}
                offers={offers}
                onNavigateHome={() => {
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenBrandDetail={(slug) => {
                  setSelectedBrandSlug(slug);
                  navigate(`/brand/${slug}`);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenPartner={() => {
                  navigate('/partner');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            }
          />

          {/* Hỗ trợ alias tiếng Việt /danh-muc/:slug */}
          <Route
            path="/danh-muc/:slug"
            element={
              <CategoryDetailMFE
                merchants={merchants}
                offers={offers}
                onNavigateHome={() => {
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenBrandDetail={(slug) => {
                  setSelectedBrandSlug(slug);
                  navigate(`/brand/${slug}`);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenPartner={() => {
                  navigate('/partner');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            }
          />

          {/* Fallback khi truy cập /category hoặc /danh-muc chung */}
          <Route
            path="/category"
            element={
              <CategoryDetailMFE
                merchants={merchants}
                offers={offers}
                initialCategory="all"
                onNavigateHome={() => {
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenBrandDetail={(slug) => {
                  setSelectedBrandSlug(slug);
                  navigate(`/brand/${slug}`);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenPartner={() => {
                  navigate('/partner');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            }
          />

          <Route
            path="/danh-muc"
            element={
              <CategoryDetailMFE
                merchants={merchants}
                offers={offers}
                initialCategory="all"
                onNavigateHome={() => {
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenBrandDetail={(slug) => {
                  setSelectedBrandSlug(slug);
                  navigate(`/brand/${slug}`);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenPartner={() => {
                  navigate('/partner');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            }
          />

          {/* Active Route 3: Khám phá ưu đãi (ExploreOffersMFE) */}
          <Route
            path="/offers"
            element={
              <ExploreOffersMFE
                merchants={merchants}
                offers={offers}
                onNavigateHome={() => {
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            }
          />

          {/* Active Route 4: Chi tiết thương hiệu (BrandDetailMFE) */}
          <Route
            path="/brand/:slug"
            element={
              <BrandDetailRouteWrapper
                merchants={merchants}
                offers={offers}
                onSelectMerchant={(slug) => {
                  setSelectedBrandSlug(slug);
                  navigate(`/brand/${slug}`);
                }}
                onNavigateHome={() => {
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            }
          />

          <Route
            path="/brand"
            element={
              <BrandDetailRouteWrapper
                merchants={merchants}
                offers={offers}
                onSelectMerchant={(slug) => {
                  setSelectedBrandSlug(slug);
                  navigate(`/brand/${slug}`);
                }}
                onNavigateHome={() => {
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            }
          />

          {/* Alias Routes for Restaurants */}
          <Route
            path="/restaurant/:slug"
            element={
              <BrandDetailRouteWrapper
                merchants={merchants}
                offers={offers}
                onSelectMerchant={(slug) => {
                  setSelectedBrandSlug(slug);
                  navigate(`/brand/${slug}`);
                }}
                onNavigateHome={() => {
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            }
          />

          <Route
            path="/nha-hang/:slug"
            element={
              <BrandDetailRouteWrapper
                merchants={merchants}
                offers={offers}
                onSelectMerchant={(slug) => {
                  setSelectedBrandSlug(slug);
                  navigate(`/brand/${slug}`);
                }}
                onNavigateHome={() => {
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            }
          />

          {/* Active Route: Trang Chỉ Đường Google Maps (Trang riêng biệt, không popup) */}
          <Route
            path="/directions/:storeId"
            element={<DirectionsPageMFE merchants={merchants} />}
          />
          <Route
            path="/directions"
            element={<DirectionsPageMFE merchants={merchants} />}
          />
          <Route
            path="/chi-duong/:storeId"
            element={<DirectionsPageMFE merchants={merchants} />}
          />
          <Route
            path="/chi-duong"
            element={<DirectionsPageMFE merchants={merchants} />}
          />

          {/* Active Route 5: Danh bạ cửa hàng đối tác (Stores Directory) */}
          <Route
            path="/stores"
            element={
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                  <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                      Danh bạ cửa hàng &amp; Thương hiệu đối tác
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                      Hơn 50.000 điểm bán và thương hiệu thương mại điện tử kết nối qua Luvio
                    </p>
                  </div>

                  <div className="flex items-center gap-2 overflow-x-auto pb-2">
                    <button
                      onClick={() => setSelectedCategory('all')}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                        selectedCategory === 'all'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      Tất cả ({merchants.length})
                    </button>
                    {categories.map((c) => (
                      <button
                        key={c._id}
                        onClick={() => setSelectedCategory(c.name)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                          selectedCategory === c.name
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                  {filteredMerchants.map((merchant) => (
                    <div
                      key={merchant._id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col items-center text-center hover:shadow-lg hover:border-blue-300 transition-all"
                    >
                      <div
                        onClick={() => {
                          setSelectedBrandSlug(merchant.slug);
                          navigate(`/brand/${merchant.slug}`);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="w-16 h-16 rounded-2xl bg-slate-50 p-2.5 flex items-center justify-center border border-slate-100 mb-3 cursor-pointer hover:scale-105 transition-transform"
                      >
                        <img
                          src={merchant.logo}
                          alt={merchant.name}
                          referrerPolicy="no-referrer"
                          className="max-h-full max-w-full object-contain"
                          onError={(e) => handleLogoError(e, merchant.name)}
                        />
                      </div>
                      <h3
                        onClick={() => {
                          setSelectedBrandSlug(merchant.slug);
                          navigate(`/brand/${merchant.slug}`);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="font-bold text-slate-900 text-base cursor-pointer hover:text-blue-600 transition-colors"
                      >
                        {merchant.name}
                      </h3>
                      <div className="text-xs font-extrabold text-orange-600 mt-1 mb-2">
                        {merchant.displayCashback}
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mb-4">{merchant.description}</p>

                      <div className="w-full mt-auto space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => {
                              setSelectedBrandSlug(merchant.slug);
                              navigate(`/brand/${merchant.slug}`);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-200 transition-colors cursor-pointer"
                          >
                            Chi tiết
                          </button>
                          <button
                            onClick={() => eventBus.emit(MFE_EVENTS.OPEN_TRACKING, merchant)}
                            className="py-2 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 transition-colors cursor-pointer"
                          >
                            Mua ngay
                          </button>
                        </div>
                        <button
                          onClick={() => {
                            eventBus.emit(MFE_EVENTS.OPEN_DIRECTIONS, {
                              id: merchant._id || merchant.slug,
                              name: merchant.name,
                              branch: merchant.category,
                              address: `${merchant.name}, TP. Hồ Chí Minh`,
                              cashback: merchant.displayCashback,
                              category: merchant.category,
                              logo: merchant.logo,
                              phone: merchant.hotline || '1900 6868',
                            });
                          }}
                          className="w-full py-1.5 px-2 bg-blue-50/80 hover:bg-blue-100 text-blue-700 font-bold text-[11px] rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 border border-blue-200/80"
                          type="button"
                          title={`Chỉ đường Google Maps tới ${merchant.name}`}
                        >
                          <span className="material-symbols-outlined text-[15px] text-blue-600">directions</span>
                          <span>Chỉ đường Google Maps</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            }
          />

          {/* Active Route 6: Ví cá nhân & Bảng điều khiển */}
          <Route
            path="/wallet"
            element={
              <DashboardWalletMFE
                user={user}
                balances={balances}
                transactions={transactions}
                ledgerEntries={ledgerEntries}
                payouts={payouts}
                onRefresh={fetchAppData}
                onNavigateHome={() => {
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenReferral={() => eventBus.emit(MFE_EVENTS.OPEN_REFERRAL)}
              />
            }
          />

          {/* Active Route 7: Đăng nhập an toàn */}
          <Route
            path="/login"
            element={
              <LoginMFE
                user={user}
                onLoginSuccess={handleLoginSuccess}
                onNavigateHome={() => {
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onSwitchToRegister={() => {
                  navigate('/register');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            }
          />

          {/* Active Route 8: Đăng ký thành viên mới */}
          <Route
            path="/register"
            element={
              <RegisterMFE
                user={user}
                onRegisterSuccess={handleLoginSuccess}
                onNavigateHome={() => {
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onNavigateLogin={() => {
                  navigate('/login');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            }
          />

          {/* Active Route 9: Dành cho Đối tác Doanh nghiệp */}
          <Route
            path="/partner"
            element={
              <PartnerMFE
                merchants={merchants}
                transactions={transactions}
                onOpenWebhookModal={() => eventBus.emit(MFE_EVENTS.OPEN_WEBHOOK_SIMULATOR)}
                onNavigateHome={() => {
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            }
          />

          {/* Active Route 10: Bảng Quản trị Cửa hàng Đối tác */}
          <Route
            path="/merchant-dashboard"
            element={
              <MerchantDashboardMFE
                user={user}
                merchants={merchants}
                transactions={transactions}
                onRefresh={fetchAppData}
                onNavigateHome={() => {
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            }
          />

          {/* Active Route 11: Bảng Quản trị & Đối soát Admin Toàn Hệ Thống */}
          <Route
            path="/admin-dashboard"
            element={
              <AdminDashboardMFE
                user={user}
                onRefreshAll={fetchAppData}
                onNavigateHome={() => {
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onSwitchRole={handleSwitchRole}
              />
            }
          />

          {/* Active Route: Mô Hình Tài Chính & Đối Soát Dòng Tiền */}
          <Route
            path="/financial-model"
            element={
              <CashflowEngineMFE
                onNavigateHome={() => {
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenAdmin={() => {
                  navigate('/admin-dashboard');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            }
          />
          <Route
            path="/mo-hinh-dong-tien"
            element={
              <CashflowEngineMFE
                onNavigateHome={() => {
                  navigate('/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenAdmin={() => {
                  navigate('/admin-dashboard');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            }
          />

          {/* Active Route 12: Hướng dẫn mua sắm hoàn tiền */}
          <Route
            path="/guide"
            element={
              <div className="max-w-4xl mx-auto px-4 py-12">
                <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2">
                  Hướng dẫn Mua sắm &amp; Hoàn tiền thông minh Luvio
                </h1>
                <p className="text-slate-600 mb-8 text-sm">
                  Tất cả những điều bạn cần biết về quy trình ghi nhận, đối soát và rút tiền.
                </p>

                <div className="space-y-6 text-sm text-slate-700">
                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-2">
                    <h3 className="text-base font-bold text-slate-900">1. Quy trình mua sắm nhận hoàn tiền</h3>
                    <p>
                      Khi bấm "Mua ngay" trên Luvio, hệ thống tạo mã <strong>Tracking ID</strong> duy nhất (Click ID) gắn vào liên kết đối tác. Khi hoàn tất thanh toán, đối tác gửi webhook xác nhận đơn hàng về backend Luvio.
                    </p>
                  </div>

                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-2">
                    <h3 className="text-base font-bold text-slate-900">2. Các trạng thái của khoản hoàn tiền</h3>
                    <ul className="space-y-2">
                      <li>• <strong>Chờ xác nhận (PENDING):</strong> Đơn hàng đã ghi nhận, đối tác đang giao hàng.</li>
                      <li>• <strong>Đã xác nhận (CONFIRMED):</strong> Giao hàng thành công và qua thời hạn đổi trả.</li>
                      <li>• <strong>Khả dụng (AVAILABLE):</strong> Tiền đã về ví Luvio, có thể rút về ngân hàng.</li>
                      <li>• <strong>Đảo hoàn trả (REVERSED):</strong> Đơn bị hủy hoặc trả hàng.</li>
                    </ul>
                  </div>

                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-2">
                    <h3 className="text-base font-bold text-slate-900">3. Rút tiền về tài khoản ngân hàng</h3>
                    <p>
                      Ngưỡng rút tiền tối thiểu là <strong>50.000 VNĐ</strong> qua Vietcombank, MB Bank, Techcombank, ACB hoàn toàn miễn phí (0đ).
                    </p>
                  </div>
                </div>
              </div>
            }
          />

          {/* Active Route 13: Chi Tiết Sản Phẩm (Đánh giá sao + Bình luận + Đặt mua) */}
          <Route path="/product/:id" element={<ProductDetailPageMFE onPurchaseSuccess={fetchAppData} />} />
          <Route path="/san-pham/:id" element={<ProductDetailPageMFE onPurchaseSuccess={fetchAppData} />} />

          {/* 404 Catch-all Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Shell Footer */}
      <Footer
        isLoggedIn={isLoggedIn}
        onOpenPartner={() => {
          navigate('/partner');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenReferral={() => {
          if (!isLoggedIn) {
            navigate('/login');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            eventBus.emit(MFE_EVENTS.OPEN_REFERRAL);
          }
        }}
      />

      {/* Native Mobile Bottom Navigation Bar & Account Sheet (< 768px) */}
      <MobileBottomNav
        activeTab={activeTab}
        isLoggedIn={isLoggedIn}
        user={user}
        balances={balances}
        onTabChange={handleTabChange}
        onOpenReferral={() => {
          if (!isLoggedIn) {
            navigate('/login');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            eventBus.emit(MFE_EVENTS.OPEN_REFERRAL);
          }
        }}
        onLogout={handleLogout}
      />

      {/* Autonomous Micro Frontends Mounted within the Shell */}
      <TrackingMFE />
      <WalletMFE
        user={user}
        balances={balances}
        transactions={transactions}
        ledgerEntries={ledgerEntries}
        payouts={payouts}
        onRefresh={fetchAppData}
      />
      <ReferralMFE user={user} transactions={transactions} />
      <MerchantMFE merchants={merchants} transactions={transactions} />
      <AdminMFE onRefreshAll={fetchAppData} />

      {/* Global Auth Modal */}
      {authModalMode && (
        <AuthModal
          mode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onSuccess={() => {
            setAuthModalMode(null);
            handleLoginSuccess();
          }}
        />
      )}

      {/* Global Shopping Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOpenWallet={() => {
          setIsCartOpen(false);
          if (!isLoggedIn) {
            navigate('/login');
          } else {
            navigate('/wallet');
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Global Merchant Official Information Modal */}
      {selectedMerchantForInfo && (
        <MerchantInfoModal
          merchant={selectedMerchantForInfo}
          onClose={() => setSelectedMerchantForInfo(null)}
          onViewFullBrandPage={(slug) => {
            setSelectedMerchantForInfo(null);
            setSelectedBrandSlug(slug);
            navigate(`/brand/${slug}`);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* Global VietQR Payment Modal (Available from any section in Luvio) */}
      {globalQrOrder && (
        <VietQRPaymentModal
          isOpen={!!globalQrOrder}
          orderInfo={globalQrOrder}
          onClose={() => setGlobalQrOrder(null)}
          onConfirmSuccess={async () => {
            const order = globalQrOrder;
            setGlobalQrOrder(null);
            try {
              await fetch('/api/v1/tracking/simulate-purchase', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  merchantId: 'm_global_qr',
                  merchantName: order.merchantName,
                  gmv: order.amount,
                  productName: order.productName || 'Đơn hàng mua sắm VietQR',
                  quantity: order.quantity || 1,
                  paymentMethod: 'instant',
                  paymentLabel: 'Thanh toán luôn (VietQR 24/7)',
                }),
              });
              await fetchAppData();
              eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);
            } catch (e) {
              console.error('Error recording QR payment:', e);
            }
          }}
        />
      )}
    </div>
  );
};
