import React from 'react';
import { eventBus, MFE_EVENTS } from '../micro-frontends/shared/event-bus.ts';

export const HowItWorks: React.FC = () => {
  return (
    <section className="max-w-[1280px] mx-auto px-gutter w-full mb-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* 4 Steps Flow (8 Cols) */}
        <div className="lg:col-span-8 bg-surface-container-lowest rounded-3xl p-8 sm:p-10 shadow-lg flex flex-col justify-between border border-outline-variant/20">
          <div>
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full font-label-sm text-xs font-bold mb-3">
              QUY TRÌNH ĐƠN GIẢN
            </div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface font-extrabold tracking-tight text-2xl sm:text-3xl">
              Luvio hoạt động như thế nào?
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant mt-1 mb-8 text-sm text-slate-500">
              Chỉ 4 bước đơn giản để nhận hoàn tiền thật vào tài khoản ví
            </p>

            {/* Steps Horizontal Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 relative">
              {/* Step 1 */}
              <div className="bg-surface-container-low/70 rounded-2xl p-5 flex flex-col relative border border-outline-variant/20">
                <div className="flex items-center justify-between mb-4">
                  <span className="w-8 h-8 rounded-full bg-primary text-on-primary font-bold flex items-center justify-center text-sm">
                    1
                  </span>
                  <span className="material-symbols-outlined text-primary text-[28px]">search</span>
                </div>
                <h4 className="font-headline-sm text-sm text-on-surface font-bold mb-1.5">Tìm ưu đãi</h4>
                <p className="font-body-sm text-xs text-on-surface-variant text-slate-600">
                  Chọn cửa hàng, sản phẩm hoặc dịch vụ bạn yêu thích trên Luvio.
                </p>
              </div>

              {/* Step 2 */}
              <div className="bg-surface-container-low/70 rounded-2xl p-5 flex flex-col relative border border-outline-variant/20">
                <div className="flex items-center justify-between mb-4">
                  <span className="w-8 h-8 rounded-full bg-secondary text-on-secondary font-bold flex items-center justify-center text-sm">
                    2
                  </span>
                  <span className="material-symbols-outlined text-secondary text-[28px]">
                    shopping_cart_checkout
                  </span>
                </div>
                <h4 className="font-headline-sm text-sm text-on-surface font-bold mb-1.5">Mua sắm</h4>
                <p className="font-body-sm text-xs text-on-surface-variant text-slate-600">
                  Nhấn vào liên kết hoặc quét mã QR trực tiếp tại quầy thanh toán.
                </p>
              </div>

              {/* Step 3 */}
              <div className="bg-surface-container-low/70 rounded-2xl p-5 flex flex-col relative border border-outline-variant/20">
                <div className="flex items-center justify-between mb-4">
                  <span className="w-8 h-8 rounded-full bg-tertiary text-on-tertiary font-bold flex items-center justify-center text-sm">
                    3
                  </span>
                  <span className="material-symbols-outlined text-tertiary text-[28px]">
                    account_balance_wallet
                  </span>
                </div>
                <h4 className="font-headline-sm text-sm text-on-surface font-bold mb-1.5">Nhận hoàn tiền</h4>
                <p className="font-body-sm text-xs text-on-surface-variant text-slate-600">
                  Giao dịch đủ điều kiện sẽ được tự động ghi nhận vào ví Luvio.
                </p>
              </div>

              {/* Step 4 */}
              <div className="bg-surface-container-low/70 rounded-2xl p-5 flex flex-col relative border border-outline-variant/20">
                <div className="flex items-center justify-between mb-4">
                  <span className="w-8 h-8 rounded-full bg-primary-container text-on-primary font-bold flex items-center justify-center text-sm">
                    4
                  </span>
                  <span className="material-symbols-outlined text-primary-container text-[28px]">payments</span>
                </div>
                <h4 className="font-headline-sm text-sm text-on-surface font-bold mb-1.5">Rút tiền về ví</h4>
                <p className="font-body-sm text-xs text-on-surface-variant text-slate-600">
                  Dùng hoàn tiền để tiếp tục mua sắm hoặc rút trực tiếp về tài khoản.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 flex items-center justify-between flex-wrap gap-4 border-t border-slate-100">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-tertiary text-[24px]">verified_user</span>
              <span className="font-body-md text-sm text-on-surface font-semibold">
                Tự động đối soát minh bạch, không phát sinh chi phí ẩn
              </span>
            </div>
            <button
              onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'guide')}
              className="text-primary hover:text-primary-container font-label-md font-bold flex items-center gap-1 text-sm cursor-pointer"
              type="button"
            >
              <span>Tìm hiểu chi tiết cơ chế hoàn tiền</span>
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </button>
          </div>
        </div>

        {/* Download App Card (4 Cols) */}
        <div className="lg:col-span-4 bg-gradient-to-br from-primary-fixed via-surface-container-high to-surface-container-low rounded-3xl p-8 shadow-lg flex flex-col justify-between relative overflow-hidden border border-outline-variant/20">
          <div>
            <div className="inline-flex items-center gap-2 bg-primary text-on-primary px-3 py-1 rounded-full font-label-sm text-xs font-bold mb-3">
              APP MOBILE
            </div>
            <h3 className="font-headline-lg text-headline-lg text-on-surface font-extrabold tracking-tight text-2xl">
              Tải ứng dụng Luvio
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant mt-1 mb-6 text-sm text-slate-600">
              Mua sắm tiện lợi, theo dõi tiền hoàn mọi lúc, mọi nơi
            </p>

            <div className="flex items-center gap-4 bg-surface-container-lowest/80 backdrop-blur-md p-4 rounded-2xl mb-6 shadow-xs border border-white/40">
              {/* Inline Clean SVG QR Code */}
              <div className="w-20 h-20 bg-surface-container-lowest p-1 rounded-xl shadow-inner shrink-0 flex items-center justify-center">
                <svg className="w-full h-full text-on-surface" fill="currentColor" viewBox="0 0 100 100">
                  <rect height="30" rx="4" width="30" x="0" y="0"></rect>
                  <rect fill="white" height="18" rx="2" width="18" x="6" y="6"></rect>
                  <rect height="10" width="10" x="10" y="10"></rect>
                  <rect height="30" rx="4" width="30" x="70" y="0"></rect>
                  <rect fill="white" height="18" rx="2" width="18" x="76" y="6"></rect>
                  <rect height="10" width="10" x="80" y="10"></rect>
                  <rect height="30" rx="4" width="30" x="0" y="70"></rect>
                  <rect fill="white" height="18" rx="2" width="18" x="6" y="76"></rect>
                  <rect height="10" width="10" x="10" y="80"></rect>
                  <rect height="20" width="10" x="40" y="10"></rect>
                  <rect height="15" width="8" x="55" y="0"></rect>
                  <rect height="20" rx="2" width="20" x="40" y="40"></rect>
                  <rect height="12" width="12" x="70" y="45"></rect>
                  <rect height="10" width="15" x="85" y="45"></rect>
                  <rect height="30" width="15" x="70" y="70"></rect>
                  <rect height="10" width="20" x="40" y="75"></rect>
                </svg>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  onClick={() => alert('Đang mở kho ứng dụng Apple App Store...')}
                  className="bg-inverse-surface text-inverse-on-surface px-3 py-1.5 rounded-xl text-left flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[20px]">file_download</span>
                  <div className="text-[10px] leading-tight">
                    <span className="opacity-70 block">Tải về trên</span>
                    <span className="font-bold text-xs">App Store</span>
                  </div>
                </button>

                <button
                  onClick={() => alert('Đang mở kho ứng dụng Google Play...')}
                  className="bg-inverse-surface text-inverse-on-surface px-3 py-1.5 rounded-xl text-left flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[20px]">shop</span>
                  <div className="text-[10px] leading-tight">
                    <span className="opacity-70 block">Tải ngay trên</span>
                    <span className="font-bold text-xs">Google Play</span>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <div className="relative h-24 flex items-center justify-end">
            <div className="w-full bg-surface-container-lowest/70 rounded-xl p-3 backdrop-blur-xs flex items-center gap-3 border border-white/50">
              <span className="material-symbols-outlined text-secondary text-[24px]">workspace_premium</span>
              <div className="font-body-sm text-xs text-on-surface text-slate-700">
                <span className="font-bold">Đánh giá 4.9/5</span> trên cả 2 kho ứng dụng với hơn 100k lượt tải.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
