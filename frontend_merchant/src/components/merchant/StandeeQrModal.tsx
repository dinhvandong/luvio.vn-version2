import React, { useState } from 'react';
import { StoreBranch } from '../../types/merchant';
import { HighlandsLogo } from '../common/HighlandsLogo';
import { X, Printer, Download, QrCode, Check } from 'lucide-react';

interface StandeeQrModalProps {
  branch: StoreBranch | null;
  onClose: () => void;
}

export const StandeeQrModal: React.FC<StandeeQrModalProps> = ({
  branch,
  onClose,
}) => {
  if (!branch) return null;

  const [activeFormat, setActiveFormat] = useState<'A5' | 'STICKER' | 'POSTER'>('A5');
  const [downloaded, setDownloaded] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Bộ Ấn Phẩm Quầy Thu Ngân (POS Kit)</h3>
            <span className="text-[11px] text-slate-500 font-mono">Store ID: {branch.id} · {branch.name}</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Format Selector */}
        <div className="px-6 pt-4 flex items-center gap-2 text-xs font-semibold">
          <button
            onClick={() => setActiveFormat('A5')}
            className={`px-3 py-1.5 rounded-lg border transition-colors ${
              activeFormat === 'A5' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            Mica Để Bàn A5 (Dọc)
          </button>
          <button
            onClick={() => setActiveFormat('STICKER')}
            className={`px-3 py-1.5 rounded-lg border transition-colors ${
              activeFormat === 'STICKER' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            Sticker Quầy (10x10 cm)
          </button>
          <button
            onClick={() => setActiveFormat('POSTER')}
            className={`px-3 py-1.5 rounded-lg border transition-colors ${
              activeFormat === 'POSTER' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            Poster Treo Tường (A4)
          </button>
        </div>

        {/* Standee Acrylic Preview */}
        <div className="p-6 overflow-y-auto flex justify-center bg-slate-100">
          <div className="w-[300px] bg-gradient-to-b from-[#b91c1c] via-[#991b1b] to-[#7f1d1d] text-white rounded-2xl p-6 shadow-2xl border-4 border-white flex flex-col items-center text-center relative">
            <HighlandsLogo size={56} className="shadow-lg mb-2" />
            <div className="text-[11px] font-bold tracking-widest text-amber-300 uppercase">
              ƯU ĐÃI ĐỘC QUYỀN LUVIO
            </div>
            <div className="text-xl font-black text-white tracking-tight mt-1">
              HOÀN TIỀN TỚI 15%
            </div>
            <div className="text-[10px] text-red-100 mt-1">
              Mở camera quét mã để nhận hoàn tiền ngay về ví
            </div>

            {/* Standee QR Box */}
            <div className="mt-4 p-3.5 bg-white rounded-2xl shadow-inner flex flex-col items-center w-full">
              <div className="w-40 h-40 bg-slate-950 p-2.5 rounded-xl flex items-center justify-center">
                <div className="w-full h-full bg-white p-1 rounded grid grid-cols-7 grid-rows-7 gap-0.5">
                  <div className="col-span-2 row-span-2 bg-slate-900"></div>
                  <div className="col-span-3 row-span-1 bg-slate-900"></div>
                  <div className="col-span-2 row-span-2 bg-slate-900"></div>
                  <div className="col-span-1 row-span-2 bg-slate-900"></div>
                  <div className="col-span-2 row-span-2 bg-slate-900"></div>
                  <div className="col-span-2 row-span-2 bg-slate-900"></div>
                  <div className="col-span-2 row-span-2 bg-slate-900"></div>
                  <div className="col-span-2 row-span-2 bg-slate-900"></div>
                </div>
              </div>
              <div className="mt-2 text-xs font-mono font-extrabold text-slate-900 tracking-wider">
                {branch.id}
              </div>
            </div>

            <div className="mt-3 text-[10px] text-red-100 font-semibold max-w-[240px] truncate">
              {branch.name}
            </div>
            <div className="text-[9px] text-red-300/80 mt-0.5">
              Áp dụng thanh toán tiền mặt, thẻ POS hoặc chuyển khoản
            </div>
          </div>
        </div>

        {/* Footer controls */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-2 font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {downloaded ? <Check className="w-4 h-4 text-emerald-600" /> : <Download className="w-4 h-4" />}
            <span>{downloaded ? 'Đã Tải File In' : 'Tải File PDF In Ấn'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 font-extrabold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>In Ngay</span>
          </button>
        </div>
      </div>
    </div>
  );
};
