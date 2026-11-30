import React, { useState, useMemo, useEffect } from 'react';
import { Order, OrderStatus, StoreBranch } from '../../types/merchant';
import { 
  Search, 
  Eye, 
  RotateCcw, 
  ShieldCheck, 
  FileSpreadsheet,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Check,
  Table2,
  Filter
} from 'lucide-react';

interface OrdersManagementTabProps {
  orders: Order[];
  branches: StoreBranch[];
  initialBranchFilter?: string;
  onSelectOrder: (order: Order) => void;
  onUpdateOrderStatus: (orderId: string, newStatus: OrderStatus) => void;
}

type SortField = 'timestamp' | 'gmv' | 'cashbackAmount' | 'cpaFee';
type SortDirection = 'asc' | 'desc';

export const OrdersManagementTab: React.FC<OrdersManagementTabProps> = ({
  orders,
  branches,
  initialBranchFilter,
  onSelectOrder,
  onUpdateOrderStatus,
}) => {
  const [search, setSearch] = useState('');
  const [selectedBranch, setSelectedBranch] = useState(initialBranchFilter || 'ALL');
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | OrderStatus>('ALL');
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [denseMode, setDenseMode] = useState(false);

  useEffect(() => {
    if (initialBranchFilter) {
      setSelectedBranch(initialBranchFilter);
    }
  }, [initialBranchFilter]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const filteredAndSortedOrders = useMemo(() => {
    const filtered = orders.filter((order) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        (order.customerPhone && order.customerPhone.includes(q)) ||
        order.branchName.toLowerCase().includes(q) ||
        order.cashierId.toLowerCase().includes(q) ||
        order.clickId.toLowerCase().includes(q);

      const matchesBranch = selectedBranch === 'ALL' || order.storeId === selectedBranch;
      const matchesStatus = selectedStatus === 'ALL' || order.status === selectedStatus;

      return matchesSearch && matchesBranch && matchesStatus;
    });

    return [...filtered].sort((a, b) => {
      let valA: number;
      let valB: number;
      if (sortField === 'timestamp') {
        valA = new Date(a.timestamp).getTime();
        valB = new Date(b.timestamp).getTime();
      } else {
        valA = a[sortField];
        valB = b[sortField];
      }
      return sortDir === 'asc' ? valA - valB : valB - valA;
    });
  }, [orders, search, selectedBranch, selectedStatus, sortField, sortDir]);

  const formatVnd = (value: number) => {
    return new Intl.NumberFormat('vi-VN').format(value) + '₫';
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('vi-VN').format(value);
  };

  // Metrics summary for filtered rows (=SUM equivalents)
  const activeValidOrders = filteredAndSortedOrders.filter(
    (o) => o.status !== 'REJECTED' && o.status !== 'REVERSED'
  );
  const totalGmv = activeValidOrders.reduce((sum, o) => sum + o.gmv, 0);
  const totalCashback = activeValidOrders.reduce((sum, o) => sum + o.cashbackAmount, 0);
  const totalCpa = activeValidOrders.reduce((sum, o) => sum + o.cpaFee, 0);
  const totalMerchantNet = totalGmv - totalCpa;
  const reversedCount = filteredAndSortedOrders.filter((o) => o.status === 'REVERSED').length;

  const handleExportCsv = () => {
    const headers = [
      'STT',
      'Mã Đơn Hàng',
      'Ngày Giờ',
      'Chi Nhánh POS',
      'Thu Ngân',
      'Khách Hàng',
      'SĐT',
      'Số Món',
      'Giá Trị Đơn GMV (VND)',
      'Tỷ Lệ Hoàn (%)',
      'Hoàn Tiền Khách (VND)',
      'Phí CPA Đối Tác (VND)',
      'Thực Nhận Quán (VND)',
      'Trạng Thái',
    ];
    const rows = filteredAndSortedOrders.map((o, idx) => [
      idx + 1,
      o.id,
      `"${new Date(o.timestamp).toLocaleString('vi-VN')}"`,
      `"${o.branchName}"`,
      o.cashierId,
      `"${o.customerName}"`,
      o.customerPhone || 'Ẩn',
      o.items.reduce((s, i) => s + i.quantity, 0),
      o.gmv,
      o.cashbackRate,
      o.cashbackAmount,
      o.cpaFee,
      o.gmv - o.cpaFee,
      o.status,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers, ...rows].map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `so_cai_don_hang_highlands_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="w-3 h-3 text-slate-400" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-emerald-700" />
    ) : (
      <ArrowDown className="w-3 h-3 text-emerald-700" />
    );
  };

  const cellPad = denseMode ? 'py-1.5 px-2.5' : 'py-2.5 px-3';

  return (
    <div className="space-y-4">
      {/* 1. Compact Summary Bar (Excel Ribbon KPI Strip) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white px-4 py-3 rounded-xl border border-slate-200/90 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Tổng Dòng Dữ Liệu
          </div>
          <div className="text-lg font-black text-slate-900 font-mono mt-0.5 tabular-nums">
            {filteredAndSortedOrders.length}{' '}
            <span className="text-xs font-sans font-medium text-slate-500">
              / {orders.length} đơn
            </span>
          </div>
        </div>

        <div className="bg-white px-4 py-3 rounded-xl border border-slate-200/90 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Tổng GMV Hợp Lệ
          </div>
          <div className="text-lg font-black text-slate-900 font-mono mt-0.5 tabular-nums">
            {formatVnd(totalGmv)}
          </div>
        </div>

        <div className="bg-white px-4 py-3 rounded-xl border border-slate-200/90 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Hoàn Ví Khách Hàng
          </div>
          <div className="text-lg font-black text-emerald-700 font-mono mt-0.5 tabular-nums">
            +{formatVnd(totalCashback)}
          </div>
        </div>

        <div className="bg-white px-4 py-3 rounded-xl border border-slate-200/90 shadow-2xs">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Phí CPA Đối Soát
          </div>
          <div className="text-lg font-black text-purple-700 font-mono mt-0.5 tabular-nums">
            {formatVnd(totalCpa)}
          </div>
        </div>

        <div className="bg-white px-4 py-3 rounded-xl border border-slate-200/90 shadow-2xs col-span-2 sm:col-span-1">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Thực Nhận Quán (Net)
          </div>
          <div className="text-lg font-black text-blue-700 font-mono mt-0.5 tabular-nums">
            {formatVnd(totalMerchantNet)}
          </div>
        </div>
      </div>

      {/* 2. Spreadsheet Toolbar (Filter, Search, Density, Export Excel/CSV) */}
      <div className="bg-white rounded-xl border border-slate-300 shadow-xs overflow-hidden">
        <div className="px-4 py-3 bg-slate-50/90 border-b border-slate-300 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Sheet Identity + Search & Branch */}
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px]">
            <div className="flex items-center gap-1.5 pr-2.5 border-r border-slate-300 text-xs font-bold text-slate-800">
              <Table2 className="w-4 h-4 text-emerald-700" />
              <span className="hidden sm:inline">Bảng Sổ Cái Đơn Hàng</span>
            </div>

            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Lọc mã đơn, khách, thu ngân..."
                className="w-full text-xs pl-8 pr-2.5 py-1.5 rounded-md border border-slate-300 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              <select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="text-xs py-1.5 px-2.5 rounded-md border border-slate-300 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-600 cursor-pointer font-medium text-slate-700"
              >
                <option value="ALL">Tất cả chi nhánh (5)</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name.replace('Highlands Coffee - ', '')}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as 'ALL' | OrderStatus)}
              className="text-xs py-1.5 px-2.5 rounded-md border border-slate-300 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-600 cursor-pointer font-medium text-slate-700"
            >
              <option value="ALL">Mọi trạng thái</option>
              <option value="CONFIRMED">Đã xác nhận</option>
              <option value="PENDING">Chờ đối soát</option>
              <option value="REVERSED">Đã đổi trả ({reversedCount})</option>
            </select>
          </div>

          {/* Right: Density toggle & Export Excel CSV */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDenseMode(!denseMode)}
              className={`px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                denseMode
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
              title="Thu gọn hoặc nới rộng khoảng cách dòng giống Excel"
            >
              {denseMode ? 'Dòng: Gọn' : 'Dòng: Chuẩn'}
            </button>

            <button
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-md shadow-2xs transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Xuất File Excel (.CSV)</span>
            </button>
          </div>
        </div>

        {/* Excel-style Column Index Bar (A, B, C, D...) */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              {/* Subtle Spreadsheet Column Letters Row */}
              <tr className="bg-slate-100 border-b border-slate-300 text-[10px] font-mono text-slate-500 text-center select-none">
                <th className="py-1 px-2 border-r border-slate-300 w-10 bg-slate-200/70"></th>
                <th className="py-1 px-3 border-r border-slate-200">A</th>
                <th className="py-1 px-3 border-r border-slate-200">B</th>
                <th className="py-1 px-3 border-r border-slate-200">C</th>
                <th className="py-1 px-3 border-r border-slate-200">D</th>
                <th className="py-1 px-3 border-r border-slate-200">E</th>
                <th className="py-1 px-3 border-r border-slate-200">F</th>
                <th className="py-1 px-3 border-r border-slate-200">G</th>
                <th className="py-1 px-3 border-r border-slate-200">H</th>
                <th className="py-1 px-3 border-r border-slate-200">I</th>
                <th className="py-1 px-3 border-r border-slate-200">J</th>
                <th className="py-1 px-3">K</th>
              </tr>

              {/* Actual Header Row */}
              <tr className="bg-slate-50 border-b-2 border-slate-300 text-slate-700 font-bold text-[11px] uppercase tracking-wide select-none">
                <th className="py-2.5 px-2 text-center border-r border-slate-300 bg-slate-100 text-slate-500 font-mono">
                  #
                </th>
                <th className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap">
                  Mã Đơn Hàng
                </th>
                <th
                  onClick={() => handleSort('timestamp')}
                  className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span>Thời Gian</span>
                    {renderSortIcon('timestamp')}
                  </div>
                </th>
                <th className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap">
                  Chi Nhánh Quầy
                </th>
                <th className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap">
                  Khách Hàng
                </th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-center whitespace-nowrap">
                  SL Món
                </th>
                <th
                  onClick={() => handleSort('gmv')}
                  className="py-2.5 px-3 border-r border-slate-200 text-right whitespace-nowrap cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>GMV Đơn (₫)</span>
                    {renderSortIcon('gmv')}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('cashbackAmount')}
                  className="py-2.5 px-3 border-r border-slate-200 text-right whitespace-nowrap cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Hoàn Ví (₫)</span>
                    {renderSortIcon('cashbackAmount')}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('cpaFee')}
                  className="py-2.5 px-3 border-r border-slate-200 text-right whitespace-nowrap cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Phí CPA (₫)</span>
                    {renderSortIcon('cpaFee')}
                  </div>
                </th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right whitespace-nowrap">
                  Thực Nhận (₫)
                </th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-center whitespace-nowrap">
                  Trạng Thái
                </th>
                <th className="py-2.5 px-3 text-center whitespace-nowrap">
                  Thao Tác
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredAndSortedOrders.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-14 text-center text-slate-400 bg-white">
                    Không có dòng dữ liệu nào phù hợp bộ lọc hiện tại.
                  </td>
                </tr>
              ) : (
                filteredAndSortedOrders.map((order, index) => {
                  const totalItems = order.items.reduce((s, it) => s + it.quantity, 0);
                  const netReceived = order.gmv - order.cpaFee;
                  const isReversedOrRejected =
                    order.status === 'REVERSED' || order.status === 'REJECTED';
                  const cleanBranch = order.branchName.replace('Highlands Coffee - ', '');

                  return (
                    <tr
                      key={order.id}
                      onClick={() => onSelectOrder(order)}
                      className={`border-b border-slate-200 even:bg-slate-50/60 hover:bg-emerald-50/50 transition-colors cursor-pointer group ${
                        isReversedOrRejected ? 'opacity-75 bg-rose-50/20' : ''
                      }`}
                    >
                      {/* Row Number Cell (#) */}
                      <td
                        className={`${cellPad} text-center font-mono text-[11px] text-slate-500 bg-slate-100/80 border-r border-slate-300 select-none font-medium`}
                      >
                        {index + 1}
                      </td>

                      {/* Col A: Mã Đơn */}
                      <td className={`${cellPad} border-r border-slate-200 whitespace-nowrap`}>
                        <div className="font-mono font-bold text-slate-900 group-hover:text-emerald-700">
                          {order.id}
                        </div>
                      </td>

                      {/* Col B: Thời Gian */}
                      <td
                        className={`${cellPad} border-r border-slate-200 font-mono text-[11px] text-slate-600 whitespace-nowrap tabular-nums`}
                      >
                        {new Date(order.timestamp).toLocaleTimeString('vi-VN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        ·{' '}
                        {new Date(order.timestamp).toLocaleDateString('vi-VN', {
                          day: '2-digit',
                          month: '2-digit',
                        })}
                      </td>

                      {/* Col C: Chi Nhánh & Thu Ngân */}
                      <td className={`${cellPad} border-r border-slate-200 whitespace-nowrap`}>
                        <span className="font-semibold text-slate-800">{cleanBranch}</span>
                        <span className="text-[10px] font-mono text-slate-400 ml-1.5">
                          ({order.cashierId})
                        </span>
                      </td>

                      {/* Col D: Khách Hàng */}
                      <td className={`${cellPad} border-r border-slate-200 whitespace-nowrap`}>
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium text-slate-800">{order.customerName}</span>
                          <span
                            className="inline-flex items-center text-[10px] text-emerald-700"
                            title={`AI Fraud Shield: ${order.fraudCheck.deviceFingerprintScore}%`}
                          >
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                          </span>
                        </div>
                      </td>

                      {/* Col E: SL Món */}
                      <td
                        className={`${cellPad} border-r border-slate-200 text-center font-mono text-slate-700 tabular-nums`}
                      >
                        {totalItems}
                      </td>

                      {/* Col F: GMV */}
                      <td
                        className={`${cellPad} border-r border-slate-200 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap ${
                          isReversedOrRejected ? 'line-through text-slate-400' : ''
                        }`}
                      >
                        {formatNumber(order.gmv)}
                      </td>

                      {/* Col G: Hoàn Tiền Ví */}
                      <td
                        className={`${cellPad} border-r border-slate-200 text-right font-mono font-semibold text-emerald-700 tabular-nums whitespace-nowrap ${
                          isReversedOrRejected ? 'line-through text-slate-400' : ''
                        }`}
                      >
                        {formatNumber(order.cashbackAmount)}{' '}
                        <span className="text-[10px] text-slate-400 font-normal">
                          ({order.cashbackRate}%)
                        </span>
                      </td>

                      {/* Col H: Phí CPA */}
                      <td
                        className={`${cellPad} border-r border-slate-200 text-right font-mono font-semibold text-purple-700 tabular-nums whitespace-nowrap ${
                          isReversedOrRejected ? 'line-through text-slate-400' : ''
                        }`}
                      >
                        {formatNumber(order.cpaFee)}
                      </td>

                      {/* Col I: Thực Nhận Quán */}
                      <td
                        className={`${cellPad} border-r border-slate-200 text-right font-mono font-bold text-blue-800 tabular-nums whitespace-nowrap ${
                          isReversedOrRejected ? 'line-through text-slate-400' : ''
                        }`}
                      >
                        {formatNumber(netReceived)}
                      </td>

                      {/* Col J: Trạng Thái */}
                      <td className={`${cellPad} border-r border-slate-200 text-center whitespace-nowrap`}>
                        {order.status === 'CONFIRMED' && (
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100/80 text-emerald-800 border border-emerald-200">
                            XÁC NHẬN
                          </span>
                        )}
                        {order.status === 'PENDING' && (
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100/80 text-amber-800 border border-amber-200">
                            CHỜ DUYỆT
                          </span>
                        )}
                        {order.status === 'REVERSED' && (
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100/80 text-purple-800 border border-purple-200">
                            ĐỔI TRẢ
                          </span>
                        )}
                        {order.status === 'REJECTED' && (
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100/80 text-rose-800 border border-rose-200">
                            TỪ CHỐI
                          </span>
                        )}
                      </td>

                      {/* Col K: Thao Tác */}
                      <td
                        className={`${cellPad} text-center whitespace-nowrap`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center justify-center gap-1">
                          {order.status === 'PENDING' && (
                            <button
                              onClick={() => onUpdateOrderStatus(order.id, 'CONFIRMED')}
                              className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold cursor-pointer"
                              title="Duyệt đơn hợp lệ"
                            >
                              <Check className="w-3 h-3" />
                              <span>Duyệt</span>
                            </button>
                          )}

                          {order.status === 'CONFIRMED' && (
                            <button
                              onClick={() => onUpdateOrderStatus(order.id, 'REVERSED')}
                              className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-300 rounded text-[10px] font-medium transition-colors cursor-pointer"
                              title="Đảo hoàn / Đổi trả (SOP 6.4)"
                            >
                              <RotateCcw className="w-2.5 h-2.5" />
                              <span>Đảo hủy</span>
                            </button>
                          )}

                          <button
                            onClick={() => onSelectOrder(order)}
                            className="p-1 text-slate-500 hover:text-slate-900 rounded hover:bg-slate-200/70 cursor-pointer"
                            title="Xem hóa đơn chi tiết"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>

            {/* Excel-style Totals Footer Row (=SUM) */}
            {filteredAndSortedOrders.length > 0 && (
              <tfoot>
                <tr className="bg-slate-100 border-t-2 border-slate-300 font-bold text-xs text-slate-900">
                  <td className="py-2.5 px-2 text-center font-mono text-[10px] text-slate-500 border-r border-slate-300 bg-slate-200/70">
                    Σ
                  </td>
                  <td colSpan={4} className="py-2.5 px-3 border-r border-slate-200 uppercase text-[11px] tracking-wider text-slate-700">
                    Tổng cộng ({activeValidOrders.length} đơn hợp lệ)
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-center font-mono text-slate-700 tabular-nums">
                    {activeValidOrders.reduce(
                      (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
                      0
                    )}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-right font-mono text-slate-950 tabular-nums whitespace-nowrap">
                    {formatNumber(totalGmv)}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-right font-mono text-emerald-700 tabular-nums whitespace-nowrap">
                    {formatNumber(totalCashback)}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-right font-mono text-purple-800 tabular-nums whitespace-nowrap">
                    {formatNumber(totalCpa)}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-right font-mono text-blue-800 tabular-nums whitespace-nowrap">
                    {formatNumber(totalMerchantNet)}
                  </td>
                  <td colSpan={2} className="py-2.5 px-3 text-right text-[10px] text-slate-500 font-normal">
                    Đơn vị: VNĐ
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
};
