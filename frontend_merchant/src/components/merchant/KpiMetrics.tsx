import React from 'react';
import { 
  Banknote, 
  ShoppingBag, 
  Percent, 
  Receipt, 
  TrendingUp, 
  ShieldCheck, 
  ArrowUpRight 
} from 'lucide-react';

interface KpiMetricsProps {
  gmvTotal: number;
  ordersCount: number;
  completionRate: number;
  cashbackText: string;
  cpaCostTotal: number;
  growthPercent: number;
}

export const KpiMetrics: React.FC<KpiMetricsProps> = ({
  gmvTotal,
  ordersCount,
  completionRate,
  cashbackText,
  cpaCostTotal,
  growthPercent,
}) => {
  const formatVnd = (value: number) => {
    return new Intl.NumberFormat('vi-VN').format(value) + '₫';
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Card 1: Doanh Thu Qua Luvio (GMV) */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            DOANH THU QUA LUVIO (GMV)
          </span>
          <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Banknote className="w-4 h-4" />
          </div>
        </div>

        <div className="mt-1">
          <div className="text-2xl sm:text-[26px] font-extrabold text-slate-900 tracking-tight font-mono tabular-nums">
            {formatVnd(gmvTotal)}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold text-emerald-600">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+{growthPercent}% so với tháng trước</span>
          </div>
        </div>
      </div>

      {/* Card 2: Đơn Hàng Đã Bán */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            ĐƠN HÀNG ĐÃ BÁN
          </span>
          <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-4 h-4" />
          </div>
        </div>

        <div className="mt-1">
          <div className="text-2xl sm:text-[26px] font-extrabold text-slate-900 tracking-tight font-mono tabular-nums">
            {ordersCount} <span className="text-base font-normal text-slate-500">đơn</span>
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-blue-700">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Tỷ lệ hoàn tất đơn đạt {completionRate}%</span>
          </div>
        </div>
      </div>

      {/* Card 3: Tỷ Lệ Hoàn Tiền Hiện Hành */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            TỶ LỆ HOÀN TIỀN HIỆN HÀNH
          </span>
          <div className="w-7 h-7 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <Percent className="w-4 h-4" />
          </div>
        </div>

        <div className="mt-1">
          <div className="text-xl sm:text-[22px] font-extrabold text-orange-600 tracking-tight">
            {cashbackText}
          </div>
          <div className="mt-2 text-xs text-slate-500 leading-snug">
            Áp dụng qua quét mã QR tại quầy & giao hàng
          </div>
        </div>
      </div>

      {/* Card 4: Chi Phí Tiếp Thị Hiệu Suất (CPA) */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            CHI PHÍ TIẾP THỊ HIỆU SUẤT (CPA)
          </span>
          <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Receipt className="w-4 h-4" />
          </div>
        </div>

        <div className="mt-1">
          <div className="text-2xl sm:text-[26px] font-extrabold text-slate-900 tracking-tight font-mono tabular-nums">
            {formatVnd(cpaCostTotal)}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-purple-700">
            <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
            <span>Chi trả phí trên đơn thành công 100%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
