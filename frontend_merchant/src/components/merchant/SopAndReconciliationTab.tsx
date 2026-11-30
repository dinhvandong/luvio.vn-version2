import React, { useState } from 'react';
import { ReconciliationCycle, RBACRole } from '../../types/merchant';
import { SOP_CHAPTERS, STORE_INFO } from '../../data/mockData';
import { 
  BookOpen, 
  Receipt, 
  Users, 
  QrCode, 
  CheckCircle2, 
  FileText, 
  Download, 
  ExternalLink,
  Shield, 
  ChevronRight,
  Search,
  Check,
  Building,
  CreditCard
} from 'lucide-react';

interface SopAndReconciliationTabProps {
  reconciliationCycles: ReconciliationCycle[];
  onConfirmReconciliation: (cycleId: string) => void;
  onOpenVietQrModal: (cycle: ReconciliationCycle) => void;
}

export const SopAndReconciliationTab: React.FC<SopAndReconciliationTabProps> = ({
  reconciliationCycles,
  onConfirmReconciliation,
  onOpenVietQrModal,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'RECON' | 'SOP' | 'RBAC'>('RECON');
  const [sopSearch, setSopSearch] = useState('');
  const [selectedChapterId, setSelectedChapterId] = useState('sec-1');

  const currentCycle = reconciliationCycles[0];

  const formatVnd = (val: number) => new Intl.NumberFormat('vi-VN').format(val) + '₫';

  const filteredChapters = SOP_CHAPTERS.filter(ch => 
    ch.title.toLowerCase().includes(sopSearch.toLowerCase()) ||
    ch.summary.toLowerCase().includes(sopSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Sub-navigation tabs */}
      <div className="bg-white rounded-2xl p-2 border border-slate-200 shadow-xs flex flex-wrap items-center gap-1 text-xs font-bold">
        <button
          onClick={() => setActiveSubTab('RECON')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'RECON'
              ? 'bg-emerald-600 text-white shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Đối Soát Doanh Thu & VietQR (SOP Mục 7)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('SOP')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'SOP'
              ? 'bg-emerald-600 text-white shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Sổ Tay Nghiệp Vụ Chuẩn (SOP v2.0)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('RBAC')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'RBAC'
              ? 'bg-emerald-600 text-white shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Ma Trận Phân Quyền Nhân Sự (RBAC)</span>
        </button>
      </div>

      {/* SUB-TAB 1: RECONCILIATION & VIETQR PAYMENT */}
      {activeSubTab === 'RECON' && (
        <div className="space-y-6">
          {/* Active Cycle Card */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                  {currentCycle.id} · Chu kỳ {currentCycle.periodType}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 tracking-tight mt-1">
                  Bảng Kê Quyết Toán Đối Soát — {currentCycle.cycleName}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Thời hạn rà soát và xác nhận số liệu: 05 ngày làm việc kể từ ngày chốt kỳ.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {currentCycle.status === 'PENDING_MERCHANT_CONFIRMATION' ? (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    Chờ Chủ Quán Xác Nhận
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Đã Xác Nhận & Đã Xuất Hóa Đơn VAT
                  </span>
                )}
              </div>
            </div>

            {/* Financial Ledger Breakdown Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="text-[11px] text-slate-500 font-semibold uppercase">Tổng GMV Thực Thu</div>
                <div className="text-xl font-extrabold text-slate-900 font-mono mt-1">
                  {formatVnd(currentCycle.totalGmv)}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {currentCycle.confirmedOrdersCount} đơn hợp lệ
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="text-[11px] text-slate-500 font-semibold uppercase">Hoa Hồng Gộp (CPA)</div>
                <div className="text-xl font-extrabold text-slate-900 font-mono mt-1">
                  {formatVnd(currentCycle.grossCommission)}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Tỷ lệ thỏa thuận ~9.2%
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="text-[11px] text-slate-500 font-semibold uppercase">Giảm Trừ Đổi Trả</div>
                <div className="text-xl font-extrabold text-rose-600 font-mono mt-1">
                  -{formatVnd(currentCycle.adjustmentsDeduction)}
                </div>
                <div className="text-[11px] text-rose-700/80 mt-1">
                  {currentCycle.reversedOrdersCount} đơn đổi trả quầy
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
                <div className="text-[11px] text-emerald-800 font-bold uppercase">Tổng Quyết Toán (+8% VAT)</div>
                <div className="text-xl font-extrabold text-emerald-900 font-mono mt-1">
                  {formatVnd(currentCycle.totalPaymentWithVat)}
                </div>
                <div className="text-[11px] text-emerald-700 mt-1">
                  Đã gồm VAT {formatVnd(currentCycle.vatAmount)}
                </div>
              </div>
            </div>

            {/* Reconciliation Action & VietQR Strip */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-950 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4" />
                  <span>Quyết Toán Công Nợ Tiếp Thị Qua VietQR Chuẩn Napas247</span>
                </div>
                <p className="text-xs text-slate-300 max-w-xl">
                  Quét mã VietQR chuyển khoản trực tiếp vào tài khoản Luvio Partner. Hệ thống tự động gạch nợ trong 30 giây và xuất hóa đơn điện tử VAT.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {currentCycle.status === 'PENDING_MERCHANT_CONFIRMATION' && (
                  <button
                    onClick={() => onConfirmReconciliation(currentCycle.id)}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    Xác Nhận Bảng Kê
                  </button>
                )}

                <button
                  onClick={() => onOpenVietQrModal(currentCycle)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Mở Mã VietQR Thanh Toán</span>
                </button>
              </div>
            </div>

            {/* Historical cycles list */}
            <div className="pt-4 space-y-3">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Lịch Sử Các Kỳ Đối Soát Trước
              </h4>
              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 text-xs">
                {reconciliationCycles.slice(1).map((c) => (
                  <div key={c.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
                    <div>
                      <div className="font-bold text-slate-900">{c.cycleName}</div>
                      <div className="text-slate-400 font-mono text-[11px] mt-0.5">
                        GMV: {formatVnd(c.totalGmv)} · CPA: {formatVnd(c.netPayableCommission)}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[11px] text-emerald-800 font-semibold bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                        {c.invoiceNumber}
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                        Đã thanh toán
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: SOP MANUAL BROWSER */}
      {activeSubTab === 'SOP' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Chapter sidebar */}
          <div className="md:col-span-4 space-y-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={sopSearch}
                onChange={(e) => setSopSearch(e.target.value)}
                placeholder="Tìm nội dung nghiệp vụ..."
                className="w-full text-xs pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white"
              />
            </div>

            <div className="space-y-1.5 max-h-[580px] overflow-y-auto pr-1">
              {filteredChapters.map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => setSelectedChapterId(ch.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    selectedChapterId === ch.id
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-bold shadow-2xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-mono text-[10px] text-emerald-700">Mục {ch.number}</div>
                  <div className="text-xs font-bold line-clamp-1 mt-0.5">{ch.title}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Chapter reader */}
          <div className="md:col-span-8 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
            {(() => {
              const ch = SOP_CHAPTERS.find(c => c.id === selectedChapterId) || SOP_CHAPTERS[0];
              return (
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-700 uppercase">
                    <span>TÀI LIỆU QUY TRÌNH CHUẨN LUVIO-SOP-MERCHANT-2026</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 tracking-tight mt-1 mb-3">
                    {ch.title}
                  </h3>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed space-y-2">
                    <p className="font-semibold text-slate-900">Tóm tắt cốt lõi:</p>
                    <p>{ch.summary}</p>
                  </div>

                  <div className="mt-6 space-y-3 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-4">
                    <p>
                      <strong>Nguyên tắc vận hành:</strong> Tài liệu này quy định quyền hạn và trách nhiệm của Chủ cửa hàng Highlands Coffee khi kết nối với mạng lưới Luvio. Toàn bộ các phát sinh đơn hàng, thay đổi tỷ lệ chiết khấu, và khiếu nại đối soát đều được bảo hộ bằng hợp đồng điện tử có giá trị pháp lý.
                    </p>
                    <p>
                      <strong>Kênh hỗ trợ khẩn cấp:</strong> Nếu gặp bất kỳ thắc mắc nào trong ca vận hành, Cửa hàng trưởng và Thu ngân có thể liên hệ ngay Hotline 24/7 <strong className="text-emerald-700 font-mono">1900-LUVIO-PARTNER</strong> (1900-588-467) để được giải quyết trong vòng 15 phút.
                    </p>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: RBAC MATRIX */}
      {activeSubTab === 'RBAC' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
              Bảng Phân Quyền Nhân Sự Nội Bộ Cửa Hàng (RBAC Matrix)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Phân tách rành mạch quyền hạn giữa Chủ thương hiệu, Cửa hàng trưởng, Thu ngân và Kế toán (SOP Mục 2.5).
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase text-[10px]">
                  <th className="py-3 px-4">QUYỀN HẠN / NGHIỆP VỤ</th>
                  <th className="py-3 px-3 text-center">OWNER (CHỦ QUÁN)</th>
                  <th className="py-3 px-3 text-center">STORE MANAGER</th>
                  <th className="py-3 px-3 text-center">CASHIER (THU NGÂN)</th>
                  <th className="py-3 px-3 text-center">ACCOUNTANT (KẾ TOÁN)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { name: 'Xem báo cáo doanh thu GMV toàn chuỗi', roles: [true, false, false, true] },
                  { name: 'Thay đổi tỷ lệ chiết khấu đối tác', roles: [true, false, false, false] },
                  { name: 'Thay đổi tài khoản ngân hàng nhận tiền', roles: [true, false, false, false] },
                  { name: 'Bật/tắt trạng thái quầy (OPEN/BUSY)', roles: [true, true, true, false] },
                  { name: 'Kích hoạt chương trình Happy Hour', roles: [true, true, false, false] },
                  { name: 'Xác nhận đơn hàng tại quầy (O2O)', roles: [true, true, true, false] },
                  { name: 'Xử lý khiếu nại, hủy và đổi trả hàng', roles: [true, true, false, false] },
                  { name: 'Xác nhận bảng kê đối soát & xuất VAT', roles: [true, false, false, true] },
                ].map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-medium text-slate-800">{row.name}</td>
                    {row.roles.map((allowed, rIdx) => (
                      <td key={rIdx} className="py-3 px-3 text-center">
                        {allowed ? (
                          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-100 text-emerald-700">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        ) : (
                          <span className="text-slate-300 font-mono">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
