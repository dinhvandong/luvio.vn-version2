import React, { useState } from 'react';
import { X, Store, BarChart3, PlusCircle, CheckCircle, Send, Users } from 'lucide-react';
import { Merchant, Transaction } from '../types';

interface PartnerModalProps {
  onClose: () => void;
  merchants: Merchant[];
  onSimulateWebhook: (merchantId: string, gmv: number, orderId: string) => Promise<void>;
  transactions: Transaction[];
}

export const PartnerModal: React.FC<PartnerModalProps> = ({
  onClose,
  merchants,
  onSimulateWebhook,
  transactions
}) => {
  const [selectedMerchantId, setSelectedMerchantId] = useState(merchants[0]?._id || 'm_shopee');
  const [testOrderId, setTestOrderId] = useState(`ORD-API-${Math.floor(10000 + Math.random() * 90000)}`);
  const [testGmv, setTestGmv] = useState(2500000);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const selectedMerchant = merchants.find((m) => m._id === selectedMerchantId) || merchants[0];

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + 'đ';
  };

  const handlePostback = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setMessage(null);
    try {
      await onSimulateWebhook(selectedMerchantId, testGmv, testOrderId);
      setMessage(`Webhook giao dịch #${testOrderId} đã được gửi thành công và đồng bộ vào cơ sở dữ liệu MongoDB!`);
      setTestOrderId(`ORD-API-${Math.floor(10000 + Math.random() * 90000)}`);
    } catch (err: any) {
      setMessage(`Lỗi gửi webhook: ${err?.message || 'Không thành công'}`);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-150 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Store className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Cổng Dành Cho Đối Tác & Cửa Hàng</h3>
              <p className="text-xs text-emerald-100">
                Luvio Merchant Portal – Quản lý chiến dịch, tích hợp Webhook & Báo cáo đối soát
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-700">
          {/* Partner Switcher */}
          <div className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                Doanh nghiệp / Thương hiệu đối tác
              </span>
              <select
                value={selectedMerchantId}
                onChange={(e) => setSelectedMerchantId(e.target.value)}
                className="mt-1 font-bold text-slate-900 bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-sm"
              >
                {merchants.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name} ({m.category} - {m.displayCashback})
                  </option>
                ))}
              </select>
            </div>

            <div className="text-right text-xs">
              <span className="text-slate-500">Mức chiết khấu cho Luvio:</span>
              <div className="text-base font-black text-emerald-600">
                {Math.round((selectedMerchant?.partnerCommissionRate || 0.08) * 100)}% GMV
              </div>
            </div>
          </div>

          {/* Webhook & Postback Sandbox */}
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-emerald-950 flex items-center gap-1.5">
                  <Send className="w-4 h-4 text-emerald-700" />
                  Mô phỏng Webhook gửi đơn hàng đối tác (Postback API)
                </h4>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Gửi dữ liệu đơn hàng tự động từ POS/Affiliate Network về backend Node.js
                </p>
              </div>
              <span className="text-[10px] bg-emerald-600 text-white font-bold px-2.5 py-0.5 rounded-full">
                POST /api/v1/partners/webhooks
              </span>
            </div>

            {message && (
              <div className="p-3 rounded-xl bg-white border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{message}</span>
              </div>
            )}

            <form onSubmit={handlePostback} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mã đơn hàng đối tác (Order ID):</label>
                  <input
                    type="text"
                    required
                    value={testOrderId}
                    onChange={(e) => setTestOrderId(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Giá trị đơn hàng GMV (VNĐ):</label>
                  <input
                    type="number"
                    step="50000"
                    required
                    value={testGmv}
                    onChange={(e) => setTestGmv(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold tabular-nums text-slate-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="text-[11px] text-slate-500">
                  Cashback dự kiến: <strong className="text-orange-600">{formatVND(testGmv * ((selectedMerchant?.maxCashbackRate || 10) / 100))}</strong>
                </div>
                <button
                  type="submit"
                  disabled={sending}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all shadow-xs cursor-pointer"
                >
                  {sending ? 'Đang gửi...' : 'Gửi Webhook đơn hàng'}
                </button>
              </div>
            </form>
          </div>

          {/* Partner Integration Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div className="text-slate-500 font-semibold">Tích hợp POS / QR tại quầy</div>
              <div className="font-bold text-slate-900 mt-1">Sẵn sàng API & Webhook</div>
            </div>
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div className="text-slate-500 font-semibold">Cơ chế chống ghi trùng (Idempotent)</div>
              <div className="font-bold text-emerald-600 mt-1">Unique Constraint theo Order ID</div>
            </div>
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div className="text-slate-500 font-semibold">Kỳ đối soát hoàn tiền</div>
              <div className="font-bold text-slate-900 mt-1">Định kỳ ngày 15 & 30 hàng tháng</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
