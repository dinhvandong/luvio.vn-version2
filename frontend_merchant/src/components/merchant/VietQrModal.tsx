import React, { useState } from 'react';
import { ReconciliationCycle } from '../../types/merchant';
import { X, QrCode, CheckCircle2, Copy, Check, ExternalLink, ShieldCheck } from 'lucide-react';

interface VietQrModalProps {
  cycle: ReconciliationCycle | null;
  onClose: () => void;
  onPaymentSuccess: (cycleId: string) => void;
}

export const VietQrModal: React.FC<VietQrModalProps> = ({
  cycle,
  onClose,
  onPaymentSuccess,
}) => {
  if (!cycle) return null;

  const [copiedAcc, setCopiedAcc] = useState(false);
  const [copiedContent, setCopiedContent] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const transferContent = `LUVIO HIGHLANDS ${cycle.id.replace(/-/g, '')}`;
  const formatVnd = (val: number) => new Intl.NumberFormat('vi-VN').format(val) + '₫';

  const copyText = (text: string, type: 'acc' | 'content') => {
    navigator.clipboard.writeText(text);
    if (type === 'acc') {
      setCopiedAcc(true);
      setTimeout(() => setCopiedAcc(false), 2000);
    } else {
      setCopiedContent(true);
      setTimeout(() => setCopiedContent(false), 2000);
    }
  };

  const handleConfirmPaid = () => {
    setIsProcessing(true);
    setTimeout(() => {
      onPaymentSuccess(cycle.id);
      setIsProcessing(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Thanh Toán Đối Soát Qua VietQR</h3>
            <span className="text-[11px] text-slate-500 font-mono">Quyết toán {cycle.cycleName}</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body with QR */}
        <div className="p-6 space-y-4 text-xs">
          <div className="flex flex-col items-center justify-center bg-slate-50 p-5 rounded-2xl border border-slate-200">
            {/* Visual VietQR Frame */}
            <div className="p-3 bg-white rounded-xl shadow-md border border-slate-200 flex flex-col items-center">
              <div className="text-[10px] font-bold text-blue-800 tracking-wider mb-1 flex items-center gap-1">
                <span>VietQR · NAPAS247</span>
              </div>
              <div className="w-48 h-48 bg-slate-900 p-2 rounded-lg flex items-center justify-center">
                <div className="w-full h-full bg-white p-1 rounded grid grid-cols-6 grid-rows-6 gap-0.5">
                  <div className="col-span-2 row-span-2 bg-slate-950"></div>
                  <div className="col-span-2 row-span-1 bg-slate-950"></div>
                  <div className="col-span-2 row-span-2 bg-slate-950"></div>
                  <div className="col-span-1 row-span-2 bg-slate-950"></div>
                  <div className="col-span-1 row-span-2 bg-slate-950"></div>
                  <div className="col-span-2 row-span-2 bg-slate-950"></div>
                  <div className="col-span-2 row-span-2 bg-slate-950"></div>
                  <div className="col-span-2 row-span-2 bg-slate-950"></div>
                </div>
              </div>
              <div className="mt-2 text-center">
                <span className="text-base font-mono font-black text-emerald-700 tabular-nums">
                  {formatVnd(cycle.totalPaymentWithVat)}
                </span>
                <span className="text-[10px] text-slate-400 block">(Đã gồm 8% thuế VAT)</span>
              </div>
            </div>
          </div>

          {/* Bank Transfer Details */}
          <div className="space-y-2 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Ngân hàng thụ hưởng:</span>
              <strong className="text-slate-900 font-semibold">Vietcombank (VCB)</strong>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500">Số tài khoản:</span>
              <div className="flex items-center gap-1.5 font-mono font-bold text-slate-900">
                <span>0011004899999</span>
                <button
                  onClick={() => copyText('0011004899999', 'acc')}
                  className="p-1 hover:bg-slate-200 rounded"
                >
                  {copiedAcc ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                </button>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500">Chủ tài khoản:</span>
              <strong className="text-slate-900 text-[11px]">CONG TY CP CONG NGHE LUVIO VN</strong>
            </div>

            <div className="flex justify-between items-center pt-1 border-t border-slate-200/60">
              <span className="text-slate-500">Nội dung chuyển khoản:</span>
              <div className="flex items-center gap-1.5 font-mono font-bold text-emerald-700">
                <span>{transferContent}</span>
                <button
                  onClick={() => copyText(transferContent, 'content')}
                  className="p-1 hover:bg-slate-200 rounded"
                >
                  {copiedContent ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                </button>
              </div>
            </div>
          </div>

          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 text-[11px] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Hệ thống tự động gạch nợ sau khi chuyển khoản thành công và gửi hóa đơn VAT về email.</span>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
          >
            Đóng
          </button>

          <button
            onClick={handleConfirmPaid}
            disabled={isProcessing}
            className="flex items-center gap-1.5 px-5 py-2 text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isProcessing ? 'Đang xác thực giao dịch...' : 'Tôi Đã Chuyển Khoản'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
