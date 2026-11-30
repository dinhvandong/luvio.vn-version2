import React, { useState } from 'react';
import { StoreBranch } from '../../types/merchant';
import { X, Store, MapPin, Phone, Clock, User, ShieldCheck } from 'lucide-react';

interface NewBranchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddBranch: (newBranch: StoreBranch) => void;
  currentBranchCount: number;
}

export const NewBranchModal: React.FC<NewBranchModalProps> = ({
  isOpen,
  onClose,
  onAddBranch,
  currentBranchCount,
}) => {
  if (!isOpen) return null;

  const nextId = `STR-HL-00${currentBranchCount + 1}`;
  const nextCode = `HL-BR-${currentBranchCount + 1}`;

  const [name, setName] = useState('Highlands Coffee - Vincom Mega Mall Ocean Park');
  const [address, setAddress] = useState('Gian hàng L1-08, TTTM Vincom Ocean Park, Gia Lâm, Hà Nội');
  const [district, setDistrict] = useState('Gia Lâm');
  const [city, setCity] = useState('Hà Nội');
  const [hotline, setHotline] = useState('024 3888 9999');
  const [managerName, setManagerName] = useState('Nguyễn Đức Huy');
  const [operatingHours, setOperatingHours] = useState('07:30 - 22:30 (Thứ 2 - CN)');
  const [geoRadiusKm, setGeoRadiusKm] = useState(3.0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newBranch: StoreBranch = {
      id: nextId,
      code: nextCode,
      name,
      address,
      district,
      city,
      hotline,
      managerName,
      lat: 20.998,
      lng: 105.945,
      geoRadiusKm,
      operatingHours,
      status: 'OPEN',
      totalOrdersToday: 0,
      todayGmv: 0,
    };

    onAddBranch(newBranch);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
              <Store className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Khởi Tạo Điểm Bán / Quầy POS Mới</h3>
              <span className="text-[11px] text-slate-500">Mã tự sinh: <strong className="font-mono text-emerald-700">{nextId}</strong> (SOP 2.3)</span>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Tên chi nhánh / Điểm bán</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Địa chỉ chi tiết</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Quận / Huyện</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Tỉnh / Thành phố</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Hotline điểm bán</label>
              <input
                type="text"
                value={hotline}
                onChange={(e) => setHotline(e.target.value)}
                className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Cửa hàng trưởng</label>
              <input
                type="text"
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
                className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Bán kính quét thông báo Geo-fence (km)</label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="1"
                max="10"
                step="0.5"
                value={geoRadiusKm}
                onChange={(e) => setGeoRadiusKm(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
              <span className="font-mono font-bold text-emerald-800">{geoRadiusKm} km</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Hệ thống sẽ cấp bộ POS Kit Standee A5 và Dynamic Deep-link QR ngay sau khi tạo.</span>
          </div>

          {/* Footer actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-extrabold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs"
            >
              Tạo Quầy Mới Ngay
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
