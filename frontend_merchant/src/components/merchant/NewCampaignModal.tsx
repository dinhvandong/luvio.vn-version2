import React, { useState, useEffect } from 'react';
import { Campaign, StoreBranch } from '../../types/merchant';
import {
  X,
  CheckCircle2,
  Calendar,
  Clock,
  Store,
  Check,
  Zap,
  Tag,
} from 'lucide-react';

interface NewCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCampaign: (newCampaign: Campaign) => void;
  branches: StoreBranch[];
}

type BranchScopeMode = 'ALL' | 'SINGLE' | 'MULTIPLE';

export const NewCampaignModal: React.FC<NewCampaignModalProps> = ({
  isOpen,
  onClose,
  onAddCampaign,
  branches,
}) => {
  const todayStr = new Date().toISOString().slice(0, 10);
  const addDays = (baseDate: string, days: number) => {
    const d = new Date(baseDate);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };

  const [title, setTitle] = useState('Ưu Đãi Quầy POS - Hoàn Tiền Thả Ga');
  const [badge, setBadge] = useState('HOT DEAL');
  const [cashbackRate, setCashbackRate] = useState(15);
  const [commissionRate, setCommissionRate] = useState(18);
  const [minOrderValue, setMinOrderValue] = useState(60000);
  const [maxCashbackPerOrder, setMaxCashbackPerOrder] = useState(50000);
  const [totalBudgetCap, setTotalBudgetCap] = useState(20000000);
  const [frequencyCapPerUser, setFrequencyCapPerUser] = useState('Tối đa 1 lần / ngày');

  // Time range: from startDate -> endDate
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(addDays(todayStr, 14));

  // Optional Daily Happy Hour window
  const [isHappyHour, setIsHappyHour] = useState(false);
  const [happyStartTime, setHappyStartTime] = useState('14:00');
  const [happyEndTime, setHappyEndTime] = useState('17:00');
  const [happyHourRate, setHappyHourRate] = useState(18);
  const [happyDays, setHappyDays] = useState<number[]>([2, 3, 4, 5, 6]);

  // Branch scope: ALL | SINGLE | MULTIPLE
  const [branchMode, setBranchMode] = useState<BranchScopeMode>('ALL');
  const [selectedBranchIds, setSelectedBranchIds] = useState<string[]>(
    branches[0]?.id ? [branches[0].id] : []
  );
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFormError(null);
      if (selectedBranchIds.length === 0 && branches[0]?.id) {
        setSelectedBranchIds([branches[0].id]);
      }
    }
  }, [isOpen, branches]);

  if (!isOpen) return null;

  const formatVnd = (val: number) => new Intl.NumberFormat('vi-VN').format(val) + '₫';

  const handleChangeBranchMode = (mode: BranchScopeMode) => {
    setBranchMode(mode);
    setFormError(null);
    if (mode === 'SINGLE') {
      setSelectedBranchIds((prev) =>
        prev.length > 0 ? [prev[0]] : branches[0]?.id ? [branches[0].id] : []
      );
    } else if (mode === 'MULTIPLE') {
      setSelectedBranchIds((prev) =>
        prev.length > 0 ? prev : branches.slice(0, 2).map((b) => b.id)
      );
    }
  };

  const handleToggleBranch = (branchId: string) => {
    setFormError(null);
    if (branchMode === 'SINGLE') {
      setSelectedBranchIds([branchId]);
    } else {
      setSelectedBranchIds((prev) =>
        prev.includes(branchId) ? prev.filter((id) => id !== branchId) : [...prev, branchId]
      );
    }
  };

  const toggleDayOfWeek = (day: number) => {
    setHappyDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => a - b)
    );
  };

  const dayOptions = [
    { value: 2, label: 'T2' },
    { value: 3, label: 'T3' },
    { value: 4, label: 'T4' },
    { value: 5, label: 'T5' },
    { value: 6, label: 'T6' },
    { value: 7, label: 'T7' },
    { value: 8, label: 'CN' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      setFormError('Vui lòng nhập tên chiến dịch.');
      return;
    }
    if (!startDate || !endDate || endDate < startDate) {
      setFormError('Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.');
      return;
    }
    if (branchMode !== 'ALL' && selectedBranchIds.length === 0) {
      setFormError('Vui lòng chọn ít nhất 1 chi nhánh áp dụng.');
      return;
    }
    if (commissionRate < cashbackRate) {
      setFormError('Chiết khấu CPA tổng không được nhỏ hơn tỷ lệ hoàn tiền cho khách.');
      return;
    }

    const newCamp: Campaign = {
      id: `CMP-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 899)}`,
      title: title.trim(),
      badge: badge.trim().toUpperCase() || 'DEAL',
      type: isHappyHour ? 'HAPPY_HOUR' : 'BASE_CASHBACK',
      cashbackRate,
      commissionRate,
      startDate,
      endDate,
      minOrderValue,
      maxCashbackPerOrder,
      totalBudgetCap,
      currentSpent: 0,
      frequencyCapPerUser,
      targetBranches: branchMode === 'ALL' ? ['ALL'] : selectedBranchIds,
      status: 'ACTIVE',
      happyHourConfig: isHappyHour
        ? {
            startTime: happyStartTime,
            endTime: happyEndTime,
            daysOfWeek: happyDays.length > 0 ? happyDays : [2, 3, 4, 5, 6, 7, 8],
            boostedRate: happyHourRate,
          }
        : undefined,
    };

    onAddCampaign(newCamp);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-md max-w-4xl w-full max-h-[92vh] border border-slate-300 shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Top Header */}
        <div className="px-5 py-3.5 border-b border-slate-300 flex items-center justify-between bg-[#111318] text-white shrink-0">
          <div className="flex items-center gap-2.5">
            <Tag className="w-4 h-4 text-emerald-400" />
            <div>
              <h3 className="font-extrabold text-sm sm:text-base tracking-tight">
                Tạo Chiến Dịch Mới
              </h3>
              <p className="text-[11px] text-slate-400">
                Thiết lập đầy đủ thông tin, thời gian và chi nhánh áp dụng trên một bảng duy nhất.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-sm text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Full Single-Menu Form Body */}
        <div className="p-5 overflow-y-auto space-y-5 text-xs flex-1 bg-[#f8fafc]">
          {formError && (
            <div className="p-3 rounded-sm bg-rose-50 border border-rose-300 text-rose-800 font-semibold">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* LEFT COLUMN: Thông tin, Tỷ lệ & Hạn mức */}
            <div className="space-y-4">
              {/* Khối 1: Thông tin chung */}
              <div className="bg-white border border-slate-300 rounded-md p-4 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200 pb-2">
                  1. Thông tin chiến dịch
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">
                      Tên chiến dịch
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="VD: Cuối tuần hoàn tiền 15%"
                      className="w-full py-2 px-3 rounded-sm border border-slate-300 bg-white focus:outline-none focus:border-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Nhãn hiển thị (Tag)
                    </label>
                    <input
                      type="text"
                      value={badge}
                      onChange={(e) => setBadge(e.target.value)}
                      placeholder="HOT DEAL"
                      className="w-full py-2 px-3 rounded-sm border border-slate-300 bg-white font-mono uppercase focus:outline-none focus:border-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Khối 2: Tỷ lệ hoàn tiền & Ngân sách */}
              <div className="bg-white border border-slate-300 rounded-md p-4 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200 pb-2">
                  2. Tỷ lệ ưu đãi & Hạn mức ngân sách
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Hoàn tiền khách (%)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={cashbackRate}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setCashbackRate(val);
                        if (commissionRate < val) setCommissionRate(val + 3);
                      }}
                      className="w-full py-2 px-3 rounded-sm border border-slate-300 bg-white font-mono font-bold text-slate-950 focus:outline-none focus:border-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Phí CPA tổng (%)
                    </label>
                    <input
                      type="number"
                      min={cashbackRate}
                      max={60}
                      value={commissionRate}
                      onChange={(e) => setCommissionRate(Number(e.target.value))}
                      className="w-full py-2 px-3 rounded-sm border border-slate-300 bg-white font-mono font-bold text-slate-950 focus:outline-none focus:border-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Đơn tối thiểu (₫)
                    </label>
                    <input
                      type="number"
                      step={5000}
                      min={0}
                      value={minOrderValue}
                      onChange={(e) => setMinOrderValue(Number(e.target.value))}
                      className="w-full py-2 px-3 rounded-sm border border-slate-300 bg-white font-mono focus:outline-none focus:border-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Trần hoàn/đơn (₫)
                    </label>
                    <input
                      type="number"
                      step={5000}
                      min={5000}
                      value={maxCashbackPerOrder}
                      onChange={(e) => setMaxCashbackPerOrder(Number(e.target.value))}
                      className="w-full py-2 px-3 rounded-sm border border-slate-300 bg-white font-mono focus:outline-none focus:border-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Tổng ngân sách (₫)
                    </label>
                    <input
                      type="number"
                      step={1000000}
                      min={1000000}
                      value={totalBudgetCap}
                      onChange={(e) => setTotalBudgetCap(Number(e.target.value))}
                      className="w-full py-2 px-3 rounded-sm border border-slate-300 bg-white font-mono focus:outline-none focus:border-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Giới hạn tần suất / khách hàng
                  </label>
                  <select
                    value={frequencyCapPerUser}
                    onChange={(e) => setFrequencyCapPerUser(e.target.value)}
                    className="w-full py-2 px-3 rounded-sm border border-slate-300 bg-white focus:outline-none focus:border-slate-900"
                  >
                    <option value="Không giới hạn lượt">Không giới hạn lượt</option>
                    <option value="Tối đa 1 lần / ngày">Tối đa 1 lần / ngày</option>
                    <option value="Tối đa 2 lần / tuần">Tối đa 2 lần / tuần</option>
                    <option value="Chỉ áp dụng cho đơn đầu tiên">Chỉ áp dụng cho đơn đầu tiên</option>
                  </select>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Thời gian chiến dịch & Phạm vi chi nhánh */}
            <div className="space-y-4">
              {/* Khối 3: Thời gian diễn ra chiến dịch */}
              <div className="bg-white border border-slate-300 rounded-md p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>3. Thời gian chiến dịch (Từ ngày ➔ Đến ngày)</span>
                  </div>

                  <div className="flex items-center gap-1">
                    {[7, 14, 30].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setEndDate(addDays(startDate || todayStr, days))}
                        className="px-2 py-0.5 rounded-sm bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[10px] font-mono font-semibold text-slate-700 cursor-pointer"
                      >
                        +{days}N
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Từ ngày
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full py-2 px-3 rounded-sm border border-slate-300 bg-white font-mono focus:outline-none focus:border-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Đến ngày
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      min={startDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full py-2 px-3 rounded-sm border border-slate-300 bg-white font-mono focus:outline-none focus:border-slate-900"
                    />
                  </div>
                </div>

                {/* Khung giờ vàng tùy chọn */}
                <div className="pt-2 border-t border-slate-200 space-y-2.5">
                  <label className="flex items-center justify-between gap-2 cursor-pointer">
                    <div className="flex items-center gap-2 font-bold text-slate-800">
                      <input
                        type="checkbox"
                        checked={isHappyHour}
                        onChange={(e) => setIsHappyHour(e.target.checked)}
                        className="accent-slate-900 w-4 h-4"
                      />
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        Giới hạn khung giờ trong ngày (Happy Hour)
                      </span>
                    </div>
                  </label>

                  {isHappyHour && (
                    <div className="p-3 bg-[#fafafa] border border-slate-200 rounded-sm space-y-3">
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Từ giờ
                          </label>
                          <input
                            type="time"
                            value={happyStartTime}
                            onChange={(e) => setHappyStartTime(e.target.value)}
                            className="w-full py-1.5 px-2 rounded-sm border border-slate-300 bg-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Đến giờ
                          </label>
                          <input
                            type="time"
                            value={happyEndTime}
                            onChange={(e) => setHappyEndTime(e.target.value)}
                            className="w-full py-1.5 px-2 rounded-sm border border-slate-300 bg-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Hoàn giờ vàng (%)
                          </label>
                          <input
                            type="number"
                            min={cashbackRate}
                            max={40}
                            value={happyHourRate}
                            onChange={(e) => setHappyHourRate(Number(e.target.value))}
                            className="w-full py-1.5 px-2 rounded-sm border border-slate-300 bg-white font-mono font-bold"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="text-[11px] font-semibold text-slate-600 mb-1">
                          Áp dụng các thứ trong tuần:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {dayOptions.map((d) => {
                            const active = happyDays.includes(d.value);
                            return (
                              <button
                                key={d.value}
                                type="button"
                                onClick={() => toggleDayOfWeek(d.value)}
                                className={`px-2 py-1 rounded-sm text-[11px] font-mono font-bold border cursor-pointer ${
                                  active
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                                }`}
                              >
                                {d.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Khối 4: Áp dụng cho 1 hay nhiều cửa hàng hoặc tất cả */}
              <div className="bg-white border border-slate-300 rounded-md p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    <Store className="w-3.5 h-3.5" />
                    <span>4. Cửa hàng / Chi nhánh áp dụng</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">
                    {branchMode === 'ALL'
                      ? `Tất cả (${branches.length})`
                      : `Đã chọn ${selectedBranchIds.length}/${branches.length}`}
                  </span>
                </div>

                {/* 3 Modes: Toàn bộ | 1 cửa hàng | Nhiều cửa hàng */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'ALL', label: `Tất cả (${branches.length})` },
                    { id: 'SINGLE', label: '1 cửa hàng' },
                    { id: 'MULTIPLE', label: 'Nhiều cửa hàng' },
                  ].map((item) => {
                    const isActive = branchMode === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleChangeBranchMode(item.id as BranchScopeMode)}
                        className={`py-2 px-2 rounded-sm text-xs font-bold border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-white text-slate-950 border-2 border-slate-900 shadow-2xs'
                            : 'bg-slate-100 text-slate-600 border-slate-300 hover:bg-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                {/* Store Checklist when SINGLE or MULTIPLE */}
                {branchMode !== 'ALL' ? (
                  <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                    {branchMode === 'MULTIPLE' && (
                      <div className="flex items-center justify-end gap-2 text-[11px] mb-1">
                        <button
                          type="button"
                          onClick={() => setSelectedBranchIds(branches.map((b) => b.id))}
                          className="text-slate-700 hover:underline font-semibold cursor-pointer"
                        >
                          Chọn tất cả
                        </button>
                        <span className="text-slate-300">|</span>
                        <button
                          type="button"
                          onClick={() => setSelectedBranchIds([])}
                          className="text-slate-500 hover:underline cursor-pointer"
                        >
                          Bỏ chọn
                        </button>
                      </div>
                    )}

                    {branches.map((b) => {
                      const checked = selectedBranchIds.includes(b.id);
                      const shortName = b.name.replace('Highlands Coffee - ', '');
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => handleToggleBranch(b.id)}
                          className={`w-full text-left px-3 py-2 rounded-sm border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            checked
                              ? 'bg-white border-2 border-slate-900 text-slate-950 font-bold'
                              : 'bg-[#fafafa] border-slate-200 text-slate-700 hover:bg-white'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs">{shortName}</div>
                            <div className="text-[10px] font-mono text-slate-500 truncate">
                              {b.id} · {b.district}
                            </div>
                          </div>

                          <div
                            className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 ${
                              checked
                                ? 'bg-slate-900 border-slate-900 text-white'
                                : 'bg-white border-slate-400'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-3 rounded-sm bg-[#fafafa] border border-slate-200 text-slate-600 text-[11px]">
                    Áp dụng đồng loạt trên toàn bộ <strong>{branches.length} chi nhánh</strong> Highlands Coffee.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Sticky Action Footer */}
        <div className="px-5 py-3.5 border-t border-slate-300 bg-white flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              Hoàn: <strong className="font-mono text-slate-950">{cashbackRate}%</strong> (trần {formatVnd(maxCashbackPerOrder)})
            </span>
            <span>·</span>
            <span>
              Ngân sách: <strong className="font-mono text-slate-950">{formatVnd(totalBudgetCap)}</strong>
            </span>
            <span>·</span>
            <span>
              Từ <strong className="font-mono text-slate-950">{startDate}</strong> đến{' '}
              <strong className="font-mono text-slate-950">{endDate}</strong>
            </span>
            {isHappyHour && (
              <>
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-amber-800 font-semibold">
                  <Zap className="w-3 h-3" /> {happyStartTime}–{happyEndTime} ({happyHourRate}%)
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-sm border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Hủy
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-sm bg-slate-900 hover:bg-black text-white text-xs font-bold cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Kích Hoạt Chiến Dịch</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
