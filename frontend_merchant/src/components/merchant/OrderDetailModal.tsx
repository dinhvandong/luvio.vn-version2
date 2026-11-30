import React from 'react';
import { Order, OrderStatus } from '../../types/merchant';
import { 
  X, 
  Printer, 
  ShieldCheck, 
  AlertTriangle, 
  RotateCcw, 
  MapPin, 
  Clock, 
  User, 
  Receipt,
  CheckCircle2
} from 'lucide-react';

interface OrderDetailModalProps {
  order: Order | null;
  onClose: () => void;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  order,
  onClose,
  onUpdateStatus,
}) => {
  if (!order) return null;

  const formatVnd = (val: number) => new Intl.NumberFormat('vi-VN').format(val) + '₫';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-slate-900 text-sm">{order.id}</span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                order.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-800' :
                order.status === 'PENDING' ? 'bg-amber-100 text-amber-800' :
                'bg-purple-100 text-purple-800'
              }`}>
                {order.status}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Click ID: <span className="font-mono">{order.clickId}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Branch & Customer info */}
          <div className="grid grid-cols-2 gap-4 p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Điểm bán / Thu ngân</span>
              <span className="font-bold text-slate-900 block mt-0.5">{order.branchName}</span>
              <span className="text-slate-500 font-mono text-[11px]">Mã quầy: {order.storeId} · {order.cashierId}</span>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Khách hàng áp dụng</span>
              <span className="font-bold text-slate-900 block mt-0.5">{order.customerName}</span>
              <span className="text-slate-500 font-mono text-[11px]">{order.customerPhone || 'Ẩn số điện thoại'}</span>
            </div>
          </div>

          {/* Items breakdown */}
          <div>
            <span className="text-[11px] font-bold text-slate-900 uppercase tracking-wider block mb-2">
              Chi Tiết Mặt Hàng Trong Hóa Đơn ({order.items.length} món)
            </span>
            <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
              {order.items.map((item, idx) => (
                <div key={idx} className="p-3 flex items-center justify-between bg-white">
                  <div>
                    <div className="font-bold text-slate-900">{item.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {formatVnd(item.price)} × {item.quantity}
                    </div>
                  </div>
                  <div className="font-mono font-bold text-slate-900">
                    {formatVnd(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Financial Calculation */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-600">Tổng tiền hóa đơn (GMV):</span>
              <span className="font-mono font-bold text-slate-900 text-sm">{formatVnd(order.gmv)}</span>
            </div>
            <div className="flex justify-between text-emerald-700">
              <span>Hoàn tiền cho khách ví Luvio ({order.cashbackRate}%):</span>
              <span className="font-mono font-bold">+{formatVnd(order.cashbackAmount)}</span>
            </div>
            <div className="flex justify-between text-purple-700">
              <span>Phí tiếp thị đối tác Luvio CPA ({order.cpaRate}%):</span>
              <span className="font-mono font-bold">{formatVnd(order.cpaFee)}</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-900">
              <span>Thực thu ròng của Highlands:</span>
              <span className="font-mono text-emerald-700">{formatVnd(order.gmv - order.cpaFee)}</span>
            </div>
          </div>

          {/* AI Fraud Shield Status (SOP Section 8.2) */}
          <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
            <div className="space-y-0.5">
              <span className="font-bold text-emerald-950 block">AI Fraud Shield: Đạt chuẩn an toàn</span>
              <p className="text-emerald-800 text-[11px] leading-relaxed">
                Định vị GPS trùng khớp chi nhánh bán kính 3.0 km. Điểm uy tín thiết bị khách: {order.fraudCheck.deviceFingerprintScore}/100.
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>In Phiếu Thu</span>
          </button>

          <div className="flex items-center gap-2">
            {order.status === 'CONFIRMED' && (
              <button
                onClick={() => {
                  onUpdateStatus(order.id, 'REVERSED');
                  onClose();
                }}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors cursor-pointer"
                title="Đổi trả tại quầy & Đảo hoàn tiền (SOP 6.4)"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Bút toán Đổi Trả / Hủy</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
