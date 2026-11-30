import React from 'react';

export const StatsBar: React.FC = () => {
  const metrics = [
    { value: '50.000+', label: 'Cửa hàng đối tác', icon: 'storefront', bg: 'bg-primary-fixed', color: 'text-primary' },
    { value: '1.000.000+', label: 'Người dùng tích cực', icon: 'group', bg: 'bg-secondary-fixed', color: 'text-secondary' },
    { value: '30%', label: 'Hoàn tiền cao nhất', icon: 'percent', bg: 'bg-tertiary-fixed', color: 'text-tertiary' },
    { value: '100+', label: 'Thương hiệu quốc tế', icon: 'grade', bg: 'bg-surface-container-high', color: 'text-primary' },
    { value: '24/7', label: 'Hỗ trợ khách hàng', icon: 'support_agent', bg: 'bg-surface-container-high', color: 'text-on-surface' },
  ];

  return (
    <section className="max-w-[1280px] mx-auto px-4 md:px-gutter w-full md:-mt-4 mb-6 md:mb-16 relative z-20">
      {/* Mobile: Compact Horizontal Swipe Strip */}
      <div className="flex md:hidden items-stretch gap-2.5 overflow-x-auto no-scrollbar snap-x pb-1">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="shrink-0 snap-start bg-white rounded-2xl px-3.5 py-2.5 border border-slate-100 shadow-2xs flex items-center gap-2.5"
          >
            <div className={`w-9 h-9 rounded-xl ${m.bg} ${m.color} flex items-center justify-center shrink-0`}>
              <span className="material-symbols-outlined text-[20px]">{m.icon}</span>
            </div>
            <div>
              <div className="text-sm font-extrabold text-slate-900 leading-none tabular-nums">
                {m.value}
              </div>
              <div className="text-[10px] text-slate-500 mt-1 whitespace-nowrap font-medium">
                {m.label}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop & Tablet: 5-Column Elevated Card */}
      <div className="hidden md:block bg-surface-container-lowest rounded-3xl p-6 sm:p-8 shadow-xl border border-outline-variant/20">
        <div className="grid grid-cols-5 gap-6">
          {metrics.map((m) => (
            <div key={m.label} className="flex items-center gap-3.5">
              <div className={`w-12 h-12 rounded-2xl ${m.bg} flex items-center justify-center ${m.color} shrink-0`}>
                <span className="material-symbols-outlined text-[26px]">{m.icon}</span>
              </div>
              <div>
                <div className="font-headline-md text-headline-md text-on-surface font-extrabold leading-none text-xl sm:text-2xl tabular-nums">
                  {m.value}
                </div>
                <div className="font-body-sm text-body-sm text-on-surface-variant mt-1 text-xs text-slate-500">
                  {m.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
