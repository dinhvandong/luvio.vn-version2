import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventBus, MFE_EVENTS } from '../micro-frontends/shared/event-bus.ts';

export const NearbyStores: React.FC = () => {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState('Quận 1, TP. Hồ Chí Minh');
  const [gpsActive, setGpsActive] = useState(false);

  const stores = [
    {
      id: 'pl',
      name: 'Phúc Long Coffee & Tea',
      branch: 'Chi nhánh Ngô Đức Kế, Q.1',
      address: '63 Ngô Đức Kế, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
      category: 'Cà phê & Đồ uống',
      distance: 'Cách bạn 450m',
      cashback: 'Hoàn 15%',
      rating: '4.8',
      reviews: '1.2k',
      perk: 'Tặng voucher 20k khi quét mã lần đầu',
      icon: 'local_cafe',
      iconBg: 'bg-tertiary-fixed/30 text-tertiary',
      phone: '028 3822 8333',
      openHours: '07:00 - 22:30',
      lat: 10.7733,
      lng: 106.7042,
    },
    {
      id: 'ag',
      name: 'Annam Gourmet Market',
      branch: 'Hai Bà Trưng, Q.1',
      address: '16-18 Hai Bà Trưng, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
      category: 'Siêu thị & Thực phẩm',
      distance: 'Cách bạn 800m',
      cashback: 'Hoàn 10%',
      rating: '4.9',
      reviews: '850',
      perk: 'Tích điểm nhân đôi thứ 4 hàng tuần',
      icon: 'shopping_basket',
      iconBg: 'bg-secondary-fixed/40 text-secondary',
      phone: '028 3822 9332',
      openHours: '08:00 - 22:00',
      lat: 10.7766,
      lng: 106.7038,
    },
    {
      id: 'ck',
      name: 'Circle K Convenient',
      branch: 'Lê Thánh Tôn, Q.1',
      address: '92 Lê Thánh Tôn, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
      category: 'Cửa hàng tiện lợi 24/7',
      distance: 'Cách bạn 250m',
      cashback: 'Hoàn 8% tức thì',
      rating: '4.7',
      reviews: '2.4k',
      perk: 'Mở cửa 24/7 - Hoàn tiền trực tiếp ví Luvio',
      icon: 'store',
      iconBg: 'bg-error-container/50 text-error',
      phone: '1900 6368',
      openHours: 'Mở cửa 24/7',
      lat: 10.7758,
      lng: 106.7005,
    },
    {
      id: 'gd',
      name: 'Guardian Cosmetics',
      branch: 'Đồng Khởi, Q.1',
      address: '117 Đồng Khởi, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
      category: 'Sắc đẹp & Sức khỏe',
      distance: 'Cách bạn 1.1km',
      cashback: 'Hoàn 20%',
      rating: '4.9',
      reviews: '1.8k',
      perk: 'Áp dụng cộng dồn thẻ thành viên',
      icon: 'spa',
      iconBg: 'bg-primary-fixed text-primary',
      phone: '028 3824 8888',
      openHours: '08:30 - 22:00',
      lat: 10.7752,
      lng: 106.7029,
      slug: 'tiki',
    },
  ];

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleActivateGPS = () => {
    setGpsActive(true);
    showNotification('Đã kích hoạt định vị GPS thành công! Đang hiển thị cửa hàng gần nhất trong bán kính 1km.');
  };

  return (
    <section id="nearby-stores-section" className="max-w-[1280px] mx-auto px-4 md:px-gutter w-full mb-10 md:mb-20 scroll-mt-16">
      {/* Header Section */}
      <div className="flex flex-col gap-3 md:gap-4 mb-5 md:mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-tertiary/10 text-tertiary px-3 py-1 rounded-full font-label-sm text-label-sm mb-2.5 font-bold">
              <span className="material-symbols-outlined text-[16px]">near_me</span>
              <span>HOÀN TIỀN TẠI CỬA HÀNG (O2O / QUÉT MÃ TẠI QUẦY)</span>
            </div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface font-extrabold tracking-tight text-2xl sm:text-3xl">
              Khám phá cửa hàng quanh bạn
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant mt-1 max-w-2xl text-sm text-slate-500">
              Ghé các cửa hàng đối tác gần bạn nhất, quét mã hóa đơn hoặc thanh toán qua Luvio để nhận hoàn tiền tức thì đến 25%.
            </p>
          </div>
          <button
            onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'stores')}
            className="inline-flex items-center gap-1 font-label-md text-label-md text-primary hover:text-primary-container font-bold group self-start sm:self-center cursor-pointer"
          >
            <span>Xem bản đồ toàn màn hình</span>
            <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
              map
            </span>
          </button>
        </div>

        {/* Location Picker & Distance Filters Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container-low/70 p-3 rounded-2xl border border-outline-variant/30">
          <div className="flex flex-wrap items-center gap-2">
            {/* Location Selector Trigger */}
            <button
              onClick={() => {
                const next = selectedLocation.includes('Quận 1')
                  ? 'Quận Hoàn Kiếm, Hà Nội'
                  : 'Quận 1, TP. Hồ Chí Minh';
                setSelectedLocation(next);
              }}
              className="flex items-center gap-2 bg-surface-container-lowest text-on-surface px-3.5 py-1.5 rounded-xl shadow-xs border border-outline-variant/30 hover:border-primary text-xs font-bold transition-all cursor-pointer"
              type="button"
            >
              <span className="material-symbols-outlined text-primary text-[18px]">location_on</span>
              <span>{selectedLocation}</span>
              <span className="material-symbols-outlined text-outline text-[16px]">keyboard_arrow_down</span>
            </button>
            <div className="h-5 w-px bg-outline-variant/30 hidden sm:block mx-1"></div>

            {/* Filter Chips */}
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1.5 rounded-xl font-label-sm text-xs font-semibold shadow-xs transition-colors cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest hover:bg-surface-container-high text-on-surface-variant border border-outline-variant/30'
              }`}
              type="button"
            >
              Tất cả
            </button>
            <button
              onClick={() => setActiveFilter('<1km')}
              className={`px-3 py-1.5 rounded-xl font-label-sm text-xs font-semibold transition-colors cursor-pointer border border-outline-variant/30 ${
                activeFilter === '<1km'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest hover:bg-surface-container-high text-on-surface-variant'
              }`}
              type="button"
            >
              &lt; 1km
            </button>
            <button
              onClick={() => setActiveFilter('1-3km')}
              className={`px-3 py-1.5 rounded-xl font-label-sm text-xs font-semibold transition-colors cursor-pointer border border-outline-variant/30 ${
                activeFilter === '1-3km'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest hover:bg-surface-container-high text-on-surface-variant'
              }`}
              type="button"
            >
              1 - 3km
            </button>
            <button
              onClick={() => setActiveFilter('3-5km')}
              className={`px-3 py-1.5 rounded-xl font-label-sm text-xs font-semibold transition-colors cursor-pointer border border-outline-variant/30 ${
                activeFilter === '3-5km'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest hover:bg-surface-container-high text-on-surface-variant'
              }`}
              type="button"
            >
              3 - 5km
            </button>
            <button
              onClick={() => setActiveFilter('open')}
              className={`px-3 py-1.5 rounded-xl font-label-sm text-xs font-semibold transition-colors border border-outline-variant/30 flex items-center gap-1 cursor-pointer ${
                activeFilter === 'open'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest hover:bg-surface-container-high text-tertiary'
              }`}
              type="button"
            >
              <span className="w-2 h-2 rounded-full bg-tertiary inline-block"></span>
              <span>Đang mở cửa</span>
            </button>
          </div>

          <div className="text-xs text-on-surface-variant font-medium flex items-center gap-1.5 text-slate-500">
            <span className="material-symbols-outlined text-[16px] text-tertiary">radar</span>
            <span>Tìm thấy <strong>48 địa điểm</strong> gần bạn</span>
          </div>
        </div>
      </div>

      {/* 4 Detailed Nearby Store Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        {stores.map((store) => (
          <div
            key={store.id}
            className="bg-surface-container-lowest rounded-3xl p-5 shadow-xs hover:shadow-xl transition-all border border-outline-variant/30 flex flex-col justify-between group"
          >
            <div>
              {/* Header with Badges */}
              <div className="flex items-start justify-between gap-2 mb-3.5">
                <span className="inline-flex items-center gap-1 bg-tertiary/10 text-tertiary text-[11px] font-bold px-2.5 py-1 rounded-full">
                  <span className="material-symbols-outlined text-[14px]">distance</span>
                  {store.distance}
                </span>
                <span className="bg-secondary-fixed text-secondary font-extrabold text-[12px] px-2.5 py-1 rounded-full whitespace-nowrap shadow-xs">
                  {store.cashback}
                </span>
              </div>

              {/* Store Identity */}
              <div className="flex items-center gap-3 mb-3">
                <div
                  className={`w-12 h-12 rounded-2xl ${store.iconBg} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
                >
                  <span className="material-symbols-outlined text-[26px]">{store.icon}</span>
                </div>
                <div>
                  <h3 className="font-headline-sm text-sm text-on-surface font-bold leading-tight group-hover:text-primary transition-colors">
                    {store.name}
                  </h3>
                  <p className="font-body-sm text-[11px] text-on-surface-variant mt-0.5 truncate text-slate-500">
                    {store.branch}
                  </p>
                </div>
              </div>

              {/* Category & Rating */}
              <div className="flex items-center justify-between text-xs text-on-surface-variant py-2 border-y border-outline-variant/30 mb-3">
                <span className="font-semibold text-primary">{store.category}</span>
                <div className="flex items-center gap-1 text-secondary font-bold text-[12px]">
                  <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    star
                  </span>
                  <span>{store.rating}</span>
                  <span className="text-outline text-[11px] font-normal text-slate-400">({store.reviews})</span>
                </div>
              </div>

              {/* Extra Perk Callout */}
              <div className="bg-surface-container-low p-2.5 rounded-xl flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-secondary text-[18px] shrink-0">redeem</span>
                <span className="text-[11px] font-semibold text-on-surface leading-tight text-slate-700">
                  {store.perk}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-auto">
              <button
                onClick={() => eventBus.emit(MFE_EVENTS.OPEN_MERCHANT_INFO, store.slug || 'highlands-coffee')}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-label-md text-xs py-2 rounded-xl transition-all flex items-center justify-center gap-1 font-bold cursor-pointer"
                type="button"
                title="Xem thông tin chi tiết nhãn hàng"
              >
                <span className="material-symbols-outlined text-[15px] text-blue-600">info</span>
                <span>Thông tin</span>
              </button>
              <button
                onClick={() => {
                  navigate(`/directions/${store.id}`);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="bg-primary hover:bg-primary-container text-on-primary font-label-md text-xs py-2 rounded-xl transition-all flex items-center justify-center gap-1 shadow-xs hover:shadow-primary/25 cursor-pointer font-bold"
                type="button"
                title={`Chỉ đường Google Maps tới ${store.name}`}
              >
                <span className="material-symbols-outlined text-[15px]">directions</span>
                <span>Chỉ đường</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Floating Notification Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900/95 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 max-w-md border border-slate-700 text-xs font-medium animate-in fade-in slide-in-from-bottom-4">
          <span className="material-symbols-outlined text-emerald-400 text-[20px] shrink-0">check_circle</span>
          <span className="flex-1">{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-slate-400 hover:text-white p-1">
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Bottom Interactive GPS Promotion Strip */}
      <div className="bg-gradient-to-r from-primary/10 via-surface-container-high to-surface-container-low rounded-3xl p-5 sm:p-6 border border-primary/20 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-md">
            <span className="material-symbols-outlined text-[26px]">my_location</span>
          </div>
          <div>
            <h4 className="font-headline-sm text-headline-sm text-on-surface font-bold text-base sm:text-lg">
              Bật định vị GPS để tự động dò tìm ưu đãi quanh bạn
            </h4>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 text-xs text-slate-600">
              Hơn 1.200 cửa hàng đối tác hỗ trợ quét mã nhận hoàn tiền ngay lập tức trong bán kính 5km.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto justify-end">
          <button
            onClick={handleActivateGPS}
            className="bg-primary hover:bg-primary-container text-on-primary font-label-md text-xs px-5 py-2.5 rounded-xl transition-all flex items-center gap-2 shadow-md hover:shadow-primary/25 font-bold cursor-pointer"
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">explore</span>
            <span>{gpsActive ? 'Đã bật định vị' : 'Kích hoạt định vị'}</span>
          </button>
          <button
            onClick={() => eventBus.emit(MFE_EVENTS.OPEN_WALLET)}
            className="bg-surface-container-lowest hover:bg-surface-container-high text-on-surface font-label-md text-xs px-4 py-2.5 rounded-xl transition-all border border-outline-variant/30 flex items-center gap-1.5 font-bold cursor-pointer"
            type="button"
          >
            <span className="material-symbols-outlined text-primary text-[18px]">qr_code_scanner</span>
            <span>Quét mã tại quầy</span>
          </button>
        </div>
      </div>
    </section>
  );
};
