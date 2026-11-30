import React from 'react';
import { eventBus, MFE_EVENTS } from '../micro-frontends/shared/event-bus.ts';

export const SmartCashbackPicks: React.FC = () => {
  return (
    <section className="max-w-[1280px] mx-auto px-gutter w-full mb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-secondary-fixed text-secondary px-3 py-1 rounded-full font-label-sm text-label-sm mb-2.5 font-bold uppercase tracking-wide">
            <span className="material-symbols-outlined text-[16px]">local_fire_department</span>
            <span>SMART CASHBACK PICKS</span>
          </div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface font-extrabold tracking-tight text-2xl sm:text-3xl">
            Top Chuyên Mục Ưu Đãi Độc Quyền &amp; Lựa Chọn Thông Minh
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1 text-sm text-slate-500">
            Các bộ sưu tập ưu đãi hot được phân tích và tuyển chọn riêng cho thành viên Luvio
          </p>
        </div>
        <button
          onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'offers')}
          className="inline-flex items-center gap-1 font-label-md text-label-md text-primary hover:text-primary-container font-bold group self-start md:self-auto cursor-pointer"
        >
          <span>Khám phá toàn bộ bộ sưu tập</span>
          <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
            arrow_forward
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Card 1: Săn Deal 0đ Hoàn Tiền X2 */}
        <div className="bg-gradient-to-br from-surface-container-lowest to-secondary-fixed/40 rounded-3xl p-6 shadow-xs hover:shadow-xl transition-all border border-secondary-fixed/50 flex flex-col justify-between relative overflow-hidden group">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <span className="bg-secondary text-on-secondary font-bold text-xs px-3 py-1 rounded-full shadow-xs">
                HOT TREND
              </span>
              <span className="font-label-sm text-label-sm text-secondary font-extrabold bg-surface-container-lowest/80 px-2.5 py-1 rounded-lg backdrop-blur-xs">
                ⚡ Cực sốc hôm nay
              </span>
            </div>
            <h3 className="font-headline-md text-headline-md text-on-surface font-extrabold leading-tight mb-2 group-hover:text-secondary transition-colors text-xl">
              Săn Deal 0đ Hoàn Tiền X2
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-4 text-xs text-slate-600">
              Nhận hoàn tiền nhân đôi không giới hạn cùng kho voucher freeship 0 đồng từ Shopee, Lazada và TikTok Shop.
            </p>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-7 h-7 rounded-lg bg-surface-container-lowest flex items-center justify-center font-bold text-xs text-secondary shadow-xs">
                2X
              </span>
              <span className="text-body-sm font-bold text-on-surface text-xs">
                Hoàn tiền lên tới 35%
              </span>
            </div>
          </div>
          <div className="pt-4 border-t border-secondary-fixed/50 flex items-center justify-between relative z-10">
            <span className="text-[12px] text-on-surface-variant font-medium text-slate-500">
              Hơn 12.400 người đã nhận
            </span>
            <button
              onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'offers')}
              className="inline-flex items-center gap-1 bg-secondary text-on-secondary px-4 py-2 rounded-xl font-label-md text-label-md font-bold shadow-md hover:opacity-90 transition-opacity text-xs cursor-pointer"
            >
              <span>Săn ngay</span>
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </button>
          </div>
        </div>

        {/* Card 2: Hoàn Tiền Du Lịch & Nghỉ Dưỡng */}
        <div className="bg-gradient-to-br from-surface-container-lowest to-surface-container-high rounded-3xl p-6 shadow-xs hover:shadow-xl transition-all border border-primary/20 flex flex-col justify-between relative overflow-hidden group">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <span className="bg-primary text-on-primary font-bold text-xs px-3 py-1 rounded-full shadow-xs">
                DU LỊCH 2026
              </span>
              <span className="font-label-sm text-label-sm text-primary font-extrabold bg-surface-container-lowest/80 px-2.5 py-1 rounded-lg backdrop-blur-xs">
                ✈️ Vé &amp; Khách sạn
              </span>
            </div>
            <h3 className="font-headline-md text-headline-md text-on-surface font-extrabold leading-tight mb-2 group-hover:text-primary transition-colors text-xl">
              Hoàn Tiền Du Lịch &amp; Nghỉ Dưỡng
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-4 text-xs text-slate-600">
              Đặt phòng Agoda, Booking.com, Traveloka và tour Klook với mức chiết khấu tiền mặt hoàn ví tức thì lên đến 15%.
            </p>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-7 h-7 rounded-lg bg-surface-container-lowest flex items-center justify-center font-bold text-xs text-primary shadow-xs">
                15%
              </span>
              <span className="text-body-sm font-bold text-on-surface text-xs">
                Tối đa 1.200.000₫/chuyến
              </span>
            </div>
          </div>
          <div className="pt-4 border-t border-primary/20 flex items-center justify-between relative z-10">
            <span className="text-[12px] text-on-surface-variant font-medium text-slate-500">
              Áp dụng cả dịp lễ, cuối tuần
            </span>
            <button
              onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'offers')}
              className="inline-flex items-center gap-1 bg-primary text-on-primary px-4 py-2 rounded-xl font-label-md text-label-md font-bold shadow-md hover:bg-primary-container transition-colors text-xs cursor-pointer"
            >
              <span>Đặt ngay</span>
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </button>
          </div>
        </div>

        {/* Card 3: Đối Tác Hoàn Tiền Siêu Tốc */}
        <div className="bg-gradient-to-br from-surface-container-lowest to-tertiary-fixed/30 rounded-3xl p-6 shadow-xs hover:shadow-xl transition-all border border-tertiary-fixed flex flex-col justify-between relative overflow-hidden group">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <span className="bg-tertiary text-on-tertiary font-bold text-xs px-3 py-1 rounded-full shadow-xs">
                SIÊU TỐC
              </span>
              <span className="font-label-sm text-label-sm text-tertiary font-extrabold bg-surface-container-lowest/80 px-2.5 py-1 rounded-lg backdrop-blur-xs">
                ⏱️ Dưới 30 phút
              </span>
            </div>
            <h3 className="font-headline-md text-headline-md text-on-surface font-extrabold leading-tight mb-2 group-hover:text-tertiary transition-colors text-xl">
              Đối Tác Hoàn Tiền Siêu Tốc
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-4 text-xs text-slate-600">
              Không cần chờ đối soát nhiều ngày. Quét mã tại Phúc Long, Highlands, Grab, Circle K nhận tiền về ví trong vòng 30 phút.
            </p>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-7 h-7 rounded-lg bg-surface-container-lowest flex items-center justify-center font-bold text-xs text-tertiary shadow-xs">
                30m
              </span>
              <span className="text-body-sm font-bold text-on-surface text-xs">
                Tự động xác thực hóa đơn
              </span>
            </div>
          </div>
          <div className="pt-4 border-t border-tertiary-fixed flex items-center justify-between relative z-10">
            <span className="text-[12px] text-on-surface-variant font-medium text-slate-500">
              Hơn 1.800 điểm liên kết
            </span>
            <button
              onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'stores')}
              className="inline-flex items-center gap-1 bg-tertiary text-on-tertiary px-4 py-2 rounded-xl font-label-md text-label-md font-bold shadow-md hover:opacity-90 transition-opacity text-xs cursor-pointer"
            >
              <span>Trải nghiệm</span>
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
