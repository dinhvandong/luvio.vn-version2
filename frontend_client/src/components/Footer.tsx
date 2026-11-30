import React, { useState } from 'react';
import { eventBus, MFE_EVENTS } from '../micro-frontends/shared/event-bus.ts';

interface FooterProps {
  isLoggedIn?: boolean;
  onOpenPartner: () => void;
  onOpenReferral: () => void;
}

export const Footer: React.FC<FooterProps> = ({ isLoggedIn = false, onOpenPartner, onOpenReferral }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 4000);
      setEmail('');
    }
  };

  return (
    <footer className="w-full bg-[#0042a8] text-white mt-auto overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-br from-[#0050cb] via-[#003fa4] to-[#002878] pointer-events-none"></div>

      {/* Compact Native App Mobile Footer (< 768px) */}
      <div className="md:hidden px-4 py-6 relative z-10 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-primary font-black text-lg shadow-xs">
              L
            </div>
            <div>
              <span className="text-base font-extrabold tracking-tight text-white block leading-none">
                Luvio
              </span>
              <span className="text-[10px] text-blue-200 font-medium">
                Hoàn tiền thật minh bạch
              </span>
            </div>
          </div>
          <a
            href="tel:19006868"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 active:bg-white/25 text-white text-xs font-bold"
          >
            <span className="material-symbols-outlined text-[16px]">support_agent</span>
            <span>1900 6868</span>
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-blue-100">
          <button
            type="button"
            onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'guide')}
            className="active:text-white cursor-pointer"
          >
            Hướng dẫn hoàn tiền
          </button>
          <span aria-hidden="true" className="text-white/30">·</span>
          <button
            type="button"
            onClick={onOpenPartner}
            className="active:text-white cursor-pointer"
          >
            Đối tác Merchant
          </button>
          <span aria-hidden="true" className="text-white/30">·</span>
          <button
            type="button"
            onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'financial-model')}
            className="active:text-white cursor-pointer"
          >
            Dòng tiền V1.0
          </button>
        </div>

        <div className="pt-3 border-t border-white/15 text-[11px] text-blue-200/90 flex items-center justify-between">
          <span>© 2026 Luvio Platform</span>
          <span>Bảo mật 256-bit SSL</span>
        </div>
      </div>

      {/* Full Desktop & Tablet Footer (>= 768px) */}
      <div className="hidden md:block max-w-[1280px] mx-auto px-gutter py-12 relative z-10">
        {/* Newsletter Box */}
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 sm:p-8 mb-12 border border-white/20 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center lg:text-left">
            <div className="w-14 h-14 rounded-2xl bg-white/20 text-white flex items-center justify-center shrink-0 shadow-inner">
              <span className="material-symbols-outlined text-[32px]">mark_email_unread</span>
            </div>
            <div>
              <h3 className="font-headline-md text-xl sm:text-2xl font-bold text-white">
                Đăng ký nhận ưu đãi độc quyền hàng tuần
              </h3>
              <p className="font-body-sm text-xs sm:text-sm text-blue-100 mt-1">
                Nhận thông báo mã giảm giá ẩn, sự kiện X2 hoàn tiền và flash sale giới hạn chỉ dành riêng cho bạn.
              </p>
            </div>
          </div>

          <div className="w-full lg:w-auto flex-1 max-w-md">
            <form onSubmit={handleSubscribe} className="flex items-center gap-2 bg-white/90 p-1.5 rounded-2xl shadow-lg border border-white/40">
              <input
                type="email"
                required
                placeholder="Nhập email nhận deal tốt nhất..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-transparent text-slate-900 placeholder:text-slate-400 px-4 py-2 text-xs flex-1 focus:outline-hidden"
              />
              <button
                type="submit"
                className="bg-primary hover:bg-primary-container text-white text-xs px-6 py-2.5 rounded-xl transition-all shadow-md shrink-0 font-bold cursor-pointer"
              >
                {subscribed ? 'Đã đăng ký!' : 'Đăng ký ngay'}
              </button>
            </form>
          </div>
        </div>

        {/* 5 Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          {/* Col 1 */}
          <div className="lg:col-span-1 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-primary font-black text-xl shadow-xs">
                L
              </div>
              <span className="font-headline-sm text-xl text-white font-extrabold tracking-tight">
                Luvio
              </span>
            </div>
            <p className="font-body-sm text-xs text-blue-100 leading-relaxed">
              Nền tảng mua sắm hoàn tiền thông minh hàng đầu Việt Nam. Tích lũy tiền hoàn thật minh bạch từ hơn 50.000 thương hiệu đối tác trong nước và quốc tế.
            </p>
            <div className="flex flex-col gap-2 pt-2 text-blue-100 text-xs">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-white">support_agent</span>
                <span>Hotline 24/7: <strong>1900 6868</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-white">mail</span>
                <span>Hỗ trợ: support@luvio.vn</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-white">verified_user</span>
                <span>Bảo mật 256-bit SSL Certified</span>
              </div>
            </div>
          </div>

          {/* Col 2 */}
          <div className="flex flex-col gap-3">
            <h4 className="font-label-lg text-sm text-white font-bold tracking-wide uppercase border-b border-white/20 pb-2">
              Khám phá Luvio
            </h4>
            <ul className="flex flex-col gap-2.5 text-xs text-blue-100">
              <li><button onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'guide')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"><span className="material-symbols-outlined text-[14px]">chevron_right</span>Về Luvio Việt Nam</button></li>
              <li><button onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'guide')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"><span className="material-symbols-outlined text-[14px]">chevron_right</span>Cách thức hoạt động</button></li>
              <li><button onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'guide')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"><span className="material-symbols-outlined text-[14px]">chevron_right</span>Quy chế tích lũy &amp; hoàn tiền</button></li>
              <li><button onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'guide')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"><span className="material-symbols-outlined text-[14px]">chevron_right</span>Báo chí &amp; Truyền thông</button></li>
              <li><button onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'guide')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"><span className="material-symbols-outlined text-[14px]">chevron_right</span>Cơ hội nghề nghiệp</button></li>
              {isLoggedIn ? (
                <li>
                  <button
                    onClick={onOpenReferral}
                    className="hover:text-white transition-colors flex items-center gap-1.5 text-left cursor-pointer text-amber-300 font-bold"
                  >
                    <span className="material-symbols-outlined text-[14px]">share</span>
                    <span>Mời bạn bè (+50k)</span>
                  </button>
                </li>
              ) : (
                <li>
                  <button
                    onClick={() => {
                      eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'login');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-white transition-colors flex items-center gap-1.5 text-left cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                    <span>Chương trình Đại sứ Luvio</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Col 3 */}
          <div className="flex flex-col gap-3">
            <h4 className="font-label-lg text-sm text-white font-bold tracking-wide uppercase border-b border-white/20 pb-2">
              Hạng mục hoàn tiền
            </h4>
            <ul className="flex flex-col gap-2.5 text-xs text-blue-100">
              <li><button onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'offers')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"><span className="material-symbols-outlined text-[14px]">chevron_right</span>Thương mại điện tử &amp; Mua sắm</button></li>
              <li><button onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'offers')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"><span className="material-symbols-outlined text-[14px]">chevron_right</span>Ẩm thực &amp; Nhà hàng quán ăn</button></li>
              <li><button onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'offers')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"><span className="material-symbols-outlined text-[14px]">chevron_right</span>Vé máy bay &amp; Khách sạn du lịch</button></li>
              <li><button onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'offers')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"><span className="material-symbols-outlined text-[14px]">chevron_right</span>Điện máy &amp; Công nghệ Gadgets</button></li>
              <li><button onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'offers')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"><span className="material-symbols-outlined text-[14px]">chevron_right</span>Mua sắm quét mã tại quầy (O2O)</button></li>
              <li><button onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'offers')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"><span className="material-symbols-outlined text-[14px]">chevron_right</span>Mở thẻ tín dụng &amp; Tài chính</button></li>
            </ul>
          </div>

          {/* Col 4 */}
          <div className="flex flex-col gap-3">
            <h4 className="font-label-lg text-sm text-white font-bold tracking-wide uppercase border-b border-white/20 pb-2">
              Hỗ trợ &amp; Pháp lý
            </h4>
            <ul className="flex flex-col gap-2.5 text-xs text-blue-100">
              <li><button onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'guide')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"><span className="material-symbols-outlined text-[14px]">chevron_right</span>Trung tâm trợ giúp (Help Center)</button></li>
              <li><button onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'guide')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"><span className="material-symbols-outlined text-[14px]">chevron_right</span>Hướng dẫn rút tiền về ngân hàng</button></li>
              <li><button onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'guide')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"><span className="material-symbols-outlined text-[14px]">chevron_right</span>Chính sách bảo mật dữ liệu</button></li>
              <li><button onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'guide')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"><span className="material-symbols-outlined text-[14px]">chevron_right</span>Điều khoản sử dụng dịch vụ</button></li>
              <li><button onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'guide')} className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"><span className="material-symbols-outlined text-[14px]">chevron_right</span>Báo cáo sự cố khiếu nại đơn</button></li>
              <li><button onClick={onOpenPartner} className="hover:text-white transition-colors flex items-center gap-1.5 text-left cursor-pointer"><span className="material-symbols-outlined text-[14px]">chevron_right</span>Đăng ký đối tác Merchant</button></li>
            </ul>
          </div>

          {/* Col 5 */}
          <div className="flex flex-col gap-4">
            <h4 className="font-label-lg text-sm text-white font-bold tracking-wide uppercase border-b border-white/20 pb-2">
              Tải ứng dụng &amp; Kết nối
            </h4>
            <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/20 flex items-center gap-3">
              <div className="w-16 h-16 bg-white p-1 rounded-xl shrink-0 shadow-xs flex items-center justify-center">
                <svg className="w-full h-full text-primary" fill="currentColor" viewBox="0 0 100 100">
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
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] text-blue-100 font-semibold leading-tight">
                  Quét mã QR để tải Luvio App cho iOS &amp; Android
                </span>
                <span className="text-[10px] text-white font-bold bg-white/20 px-2 py-0.5 rounded-full inline-block self-start">
                  Miễn phí 100%
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => alert('Đang mở Apple App Store...')}
                className="bg-white text-primary px-3 py-1.5 rounded-xl text-left flex items-center gap-2 hover:bg-blue-100 transition-colors shadow-xs cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px] text-primary">file_download</span>
                <div className="text-[10px] leading-tight">
                  <span className="text-slate-500 block">Tải về trên</span>
                  <span className="font-bold text-xs text-primary">App Store</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => alert('Đang mở Google Play...')}
                className="bg-white text-primary px-3 py-1.5 rounded-xl text-left flex items-center gap-2 hover:bg-blue-100 transition-colors shadow-xs cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px] text-primary">shop</span>
                <div className="text-[10px] leading-tight">
                  <span className="text-slate-500 block">Tải ngay trên</span>
                  <span className="font-bold text-xs text-primary">Google Play</span>
                </div>
              </button>
            </div>

            <div>
              <span className="text-xs text-blue-100 block mb-2 font-semibold">Theo dõi mạng xã hội</span>
              <div className="flex items-center gap-2">
                <a href="#fb" onClick={(e) => e.preventDefault()} className="w-8 h-8 rounded-full bg-white/20 hover:bg-white hover:text-primary text-white flex items-center justify-center transition-colors" title="Facebook">
                  <span className="material-symbols-outlined text-[18px]">public</span>
                </a>
                <a href="#forum" onClick={(e) => e.preventDefault()} className="w-8 h-8 rounded-full bg-white/20 hover:bg-white hover:text-primary text-white flex items-center justify-center transition-colors" title="Community Forum">
                  <span className="material-symbols-outlined text-[18px]">forum</span>
                </a>
                <a href="#email" onClick={(e) => e.preventDefault()} className="w-8 h-8 rounded-full bg-white/20 hover:bg-white hover:text-primary text-white flex items-center justify-center transition-colors" title="Contact">
                  <span className="material-symbols-outlined text-[18px]">alternate_email</span>
                </a>
                <a href="#video" onClick={(e) => e.preventDefault()} className="w-8 h-8 rounded-full bg-white/20 hover:bg-white hover:text-primary text-white flex items-center justify-center transition-colors" title="Video Channel">
                  <span className="material-symbols-outlined text-[18px]">smart_display</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal */}
        <div className="pt-8 border-t border-white/20 flex flex-col md:flex-row items-center justify-between gap-4 text-blue-100 text-xs">
          <div className="flex flex-col sm:flex-row items-center gap-2 text-center sm:text-left">
            <span>© 2026 Luvio Cashback Platform. Đã đăng ký bản quyền.</span>
            <span className="hidden sm:inline">•</span>
            <span className="text-white font-medium">Giấy phép số 010889988/GP-BCT do Bộ Công Thương cấp.</span>
          </div>
          <div className="flex items-center flex-wrap gap-4 justify-center">
            <a className="hover:text-white transition-colors" href="#terms" onClick={(e) => e.preventDefault()}>Quy chế hoạt động</a>
            <a className="hover:text-white transition-colors" href="#cashback-policy" onClick={(e) => e.preventDefault()}>Chính sách hoàn tiền</a>
            <a className="hover:text-white transition-colors" href="#privacy" onClick={(e) => e.preventDefault()}>Bảo mật thông tin</a>
            <a className="hover:text-white transition-colors" href="#disputes" onClick={(e) => e.preventDefault()}>Giải quyết tranh chấp</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
