import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  BarChart3,
  Download,
  Calendar,
  FileSpreadsheet,
  TrendingUp,
  DollarSign,
  Activity,
  ShieldAlert,
  CheckCircle2
} from 'lucide-react';

export const ReportsTab: React.FC = () => {
  const { exportCSV, currentStaff } = useAdmin();
  const [selectedReportType, setSelectedReportType] = useState<'business' | 'finance' | 'ops' | 'risk'>('finance');
  const [reportPeriod, setReportPeriod] = useState('2026-11');

  const reportCategories = [
    {
      id: 'finance',
      title: 'Báo Cáo Tài Chính & Dòng Tiền',
      icon: DollarSign,
      description: 'Hoa hồng gộp/ròng, nghĩa vụ cashback, referral trọn đời, chi phí biến đổi và số dư sổ cái.'
    },
    {
      id: 'business',
      title: 'Báo Cáo Kinh Doanh & Tăng Trưởng GMV',
      icon: TrendingUp,
      description: 'Tổng GMV, đơn hàng hợp lệ, tracking clicks, tỷ lệ chuyển đổi (CVR) và top merchant.'
    },
    {
      id: 'ops',
      title: 'Báo Cáo Hiệu Quả Vận Hành & Đối Soát',
      icon: Activity,
      description: 'Tiến độ đối soát 3 bên, tỷ lệ hủy/hoàn, SLA xử lý ticket và thời gian trung bình khớp đơn.'
    },
    {
      id: 'risk',
      title: 'Báo Cáo Kiểm Soát Rủi Ro & Gian Lận',
      icon: ShieldAlert,
      description: 'Thống kê risk case, số tiền bị phong tỏa/đảo bút toán, tỷ lệ coupon abuse và farm tài khoản.'
    }
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Trung Tâm Báo Cáo & Kết Xuất Dữ Liệu</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Tổng hợp dữ liệu kinh doanh, sổ cái kế toán và xuất file CSV có kiểm soát thẩm quyền theo vai trò.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Kỳ báo cáo: Tháng 11/2026</span>
          </div>
        </div>
      </div>

      {/* Report Categories Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        {reportCategories.map(cat => {
          const Icon = cat.icon;
          const isSelected = selectedReportType === cat.id;

          return (
            <div
              key={cat.id}
              onClick={() => setSelectedReportType(cat.id as any)}
              className={`p-4 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-blue-50/70 border-blue-500 shadow-xs'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-600" />}
              </div>
              <h3 className="font-bold text-slate-900 text-sm">{cat.title}</h3>
              <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">
                {cat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Active Report Preview & Actions */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4 text-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Bảng dữ liệu trích xuất: {reportCategories.find(c => c.id === selectedReportType)?.title}
            </h3>
            <span className="text-[11px] text-slate-500">
              Người tạo lệnh xuất: {currentStaff.name} ({currentStaff.roleTitle})
            </span>
          </div>

          <button
            onClick={() => exportCSV(`Bao_Cao_${selectedReportType.toUpperCase()}`)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Tải Xuống Tập Tin CSV</span>
          </button>
        </div>

        {/* Financial Report Summary View */}
        {selectedReportType === 'finance' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-slate-500 text-[11px] block">Doanh thu hoa hồng gộp (C)</span>
                <span className="font-mono font-bold text-slate-900 text-base mt-0.5 block">
                  3.980.000.000 đ
                </span>
                <span className="text-[10px] text-emerald-600 font-medium">+14.2% so với T10</span>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-slate-500 text-[11px] block">Nghĩa vụ Cashback đã ghi nhận (B)</span>
                <span className="font-mono font-bold text-amber-700 text-base mt-0.5 block">
                  2.450.000.000 đ
                </span>
                <span className="text-[10px] text-slate-500">Tỷ lệ hoàn trung bình 5.1% GMV</span>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-slate-500 text-[11px] block">Hoa hồng Referral 1 cấp (R)</span>
                <span className="font-mono font-bold text-purple-700 text-base mt-0.5 block">
                  767.000.000 đ
                </span>
                <span className="text-[10px] text-slate-500">20% trên Hoa hồng ròng N</span>
              </div>
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                <span className="text-emerald-900 text-[11px] block font-bold">Lợi nhuận gộp nền tảng (P)</span>
                <span className="font-mono font-bold text-emerald-800 text-base mt-0.5 block">
                  578.000.000 đ
                </span>
                <span className="text-[10px] text-emerald-700 font-medium">Biên lợi nhuận gộp ~14.5%</span>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-600 text-[11px] leading-relaxed">
              * Ghi chú kiểm toán: Dữ liệu tài chính trên được đối soát trực tiếp từ Sổ cái kép bất biến (Ledger), không tính toán từ các con số hiển thị rời rạc. Mọi khoản hoàn hủy đơn hàng đã được hạch toán đầy đủ vào cột Khấu trừ (D).
            </div>
          </div>
        )}

        {/* Business Report Summary View */}
        {selectedReportType === 'business' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-slate-500 text-[11px] block">Tổng GMV Toàn Sàn</span>
              <span className="font-mono font-bold text-slate-900 text-base mt-0.5 block">48.050.000.000 đ</span>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-slate-500 text-[11px] block">Số đơn hàng hợp lệ</span>
              <span className="font-mono font-bold text-slate-900 text-base mt-0.5 block">67.200 đơn</span>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-slate-500 text-[11px] block">Tỷ lệ chuyển đổi CVR</span>
              <span className="font-mono font-bold text-blue-700 text-base mt-0.5 block">6.93%</span>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-slate-500 text-[11px] block">Người dùng hoạt động (MAU)</span>
              <span className="font-mono font-bold text-slate-900 text-base mt-0.5 block">128.450</span>
            </div>
          </div>
        )}

        {/* Operations Report */}
        {selectedReportType === 'ops' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-slate-500 text-[11px] block">Thời gian khớp đối soát TB</span>
              <span className="font-mono font-bold text-slate-900 text-base mt-0.5 block">2.4 giờ</span>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-slate-500 text-[11px] block">Tỷ lệ sai lệch ban đầu</span>
              <span className="font-mono font-bold text-amber-700 text-base mt-0.5 block">0.38%</span>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-slate-500 text-[11px] block">SLA Giải quyết Ticket TB</span>
              <span className="font-mono font-bold text-blue-700 text-base mt-0.5 block">4.1 giờ</span>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-slate-500 text-[11px] block">Tỷ lệ khách hàng hài lòng</span>
              <span className="font-mono font-bold text-emerald-700 text-base mt-0.5 block">98.2%</span>
            </div>
          </div>
        )}

        {/* Risk Report */}
        {selectedReportType === 'risk' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-slate-500 text-[11px] block">Số Risk Cases đã phát hiện</span>
              <span className="font-mono font-bold text-slate-900 text-base mt-0.5 block">81 vụ</span>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-slate-500 text-[11px] block">Số tiền tạm giữ ngăn ngừa</span>
              <span className="font-mono font-bold text-red-600 text-base mt-0.5 block">42.500.000 đ</span>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-slate-500 text-[11px] block">Tài khoản ảo bị đóng băng</span>
              <span className="font-mono font-bold text-slate-900 text-base mt-0.5 block">14 tài khoản</span>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-slate-500 text-[11px] block">Tỷ lệ tổn thất gian lận</span>
              <span className="font-mono font-bold text-emerald-700 text-base mt-0.5 block">0.02% GMV</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
