import React, { useState, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  Shield,
  Save,
  DollarSign,
  AlertTriangle
} from 'lucide-react';

export const SettingsTab: React.FC = () => {
  const { systemConfig, updateSystemConfig, showToast, currentStaff } = useAdmin();

  const [minPayout, setMinPayout] = useState(systemConfig.minPayoutThreshold);
  const [holdingDays, setHoldingDays] = useState(systemConfig.holdingPeriodDays);
  const [makerCheckerLimit, setMakerCheckerLimit] = useState(systemConfig.makerCheckerLimit);
  const [referralPercent, setReferralPercent] = useState(systemConfig.directReferralCommissionPercent * 100);
  const [supportHotline, setSupportHotline] = useState(systemConfig.supportHotline);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setMinPayout(systemConfig.minPayoutThreshold);
    setHoldingDays(systemConfig.holdingPeriodDays);
    setMakerCheckerLimit(systemConfig.makerCheckerLimit);
    setReferralPercent(Math.round(systemConfig.directReferralCommissionPercent * 10000) / 100);
    setSupportHotline(systemConfig.supportHotline);
  }, [systemConfig]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStaff.permissions.canConfigure) {
      showToast('Vai trò của bạn không có quyền cập nhật cấu hình hệ thống.', 'error');
      return;
    }
    setIsSaving(true);
    await updateSystemConfig({
      minPayoutThreshold: minPayout,
      holdingPeriodDays: holdingDays,
      makerCheckerLimit,
      directReferralCommissionPercent: referralPercent / 100,
      supportHotline: supportHotline.trim() || systemConfig.supportHotline
    });
    setIsSaving(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Cấu Hình Hệ Thống & Phiên Bản Chính Sách</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Quản trị tham số tài chính, hạn mức rút tiền, chu kỳ holding an toàn và tích hợp kỹ thuật.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg font-mono font-medium">
            Môi trường: {systemConfig.environment}
          </span>
        </div>
      </div>

      {/* Non-Retroactive Rule Callout */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 text-xs">
        <div className="flex items-center gap-2 font-bold text-amber-950 mb-1">
          <AlertTriangle className="w-4 h-4 text-amber-600" />
          <span>Nguyên tắc Versioning & Chống Áp Dụng Hồi Tố Bất Lợi</span>
        </div>
        <p className="text-slate-700 leading-relaxed text-[11px]">
          Mọi thay đổi về tỷ lệ hoàn tiền hoặc chính sách referral phải được gắn <strong>Mã phiên bản (Policy Version)</strong> và <strong>Ngày hiệu lực</strong>. Tuyệt đối không áp dụng hồi tố làm thay đổi quyền lợi của các đơn hàng hoặc giao dịch đã ghi nhận trong quá khứ.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          {/* Card 1: Financial & Payout Parameters */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 font-bold text-slate-900 pb-2 border-b border-slate-100">
              <DollarSign className="w-4 h-4 text-blue-600" />
              <span>Tham Số Rút Tiền & Hạn Mức Duyệt</span>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Ngưỡng rút tiền khả dụng tối thiểu (VNĐ):
              </label>
              <input
                type="number"
                value={minPayout}
                onChange={e => setMinPayout(Number(e.target.value))}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono text-slate-900 focus:bg-white focus:border-blue-500 outline-none"
              />
              <span className="text-[10px] text-slate-500 block mt-1">
                Người dùng chỉ được tạo lệnh Payout khi số dư AVAILABLE đạt mức này.
              </span>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Hạn mức yêu cầu quy trình duyệt 2 cấp Maker-Checker (VNĐ):
              </label>
              <input
                type="number"
                value={makerCheckerLimit}
                onChange={e => setMakerCheckerLimit(Number(e.target.value))}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono text-slate-900 focus:bg-white focus:border-blue-500 outline-none"
              />
              <span className="text-[10px] text-slate-500 block mt-1">
                Các lệnh từ mức này trở lên bắt buộc phải do Super Admin hoặc Trưởng phòng Finance ký duyệt.
              </span>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Thời gian giữ an toàn đối soát mặc định (Holding Days):
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={holdingDays}
                  onChange={e => setHoldingDays(Number(e.target.value))}
                  className="w-24 p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono text-slate-900 focus:bg-white focus:border-blue-500 outline-none"
                />
                <span className="text-slate-600">ngày</span>
              </div>
              <span className="text-[10px] text-slate-500 block mt-1">
                Thời gian giữ trạng thái CONFIRMED trước khi chuyển sang AVAILABLE chống trả hàng/hủy đơn.
              </span>
            </div>
          </div>

          {/* Card 2: Referral & Policies */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 font-bold text-slate-900 pb-2 border-b border-slate-100">
              <Shield className="w-4 h-4 text-purple-600" />
              <span>Chính Sách Referral & Phiên Bản Đang Chạy</span>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Tỷ lệ trích thưởng Referral F1 (% trên Hoa hồng ròng Net):
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={referralPercent}
                  onChange={e => setReferralPercent(Number(e.target.value))}
                  className="w-24 p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono text-slate-900 focus:bg-white focus:border-blue-500 outline-none"
                />
                <span className="text-slate-600">%</span>
              </div>
              <span className="text-[10px] text-slate-500 block mt-1">
                Công thức: R = N × q (Quy định hiện tại là 20%).
              </span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <div className="font-semibold text-slate-800">Phiên bản chính sách hiện hành:</div>
              <div className="text-blue-700 font-bold">{systemConfig.policyVersion}</div>
              <div className="text-[10px] text-slate-600">
                Lịch đối soát tự động: Hàng ngày lúc 00:00 & ngày 5 hàng tháng.
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Đường dây nóng hỗ trợ đối tác/vận hành:
              </label>
              <input
                type="text"
                value={supportHotline}
                onChange={e => setSupportHotline(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono text-slate-900 focus:bg-white focus:border-blue-500 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg font-semibold text-xs flex items-center gap-2 transition-colors shadow-xs cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Đang lưu cấu hình...' : 'Lưu Thay Đổi Cấu Hình'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
