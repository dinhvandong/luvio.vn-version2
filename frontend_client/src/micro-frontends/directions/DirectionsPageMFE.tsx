import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  MapPin,
  Navigation,
  Compass,
  Car,
  Bike,
  Footprints,
  Bus,
  Clock,
  ArrowRight,
  ExternalLink,
  Copy,
  Check,
  QrCode,
  ShieldCheck,
  LocateFixed,
  ArrowLeft,
  Phone,
  Store,
  ChevronRight,
  Share2,
  RefreshCw,
  Search,
  CheckCircle2,
  Sparkles,
  Info
} from 'lucide-react';
import { Merchant } from '../../types';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';
import { handleLogoError } from '../../utils/imageUtils';

export interface StoreLocation {
  id: string;
  name: string;
  branch: string;
  address: string;
  category: string;
  distance: string;
  cashback: string;
  rating: string;
  reviews: string;
  perk: string;
  icon: string;
  iconBg: string;
  phone: string;
  openHours: string;
  lat: number;
  lng: number;
  logo?: string;
  slug?: string;
}

// Master list of known partner store locations with verified addresses
export const DEFAULT_STORES_DATABASE: StoreLocation[] = [
  {
    id: 'pl',
    slug: 'phuc-long',
    name: 'Phúc Long Coffee & Tea',
    branch: 'Chi nhánh Ngô Đức Kế, Q.1',
    address: '63 Ngô Đức Kế, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    category: 'Cà phê & Đồ uống',
    distance: 'Cách bạn 450m',
    cashback: 'Hoàn 15%',
    rating: '4.8',
    reviews: '1.2k',
    perk: 'Tặng voucher 20k khi quét mã lần đầu qua Luvio',
    icon: 'local_cafe',
    iconBg: 'bg-emerald-50 text-emerald-700',
    phone: '028 3822 8333',
    openHours: '07:00 - 22:30',
    lat: 10.7733,
    lng: 106.7042,
    logo: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'ag',
    slug: 'annam-gourmet',
    name: 'Annam Gourmet Market',
    branch: 'Chi nhánh Hai Bà Trưng, Q.1',
    address: '16-18 Hai Bà Trưng, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    category: 'Siêu thị & Thực phẩm',
    distance: 'Cách bạn 800m',
    cashback: 'Hoàn 10%',
    rating: '4.9',
    reviews: '850',
    perk: 'Tích điểm nhân đôi thứ 4 hàng tuần cho thành viên Luvio',
    icon: 'shopping_basket',
    iconBg: 'bg-amber-50 text-amber-700',
    phone: '028 3822 9332',
    openHours: '08:00 - 22:00',
    lat: 10.7766,
    lng: 106.7038,
    logo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'ck',
    slug: 'circle-k',
    name: 'Circle K Convenient',
    branch: 'Chi nhánh Lê Thánh Tôn, Q.1',
    address: '92 Lê Thánh Tôn, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    category: 'Cửa hàng tiện lợi 24/7',
    distance: 'Cách bạn 250m',
    cashback: 'Hoàn 8% tức thì',
    rating: '4.7',
    reviews: '2.4k',
    perk: 'Mở cửa 24/7 - Hoàn tiền trực tiếp tức thì vào ví Luvio',
    icon: 'store',
    iconBg: 'bg-rose-50 text-rose-700',
    phone: '1900 6368',
    openHours: 'Mở cửa 24/7',
    lat: 10.7758,
    lng: 106.7005,
    logo: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'gd',
    slug: 'guardian',
    name: 'Guardian Cosmetics',
    branch: 'Chi nhánh Đồng Khởi, Q.1',
    address: '117 Đồng Khởi, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    category: 'Sắc đẹp & Sức khỏe',
    distance: 'Cách bạn 1.1km',
    cashback: 'Hoàn 20%',
    rating: '4.9',
    reviews: '1.8k',
    perk: 'Áp dụng cộng dồn voucher thẻ thành viên Luvio',
    icon: 'spa',
    iconBg: 'bg-blue-50 text-blue-700',
    phone: '028 3824 8888',
    openHours: '08:30 - 22:00',
    lat: 10.7752,
    lng: 106.7029,
    logo: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'highlands-coffee',
    slug: 'highlands-coffee',
    name: 'Highlands Coffee',
    branch: 'Chi nhánh Bitexco, Q.1',
    address: 'Tòa nhà Bitexco, 2 Hải Triều, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    category: 'Cà phê & Đồ uống',
    distance: 'Cách bạn 500m',
    cashback: 'Hoàn 12%',
    rating: '4.8',
    reviews: '3.1k',
    perk: 'Giảm 30% thức uống thứ 2 khi thanh toán Luvio',
    icon: 'coffee',
    iconBg: 'bg-red-50 text-red-700',
    phone: '1900 1755',
    openHours: '07:00 - 23:00',
    lat: 10.7716,
    lng: 106.7044,
    logo: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'lotte-mart',
    slug: 'lotte-mart',
    name: 'Lotte Mart',
    branch: 'Chi nhánh Quận 7, TP.HCM',
    address: '469 Nguyễn Hữu Thọ, Phường Tân Hưng, Quận 7, TP. Hồ Chí Minh',
    category: 'Siêu thị & Đại siêu thị',
    distance: 'Cách bạn 3.5km',
    cashback: 'Hoàn 10%',
    rating: '4.8',
    reviews: '4.5k',
    perk: 'Miễn phí giao hàng trong ngày đơn từ 300k',
    icon: 'shopping_cart',
    iconBg: 'bg-rose-50 text-rose-700',
    phone: '028 3775 3232',
    openHours: '08:00 - 22:00',
    lat: 10.7394,
    lng: 106.7009,
    logo: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=200&q=80',
  },
];

interface DirectionsPageMFEProps {
  merchants?: Merchant[];
}

export const DirectionsPageMFE: React.FC<DirectionsPageMFEProps> = ({ merchants = [] }) => {
  const { storeId } = useParams<{ storeId: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  // Combine default stores with any dynamically matched merchant
  const matchedStore = useMemo(() => {
    const idOrSlug = (storeId || 'pl').toLowerCase();
    
    // First find in store database
    const directFind = DEFAULT_STORES_DATABASE.find(
      (s) => s.id.toLowerCase() === idOrSlug || s.slug?.toLowerCase() === idOrSlug
    );
    if (directFind) return directFind;

    // Second check in merchants array from backend
    const merchantFind = merchants.find(
      (m) => m.slug.toLowerCase() === idOrSlug || m._id === idOrSlug
    );
    if (merchantFind) {
      return {
        id: merchantFind.slug,
        slug: merchantFind.slug,
        name: merchantFind.name,
        branch: merchantFind.category,
        address: `${merchantFind.name}, Quận 1, TP. Hồ Chí Minh`,
        category: merchantFind.category,
        distance: 'Cách bạn ~600m',
        cashback: merchantFind.displayCashback,
        rating: String(merchantFind.rating || '4.9'),
        reviews: `${merchantFind.totalOrders || '1.5k'}`,
        perk: `Hoàn tiền tự động ${merchantFind.displayCashback} đối soát qua Luvio`,
        icon: 'storefront',
        iconBg: 'bg-blue-50 text-blue-700',
        phone: merchantFind.hotline || '1900 6868',
        openHours: '08:00 - 22:00',
        lat: 10.7745,
        lng: 106.7025,
        logo: merchantFind.logo,
      };
    }

    // Default fallback
    return DEFAULT_STORES_DATABASE[0];
  }, [storeId, merchants]);

  const [origin, setOrigin] = useState<string>('Vị trí hiện tại (Quận 1, TP. Hồ Chí Minh)');
  const [destination, setDestination] = useState<string>(
    `${matchedStore.name}, ${matchedStore.address}`
  );
  const [travelMode, setTravelMode] = useState<'two-wheeler' | 'driving' | 'walking' | 'transit'>('two-wheeler');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedAddress, setCopiedAddress] = useState<boolean>(false);
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);
  const [gpsSuccess, setGpsSuccess] = useState<boolean>(false);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync destination when matchedStore changes
  useEffect(() => {
    setDestination(`${matchedStore.name}, ${matchedStore.address}`);
  }, [matchedStore]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Google Maps Travel mode string
  const googleMapsTravelMode =
    travelMode === 'two-wheeler'
      ? 'driving'
      : travelMode === 'driving'
      ? 'driving'
      : travelMode === 'walking'
      ? 'walking'
      : 'transit';

  // Smart Google Maps Directions URL
  const googleMapsDirectUrl = useMemo(() => {
    const isCurrentLoc =
      !origin ||
      origin.toLowerCase().includes('vị trí hiện tại') ||
      origin.toLowerCase().includes('vị trí của bạn') ||
      origin.trim() === '';

    const destQuery = encodeURIComponent(destination);
    const mode = googleMapsTravelMode;

    if (isCurrentLoc) {
      return `https://www.google.com/maps/dir/?api=1&destination=${destQuery}&travelmode=${mode}`;
    }
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
      origin
    )}&destination=${destQuery}&travelmode=${mode}`;
  }, [origin, destination, googleMapsTravelMode]);

  // Google Maps Search / Place URL
  const googleMapsSearchUrl = useMemo(() => {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`;
  }, [destination]);

  // Embedded map iframe link (displays route or destination search)
  const embedMapUrl = useMemo(() => {
    return `https://maps.google.com/maps?q=${encodeURIComponent(
      destination
    )}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  }, [destination]);

  // Estimates based on travel mode
  const travelEstimates = useMemo(() => {
    switch (travelMode) {
      case 'two-wheeler':
        return {
          time: '3 - 5 phút',
          distance: matchedStore.distance || '450m',
          traffic: 'Thông thoáng (Xe máy)',
          routeTitle: 'Lộ trình tối ưu xe máy qua đường Ngô Đức Kế',
          note: 'Tuyến đường ít đèn đỏ, thuận tiện gửi xe ngay trước cửa hàng.',
          steps: [
            { text: `Bắt đầu từ ${origin}`, icon: 'trip_origin' },
            { text: 'Di chuyển theo trục đường chính hướng về Quận 1', icon: 'turn_slight_right' },
            { text: `Rẽ vào ${matchedStore.address.split(',')[0]}`, icon: 'turn_right' },
            { text: `Đến ${matchedStore.name} (Bên tay phải)`, icon: 'place' },
          ],
        };
      case 'driving':
        return {
          time: '5 - 8 phút',
          distance: '650m',
          traffic: 'Bình thường',
          routeTitle: 'Lộ trình ô tô qua trục Nguyễn Huệ - Hải Triều',
          note: 'Cửa hàng có bãi đậu xe ô tô hoặc điểm gửi xe tòa nhà lân cận.',
          steps: [
            { text: `Bắt đầu từ ${origin}`, icon: 'trip_origin' },
            { text: 'Đi thẳng theo đường Nguyễn Huệ', icon: 'straight' },
            { text: 'Rẽ phải vào đường tiếp cận', icon: 'turn_right' },
            { text: `Đến điểm đón trả khách ${matchedStore.name}`, icon: 'place' },
          ],
        };
      case 'walking':
        return {
          time: '6 - 9 phút',
          distance: matchedStore.distance || '450m',
          traffic: 'Đi bộ an toàn',
          routeTitle: 'Đi bộ qua phố đi bộ Nguyễn Huệ & vỉa hè thoáng mát',
          note: 'Có vỉa hè rộng rãi, bóng mát cây xanh, an toàn cho người đi bộ.',
          steps: [
            { text: `Đi bộ từ ${origin}`, icon: 'directions_walk' },
            { text: 'Băng qua lối sang đường người đi bộ', icon: 'straight' },
            { text: `Đi tới số ${matchedStore.address.split(',')[0]}`, icon: 'turn_slight_left' },
            { text: `Đến cửa hàng ${matchedStore.name}`, icon: 'place' },
          ],
        };
      case 'transit':
        return {
          time: '12 - 15 phút',
          distance: '1.2 km',
          traffic: 'Xe buýt công cộng',
          routeTitle: 'Tuyến xe buýt số 03 hoặc số 19 (Trạm dừng Hàm Nghi)',
          note: 'Cách trạm dừng xe buýt gần nhất 120m đi bộ.',
          steps: [
            { text: 'Đi bộ tới trạm dừng xe buýt gần nhất', icon: 'directions_walk' },
            { text: 'Lên tuyến buýt số 03 hoặc 19 hướng Quận 1', icon: 'directions_bus' },
            { text: 'Xuống trạm Hàm Nghi / Bến Thành', icon: 'transfer_within_a_station' },
            { text: `Đi bộ 120m đến ${matchedStore.name}`, icon: 'place' },
          ],
        };
    }
  }, [travelMode, matchedStore, origin]);

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(googleMapsDirectUrl);
    setCopiedLink(true);
    showToast('Đã sao chép liên kết chỉ đường Google Maps!');
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyAddress = () => {
    navigator.clipboard?.writeText(matchedStore.address);
    setCopiedAddress(true);
    showToast('Đã sao chép địa chỉ cửa hàng!');
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  const handleUseGPS = () => {
    setGpsLoading(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setOrigin(`Vị trí GPS (${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)})`);
          setGpsLoading(false);
          setGpsSuccess(true);
          showToast('Đã nhận diện tọa độ GPS của bạn!');
          setTimeout(() => setGpsSuccess(false), 3000);
        },
        () => {
          setOrigin('Vị trí hiện tại (10.7769, 106.7009 - Q.1, TP.HCM)');
          setGpsLoading(false);
          setGpsSuccess(true);
          showToast('Đã đặt vị trí trung tâm TP. Hồ Chí Minh');
          setTimeout(() => setGpsSuccess(false), 3000);
        },
        { timeout: 5000 }
      );
    } else {
      setOrigin('Vị trí của bạn (Bến Nghé, Quận 1, TP.HCM)');
      setGpsLoading(false);
      setGpsSuccess(true);
      setTimeout(() => setGpsSuccess(false), 3000);
    }
  };

  const quickOrigins = [
    'Vị trí hiện tại (Quận 1, TP. Hồ Chí Minh)',
    'Chợ Bến Thành, Q.1',
    'Nhà Thờ Đức Bà, Q.1',
    'Phố đi bộ Nguyễn Huệ, Q.1',
    'Landmark 81, Bình Thạnh',
    'Sân bay Tân Sơn Nhất',
  ];

  const handleSelectStore = (store: StoreLocation) => {
    navigate(`/directions/${store.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Toast alert */}
        {toastMessage && (
          <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-top-4">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Top Breadcrumb & Page Header */}
        <div className="mb-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <button
              onClick={() => navigate('/')}
              className="hover:text-blue-600 transition-colors cursor-pointer flex items-center gap-1"
            >
              <Store className="w-3.5 h-3.5" />
              <span>Trang chủ</span>
            </button>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <button
              onClick={() => navigate('/stores')}
              className="hover:text-blue-600 transition-colors cursor-pointer"
            >
              Cửa hàng quanh bạn
            </button>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <span className="text-blue-600 font-bold truncate max-w-xs">
              Chỉ đường tới {matchedStore.name}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(-1)}
                className="w-10 h-10 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                title="Quay lại"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    <Navigation className="w-3 h-3" />
                    Trang Chỉ Đường Google Maps
                  </span>
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    <ShieldCheck className="w-3 h-3" />
                    Điểm chấp nhận Luvio O2O
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1">
                  Chỉ đường tới {matchedStore.name}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Lộ trình di chuyển thông minh, tối ưu thời gian thực kèm hoàn tiền tại quầy khi thanh toán.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
              <a
                href={googleMapsDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Mở Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <button
                type="button"
                onClick={handleCopyLink}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Sao chép link lộ trình"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
                <span className="hidden sm:inline">{copiedLink ? 'Đã chép' : 'Chia sẻ'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Master Navigation Page: 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Route Form, Store Details, and Step Guidance */}
          <div className="lg:col-span-5 space-y-5">
            {/* Store Destination Card */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-start gap-3.5">
                <div className={`w-14 h-14 rounded-2xl ${matchedStore.iconBg} flex items-center justify-center shrink-0 shadow-xs border border-slate-100`}>
                  <span className="material-symbols-outlined text-[30px]">{matchedStore.icon}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 justify-between">
                    <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                      {matchedStore.category}
                    </span>
                    <span className="text-xs font-extrabold text-orange-600 bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full">
                      {matchedStore.cashback}
                    </span>
                  </div>
                  <h2 className="text-base font-black text-slate-900 mt-1 line-clamp-1">
                    {matchedStore.name}
                  </h2>
                  <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                    {matchedStore.branch}
                  </p>
                </div>
              </div>

              {/* Exact Address & Copy */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 space-y-2">
                <div className="flex items-start justify-between gap-2 text-xs">
                  <div className="flex items-start gap-1.5 text-slate-700 min-w-0">
                    <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span className="font-semibold leading-relaxed">{matchedStore.address}</span>
                  </div>
                  <button
                    onClick={handleCopyAddress}
                    className="text-slate-400 hover:text-blue-600 p-1 transition-colors cursor-pointer shrink-0"
                    title="Sao chép địa chỉ"
                  >
                    {copiedAddress ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-200/60">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{matchedStore.openHours}</span>
                  </span>
                  <a
                    href={`tel:${matchedStore.phone}`}
                    className="flex items-center gap-1 text-blue-600 hover:underline font-bold"
                  >
                    <Phone className="w-3 h-3" />
                    <span>{matchedStore.phone}</span>
                  </a>
                </div>
              </div>

              {/* Cashback perk banner */}
              <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-2xl p-3 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center shrink-0 font-bold shadow-xs">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="text-xs">
                  <span className="font-bold text-orange-950 block">Ưu đãi độc quyền tại quầy:</span>
                  <span className="text-orange-800 text-[11px] font-medium leading-tight">
                    {matchedStore.perk}
                  </span>
                </div>
              </div>
            </div>

            {/* Form Lập Kế Hoạch Lộ Trình (Directions Planning Form) */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-4">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Navigation className="w-4 h-4 text-blue-600" />
                <span>Form Chỉ Đường &amp; Tùy Chỉnh Điểm Đến</span>
              </h3>

              {/* Origin input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <label className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-200 inline-block"></span>
                    <span>Điểm xuất phát:</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleUseGPS}
                    disabled={gpsLoading}
                    className="text-blue-600 hover:text-blue-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <LocateFixed className={`w-3.5 h-3.5 ${gpsLoading ? 'animate-spin' : ''}`} />
                    <span>{gpsLoading ? 'Đang định vị...' : gpsSuccess ? 'Đã định vị GPS' : 'Lấy vị trí GPS'}</span>
                  </button>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="Nhập điểm xuất phát của bạn..."
                    className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden pr-8 shadow-2xs transition-all"
                  />
                  <span className="absolute right-3 top-3 text-slate-400">
                    <Navigation className="w-3.5 h-3.5" />
                  </span>
                </div>

                {/* Quick origin chips */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {quickOrigins.map((place) => (
                    <button
                      key={place}
                      type="button"
                      onClick={() => setOrigin(place)}
                      className={`text-[10px] px-2.5 py-1 rounded-xl transition-all cursor-pointer font-medium ${
                        origin === place
                          ? 'bg-blue-600 text-white font-bold'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                      }`}
                    >
                      {place.split(',')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Destination Input */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-rose-200 inline-block"></span>
                  <span>Điểm đến (Cửa hàng cần tới):</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden pr-8 shadow-2xs transition-all"
                  />
                  <span className="absolute right-3 top-3 text-rose-500">
                    <MapPin className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

              {/* Travel Mode Selector */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-700 block">Chọn phương tiện di chuyển:</span>
                <div className="grid grid-cols-4 gap-2 bg-slate-100 p-1.5 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setTravelMode('two-wheeler')}
                    className={`py-2 px-1 rounded-xl text-center text-xs font-bold transition-all flex flex-col items-center gap-1 cursor-pointer ${
                      travelMode === 'two-wheeler'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Bike className="w-4 h-4" />
                    <span className="text-[10px]">Xe máy</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTravelMode('driving')}
                    className={`py-2 px-1 rounded-xl text-center text-xs font-bold transition-all flex flex-col items-center gap-1 cursor-pointer ${
                      travelMode === 'driving'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Car className="w-4 h-4" />
                    <span className="text-[10px]">Ô tô</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTravelMode('walking')}
                    className={`py-2 px-1 rounded-xl text-center text-xs font-bold transition-all flex flex-col items-center gap-1 cursor-pointer ${
                      travelMode === 'walking'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Footprints className="w-4 h-4" />
                    <span className="text-[10px]">Đi bộ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTravelMode('transit')}
                    className={`py-2 px-1 rounded-xl text-center text-xs font-bold transition-all flex flex-col items-center gap-1 cursor-pointer ${
                      travelMode === 'transit'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Bus className="w-4 h-4" />
                    <span className="text-[10px]">Xe buýt</span>
                  </button>
                </div>
              </div>

              {/* Travel Estimates Box */}
              <div className="bg-gradient-to-br from-blue-50/90 to-indigo-50/60 border border-blue-200/80 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-xs">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] text-blue-700 font-extrabold uppercase tracking-wider block">
                        Thời gian ước tính
                      </span>
                      <span className="text-base font-black text-slate-900">{travelEstimates.time}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 font-medium block">Khoảng cách</span>
                    <span className="text-xs font-extrabold text-blue-700">{travelEstimates.distance}</span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-600 pt-2 border-t border-blue-200/50 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
                    <span>{travelEstimates.routeTitle}</span>
                  </div>
                  <p className="text-slate-500 leading-relaxed text-[11px]">{travelEstimates.note}</p>
                </div>
              </div>

              {/* Turn-by-turn Step Guidance List */}
              <div className="space-y-2 pt-1">
                <span className="text-xs font-bold text-slate-700 block">Lộ trình chi tiết từng bước:</span>
                <div className="space-y-2 border border-slate-200 rounded-2xl p-3 bg-slate-50/60 text-xs">
                  {travelEstimates.steps.map((st, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-slate-700">
                      <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="text-[11px] font-medium leading-relaxed">{st.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Form Action Buttons */}
              <div className="space-y-2.5 pt-2">
                <a
                  href={googleMapsDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black text-xs py-3.5 px-4 rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 group cursor-pointer text-center"
                >
                  <span>Mở chỉ đường trên Google Maps (Tab mới)</span>
                  <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Đã sao chép' : 'Sao chép link'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowQrModal(true)}
                    className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-[11px] py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Mã QR trên ĐT</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Switch to Other Partner Stores */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  Cửa hàng đối tác gần bạn khác
                </h4>
                <button
                  onClick={() => navigate('/stores')}
                  className="text-[11px] text-blue-600 font-bold hover:underline"
                >
                  Xem tất cả
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {DEFAULT_STORES_DATABASE.filter((s) => s.id !== matchedStore.id).slice(0, 3).map((st) => (
                  <div
                    key={st.id}
                    onClick={() => handleSelectStore(st)}
                    className="p-3 rounded-2xl border border-slate-200 hover:border-blue-400 bg-slate-50/50 hover:bg-white hover:shadow-sm transition-all cursor-pointer flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-9 h-9 rounded-xl ${st.iconBg} flex items-center justify-center shrink-0`}>
                        <span className="material-symbols-outlined text-[18px]">{st.icon}</span>
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                          {st.name}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">{st.branch}</div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-extrabold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full block">
                        {st.cashback}
                      </span>
                      <span className="text-[10px] text-slate-400 mt-0.5 block">{st.distance}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Expansive Interactive Google Maps & Route Display */}
          <div className="lg:col-span-7 sticky top-20 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md overflow-hidden relative flex flex-col">
              {/* Map Floating Top Control Bar */}
              <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <div>
                    <h3 className="text-xs font-black text-white">
                      Bản Đồ Google Maps Trực Tiếp
                    </h3>
                    <p className="text-[10px] text-slate-300">
                      Hiển thị vị trí tọa độ {matchedStore.lat}, {matchedStore.lng}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={googleMapsDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 shadow-xs"
                    title="Mở toàn màn hình Google Maps"
                  >
                    <span>Toàn màn hình</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Embedded Google Maps Container */}
              <div className="w-full h-[520px] sm:h-[620px] bg-slate-100 relative">
                <iframe
                  title={`Google Maps - ${matchedStore.name}`}
                  src={embedMapUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={true}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full"
                ></iframe>

                {/* Floating bottom badge on Map */}
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-slate-900">{matchedStore.name}</div>
                      <div className="text-[11px] text-slate-500">{matchedStore.address}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
                    <button
                      onClick={() => eventBus.emit(MFE_EVENTS.OPEN_MERCHANT_INFO, matchedStore.slug || 'highlands-coffee')}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                    >
                      Thông tin nhãn hàng
                    </button>
                    <a
                      href={googleMapsDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <span>Bắt đầu đi</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Bottom Footer Info Strip */}
              <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-[11px]">
                    Quét mã QR tại quầy thanh toán để nhận ngay <strong>{matchedStore.cashback}</strong> vào ví Luvio.
                  </span>
                </div>
                <div className="text-[11px] font-semibold text-slate-500">
                  Hỗ trợ: {matchedStore.phone}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* QR Code Modal for Phone Navigation & Cashback */}
      {showQrModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setShowQrModal(false)}
        >
          <div
            className="bg-white rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl space-y-4 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center mx-auto">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Mở chỉ đường trên điện thoại</h3>
              <p className="text-xs text-slate-500 mt-1">
                Dùng camera điện thoại quét mã QR bên dưới để mở trực tiếp Google Maps hoặc nhận hoàn tiền {matchedStore.cashback} tại quầy!
              </p>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex justify-center shadow-inner">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(googleMapsDirectUrl)}`}
                alt="QR Code Google Maps Directions"
                className="w-44 h-44"
              />
            </div>

            <div className="text-[11px] font-mono text-slate-500 bg-slate-100 py-1.5 px-3 rounded-xl truncate">
              LUVIO-NAV-{matchedStore.id.toUpperCase()}-MAPS
            </div>

            <div className="space-y-2">
              <a
                href={googleMapsDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all block cursor-pointer"
              >
                Mở Google Maps ngay
              </a>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
