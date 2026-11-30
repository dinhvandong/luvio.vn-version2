import React, { useState } from 'react';
import { X, ExternalLink, CheckCircle, ShieldCheck, Clock, AlertCircle, ShoppingCart } from 'lucide-react';
import { Merchant } from '../types';
import { handleLogoError } from '../utils/imageUtils';
import { VietQRPaymentModal } from './VietQRPaymentModal';

interface TrackingModalProps {
  merchant: Merchant | null;
  onClose: () => void;
  onSimulatePurchase: (
    merchantId: string,
    gmv: number,
    clickId: string,
    paymentMethod?: string,
    paymentLabel?: string
  ) => Promise<void>;
}

export const TrackingModal: React.FC<TrackingModalProps> = ({
  merchant,
  onClose,
  onSimulatePurchase
}) => {
  const [clickId, setClickId] = useState(`clk_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`);
  const [testGmv, setTestGmv] = useState(1850000);
  const [paymentMethod, setPaymentMethod] = useState<'instant' | 'cod' | 'debit_card'>('instant');
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState<string | null>(null);

  if (!merchant) return null;

  const estimatedCashback = Math.round(testGmv * (merchant.maxCashbackRate / 100));

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + 'đ';
  };

  const handleSimulate = async () => {
    setIsSimulating(true);
    try {
      const label =
        paymentMethod === 'instant'
          ? 'Thanh toán luôn (VietQR 24/7)'
          : paymentMethod === 'cod'
          ? 'Thanh toán khi được giao (COD)'
          : 'Thẻ ghi nợ (Visa/NAPAS Debit)';
      await onSimulatePurchase(merchant._id, testGmv, clickId, paymentMethod, label);
      setSimulationResult(
        `Đã ghi nhận thành công đơn hàng hoàn ${formatVND(estimatedCashback)} vào ví bằng hình thức [${label}]!`
      );
    } catch (err) {
      console.error(err);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-150 overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white p-2 flex items-center justify-center shadow-xs shrink-0">
              <img
                src={merchant.logo}
                alt={merchant.name}
                referrerPolicy="no-referrer"
                className="max-h-full max-w-full object-contain"
                onError={(e) => handleLogoError(e, merchant.name)}
              />
            </div>
            <div>
              <div className="text-xs text-blue-100 font-semibold">Kích hoạt hoàn tiền đối tác</div>
              <h3 className="text-lg font-bold">{merchant.name}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto text-slate-700">
          {/* Cashback highlight card */}
          <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-500">Mức hoàn cao nhất</span>
              <div className="text-xl font-black text-orange-600">{merchant.displayCashback}</div>
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold text-slate-500">Thời gian xác nhận</span>
              <div className="text-xs font-bold text-slate-800 flex items-center gap-1 justify-end mt-0.5">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                Khoảng {merchant.avgConfirmationDays} ngày
              </div>
            </div>
          </div>

          {/* Tracking info */}
          <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200 text-xs space-y-1.5">
            <div className="flex items-center justify-between text-slate-500">
              <span>Mã Tracking ID:</span>
              <span className="font-mono font-bold text-slate-800">{clickId}</span>
            </div>
            <div className="flex items-center justify-between text-slate-500">
              <span>Định danh người dùng:</span>
              <span className="font-semibold text-emerald-600 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Đã liên kết tài khoản
              </span>
            </div>
          </div>

          {/* Terms & Conditions */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              Điều kiện & Quy tắc hoàn tiền
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-600">
              <li className="flex items-start gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                <span>Không sử dụng tab ẩn danh hoặc trình chặn quảng cáo (AdBlock) để đảm bảo ghi nhận đơn.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                <span>Đơn hàng hủy, đổi trả hoặc gian lận sẽ tự động bị từ chối/đảo bút toán theo quy định đối soát.</span>
              </li>
              {merchant.terms?.map((term, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                  <span>{term}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Interactive Simulation Sandbox: Test Purchase & Ledger recording */}
          <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                <ShoppingCart className="w-3.5 h-3.5 text-blue-600" />
                Mô phỏng kiểm thử giao dịch & ghi nhận vào Ví
              </span>
              <span className="text-[10px] bg-blue-600 text-white font-bold px-2 py-0.5 rounded-full">
                Test Webhook
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-[11px] font-semibold text-slate-600">
                  Phương thức thanh toán thử nghiệm:
                </label>
                <span className="text-[10px] text-blue-700 font-bold">3 loại thanh toán</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('instant')}
                  className={`p-1.5 rounded-lg border text-center transition-all cursor-pointer ${
                    paymentMethod === 'instant'
                      ? 'bg-blue-600 text-white font-bold border-blue-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="text-[11px]">⚡ Thanh toán luôn</div>
                  <div className="text-[9px] opacity-80">VietQR 24/7</div>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-1.5 rounded-lg border text-center transition-all cursor-pointer ${
                    paymentMethod === 'cod'
                      ? 'bg-emerald-600 text-white font-bold border-emerald-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="text-[11px]">🚚 Khi được giao</div>
                  <div className="text-[9px] opacity-80">COD Tiền mặt</div>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('debit_card')}
                  className={`p-1.5 rounded-lg border text-center transition-all cursor-pointer ${
                    paymentMethod === 'debit_card'
                      ? 'bg-purple-600 text-white font-bold border-purple-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="text-[11px]">💳 Thẻ ghi nợ</div>
                  <div className="text-[9px] opacity-80">Visa / NAPAS</div>
                </button>
              </div>

              <label className="block text-[11px] font-semibold text-slate-600 pt-1">
                Giá trị đơn hàng thử nghiệm (VNĐ):
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="100000"
                  value={testGmv}
                  onChange={(e) => setTestGmv(Math.max(100000, Number(e.target.value)))}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold tabular-nums text-slate-800"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (paymentMethod === 'instant') {
                      setIsQrModalOpen(true);
                    } else {
                      handleSimulate();
                    }
                  }}
                  disabled={isSimulating}
                  className={`px-4 py-2 text-white font-bold text-xs rounded-xl transition-all shadow-xs shrink-0 cursor-pointer disabled:opacity-50 flex items-center gap-1.5 ${
                    paymentMethod === 'instant'
                      ? 'bg-blue-600 hover:bg-blue-700'
                      : paymentMethod === 'cod'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-purple-600 hover:bg-purple-700'
                  }`}
                >
                  {isSimulating ? (
                    'Đang xử lý...'
                  ) : (
                    <>
                      <span>
                        {paymentMethod === 'instant' && '⚡ Quét VietQR & Thanh toán'}
                        {paymentMethod === 'cod' && '🚚 Bấm Đặt (Giao COD)'}
                        {paymentMethod === 'debit_card' && '💳 Bấm Đặt (Thẻ ghi nợ)'}
                      </span>
                    </>
                  )}
                </button>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Ước tính hoàn tiền nhận được:</span>
                <span className="font-extrabold text-orange-600 tabular-nums">
                  +{formatVND(estimatedCashback)}
                </span>
              </div>
            </div>

            {simulationResult && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{simulationResult}</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            Đóng
          </button>
          <a
            href={`https://${merchant.slug}.vn`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              // Automatically record click when going to partner
              handleSimulate();
            }}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-600/20 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span>Đến trang {merchant.name} mua sắm</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* VietQR Payment Modal for Instant Simulation */}
        <VietQRPaymentModal
          isOpen={isQrModalOpen}
          orderInfo={{
            orderId: clickId.replace(/[^A-Za-z0-9]/g, '').slice(-8).toUpperCase(),
            amount: testGmv,
            cashbackAmount: estimatedCashback,
            merchantName: merchant.name,
            productName: `Đơn mua hàng hoàn tiền qua ${merchant.name}`,
            quantity: 1,
            productImage: merchant.logo,
          }}
          onClose={() => setIsQrModalOpen(false)}
          onConfirmSuccess={async () => {
            setIsQrModalOpen(false);
            await handleSimulate();
          }}
          onSwitchPaymentMethod={(method) => {
            setIsQrModalOpen(false);
            setPaymentMethod(method);
          }}
        />
      </div>
    </div>
  );
};
