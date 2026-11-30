import React from 'react';

interface PromoBannersProps {
  isLoggedIn?: boolean;
  onOpenReferral: () => void;
  onOpenPartner: () => void;
}

export const PromoBanners: React.FC<PromoBannersProps> = ({
  isLoggedIn = false,
  onOpenReferral,
  onOpenPartner,
}) => {
  return (
    <section className="max-w-[1280px] mx-auto px-gutter w-full mb-20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Banner 1: Refer Friends */}
        <div className="bg-gradient-to-br from-surface-container-lowest to-surface-container-low rounded-3xl p-8 shadow-xl flex flex-col justify-between relative overflow-hidden border border-outline-variant/30">
          <div className="relative z-10">
            <span className="inline-block bg-secondary-fixed text-secondary font-label-sm text-xs px-3 py-1 rounded-full mb-3 font-bold">
              CHƯƠNG TRÌNH ĐẠI SỨ
            </span>
            <h3 className="font-headline-lg text-headline-lg text-on-surface font-extrabold tracking-tight text-2xl sm:text-3xl leading-snug">
              Giới thiệu bạn bè<br />
              <span className="text-secondary">Nhận hoa hồng trọn đời</span>
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant mt-2 max-w-sm text-xs sm:text-sm text-slate-600">
              Chia sẻ Luvio và nhận hoa hồng hấp dẫn từ mỗi giao dịch mua sắm thành công của bạn bè trong suốt thời gian sử dụng.
            </p>
          </div>
          <div className="mt-6 pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
            {isLoggedIn ? (
              <button
                onClick={onOpenReferral}
                className="bg-primary hover:bg-primary-container text-on-primary font-label-md text-xs sm:text-sm px-6 py-3 rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer font-bold"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">share</span>
                <span>Mời bạn bè</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            ) : (
              <button
                onClick={onOpenReferral}
                className="bg-slate-900 hover:bg-slate-800 text-white font-label-md text-xs sm:text-sm px-6 py-3 rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer font-bold"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">login</span>
                <span>Đăng nhập để nhận mã giới thiệu</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            )}
            <div className="flex items-center -space-x-2">
              <span className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-xs font-bold text-primary shadow-xs">
                HN
              </span>
              <span className="w-8 h-8 rounded-full bg-secondary-fixed flex items-center justify-center text-xs font-bold text-secondary shadow-xs">
                TD
              </span>
              <span className="w-8 h-8 rounded-full bg-tertiary-fixed flex items-center justify-center text-xs font-bold text-tertiary shadow-xs">
                +5k
              </span>
            </div>
          </div>
          {/* Decorative Illustration Element */}
          <div className="w-40 h-40 rounded-full bg-secondary/10 absolute -bottom-10 -right-10 pointer-events-none blur-2xl"></div>
        </div>

        {/* Banner 2: For Merchants */}
        <div className="bg-gradient-to-br from-surface-container-lowest to-surface-container-high/40 rounded-3xl p-8 shadow-xl flex flex-col justify-between relative overflow-hidden border border-outline-variant/30">
          <div className="relative z-10">
            <span className="inline-block bg-primary-fixed text-primary font-label-sm text-xs px-3 py-1 rounded-full mb-3 font-bold">
              DÀNH CHO ĐỐI TÁC
            </span>
            <h3 className="font-headline-lg text-headline-lg text-on-surface font-extrabold tracking-tight text-2xl sm:text-3xl leading-snug">
              Dành cho cửa hàng &amp; doanh nghiệp<br />
              <span className="text-primary">Tăng trưởng doanh thu 300%</span>
            </h3>
            <ul className="font-body-sm text-body-sm text-on-surface-variant mt-3 flex flex-col gap-2 text-xs sm:text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-tertiary text-[18px]">check_circle</span>
                <span>Tạo chương trình hoàn tiền linh hoạt theo ngân sách</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-tertiary text-[18px]">check_circle</span>
                <span>Tiếp cận mạng lưới hơn 1.000.000 khách hàng tiềm năng</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-tertiary text-[18px]">check_circle</span>
                <span>Bảng báo cáo đối soát tự động theo thời gian thực</span>
              </li>
            </ul>
          </div>
          <div className="mt-6 pt-4 relative z-10">
            <button
              onClick={onOpenPartner}
              className="bg-primary hover:bg-primary-container text-on-primary font-label-md text-xs sm:text-sm px-6 py-3 rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer font-bold"
              type="button"
            >
              <span>Đăng ký trở thành đối tác</span>
              <span className="material-symbols-outlined text-[18px]">store</span>
            </button>
          </div>
          <div className="w-40 h-40 rounded-full bg-primary/10 absolute -bottom-10 -right-10 pointer-events-none blur-2xl"></div>
        </div>
      </div>
    </section>
  );
};
