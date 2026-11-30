import React from 'react';
import { handleImageError } from '../utils/imageUtils';

interface TestimonialsProps {
  onViewAll?: () => void;
}

export const Testimonials: React.FC<TestimonialsProps> = ({ onViewAll }) => {
  return (
    <section className="max-w-[1280px] mx-auto px-gutter w-full mb-20">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface font-extrabold tracking-tight text-2xl sm:text-3xl">
            Người dùng nói về Luvio
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1 text-sm text-slate-500">
            Hơn một triệu khách hàng và nhà bán hàng đang đồng hành hàng ngày
          </p>
        </div>
        <button
          onClick={onViewAll}
          className="inline-flex items-center gap-1 font-label-md text-label-md text-primary hover:text-primary-container font-bold group cursor-pointer text-sm"
        >
          <span>Xem tất cả đánh giá</span>
          <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
            arrow_forward
          </span>
        </button>
      </div>

      {/* Testimonial 3-Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Review 1 */}
        <div className="bg-surface-container-lowest p-6 rounded-3xl shadow-xs hover:shadow-lg transition-all flex flex-col justify-between border border-outline-variant/30">
          <div>
            {/* Star Ratings */}
            <div className="flex items-center gap-1 text-secondary mb-4">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className="material-symbols-outlined text-[20px] text-amber-500"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  star
                </span>
              ))}
            </div>
            <p className="font-body-md text-body-md text-on-surface mb-6 italic text-sm text-slate-700 leading-relaxed">
              “Mình thường mua sắm online qua Luvio, nhận hoàn tiền khá tốt và minh bạch. Giao diện cực kỳ mượt mà, tiền về ví đều đặn mỗi tháng!”
            </p>
          </div>
          <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
            <div className="w-11 h-11 rounded-full overflow-hidden shrink-0 bg-surface-container-high border border-slate-200">
              <img
                className="w-full h-full object-cover"
                alt="Nguyễn Thu Hà"
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80"
                onError={handleImageError}
              />
            </div>
            <div>
              <h4 className="font-label-md text-sm text-on-surface font-bold leading-tight">
                Nguyễn Thu Hà
              </h4>
              <span className="font-body-sm text-xs text-on-surface-variant text-slate-500">
                Khách hàng Shopee VIP
              </span>
            </div>
          </div>
        </div>

        {/* Review 2 */}
        <div className="bg-surface-container-lowest p-6 rounded-3xl shadow-xs hover:shadow-lg transition-all flex flex-col justify-between border border-outline-variant/30">
          <div>
            <div className="flex items-center gap-1 text-secondary mb-4">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className="material-symbols-outlined text-[20px] text-amber-500"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  star
                </span>
              ))}
            </div>
            <p className="font-body-md text-body-md text-on-surface mb-6 italic text-sm text-slate-700 leading-relaxed">
              “Giới thiệu bạn bè sử dụng Luvio mang lại nguồn thu nhập thụ động rất ổn định. Mình đã mời hơn 50 người và nhận hoa hồng hàng tháng đều như đồng hồ.”
            </p>
          </div>
          <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
            <div className="w-11 h-11 rounded-full overflow-hidden shrink-0 bg-surface-container-high border border-slate-200">
              <img
                className="w-full h-full object-cover"
                alt="Trần Minh Đức"
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80"
                onError={handleImageError}
              />
            </div>
            <div>
              <h4 className="font-label-md text-sm text-on-surface font-bold leading-tight">
                Trần Minh Đức
              </h4>
              <span className="font-body-sm text-xs text-on-surface-variant text-slate-500">
                Đối tác Tiếp thị Liên kết
              </span>
            </div>
          </div>
        </div>

        {/* Review 3 */}
        <div className="bg-surface-container-lowest p-6 rounded-3xl shadow-xs hover:shadow-lg transition-all flex flex-col justify-between border border-outline-variant/30">
          <div>
            <div className="flex items-center gap-1 text-secondary mb-4">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className="material-symbols-outlined text-[20px] text-amber-500"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  star
                </span>
              ))}
            </div>
            <p className="font-body-md text-body-md text-on-surface mb-6 italic text-sm text-slate-700 leading-relaxed">
              “Từ khi hợp tác với Luvio, lượng khách ghé quán cà phê của mình tăng 40%. Cơ chế tích điểm hoàn tiền giúp giữ chân khách hàng quen cực kỳ hiệu quả.”
            </p>
          </div>
          <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
            <div className="w-11 h-11 rounded-full overflow-hidden shrink-0 bg-surface-container-high border border-slate-200">
              <img
                className="w-full h-full object-cover"
                alt="Lê Hoàng Nam"
                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80"
                onError={handleImageError}
              />
            </div>
            <div>
              <h4 className="font-label-md text-sm text-on-surface font-bold leading-tight">
                Lê Hoàng Nam
              </h4>
              <span className="font-body-sm text-xs text-on-surface-variant text-slate-500">
                Chủ chuỗi The Daily Coffee
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
