import React, { useState, useMemo } from 'react';
import { User, UserBalances, Transaction, LedgerEntry, PayoutRequest } from '../../types';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';
import { handleImageError } from '../../utils/imageUtils';

interface DashboardWalletMFEProps {
  user: User | null;
  balances: UserBalances | null;
  transactions: Transaction[];
  ledgerEntries: LedgerEntry[];
  payouts: PayoutRequest[];
  onRefresh: () => void;
  onNavigateHome?: () => void;
  onOpenReferral?: () => void;
}

interface OrderDisplayItem {
  id: string;
  orderCode: string;
  storeName: string;
  storeIcon: string;
  storeBg: string;
  storeColor: string;
  date: string;
  time: string;
  gmv: number;
  cashbackRate: number;
  cashbackAmount: number;
  status: 'PENDING' | 'CONFIRMED' | 'PAID' | 'REVERSED';
  statusText: string;
  statusBadgeClass: string;
  dotColor: string;
  daysRemaining?: number;
  paymentLabel?: string;
}

export const DashboardWalletMFE: React.FC<DashboardWalletMFEProps> = ({
  user,
  balances,
  transactions,
  payouts,
  onRefresh,
  onNavigateHome,
  onOpenReferral,
}) => {
  // Modal states
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [showLookupModal, setShowLookupModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showVoucherModal, setShowVoucherModal] = useState(false);
  const [showLinkedBankModal, setShowLinkedBankModal] = useState(false);

  // Form states for withdrawal
  const availableBalance = balances?.availableCashback ?? 1250000;
  const [withdrawAmount, setWithdrawAmount] = useState<number>(500000);
  const [bankName, setBankName] = useState(user?.bankInfo?.bankName || 'Vietcombank');
  const [accountNumber, setAccountNumber] = useState(user?.bankInfo?.accountNumber || '0071001238921');
  const [accountName, setAccountName] = useState(user?.bankInfo?.accountName || 'NGUYEN MINH TRI');
  const [isSubmittingWithdraw, setIsSubmittingWithdraw] = useState(false);

  // Order lookup form state
  const [lookupOrderCode, setLookupOrderCode] = useState('');
  const [lookupStore, setLookupStore] = useState('Shopee');
  const [lookupNote, setLookupNote] = useState('');

  // Table filter state
  const [orderFilter, setOrderFilter] = useState<'all' | 'pending' | 'confirmed' | 'paid'>('all');
  const [tablePage, setTablePage] = useState<number>(1);

  // Chart time range
  const [chartRange, setChartRange] = useState<'6m' | '1y' | 'all'>('6m');

  // Toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + ' ₫';
  };

  // Convert real transactions or combine with rich demo table items
  const allOrders: OrderDisplayItem[] = useMemo(() => {
    const list: OrderDisplayItem[] = [
      {
        id: 'ord_1',
        orderCode: '#LUV-98231-SP',
        storeName: 'Shopee Mall',
        storeIcon: 'shopping_bag',
        storeBg: 'bg-[#ee4d2d]/10',
        storeColor: 'text-[#ee4d2d]',
        date: '12/03/2025',
        time: '14:32',
        gmv: 1850000,
        cashbackRate: 12.0,
        cashbackAmount: 222000,
        status: 'CONFIRMED',
        statusText: 'Đã duyệt tiền',
        statusBadgeClass: 'bg-emerald-100 text-emerald-800',
        dotColor: 'bg-emerald-600',
      },
      {
        id: 'ord_2',
        orderCode: '#LUV-97812-AG',
        storeName: 'Agoda Travel',
        storeIcon: 'hotel',
        storeBg: 'bg-blue-500/10',
        storeColor: 'text-blue-600',
        date: '09/03/2025',
        time: '09:15',
        gmv: 2400000,
        cashbackRate: 8.0,
        cashbackAmount: 192000,
        status: 'PENDING',
        statusText: 'Đang chờ duyệt (18 ngày)',
        statusBadgeClass: 'bg-orange-100 text-orange-800',
        dotColor: 'bg-orange-600',
        daysRemaining: 18,
      },
      {
        id: 'ord_3',
        orderCode: '#LUV-97450-TK',
        storeName: 'Tiki Official',
        storeIcon: 'local_mall',
        storeBg: 'bg-[#1a94ff]/10',
        storeColor: 'text-[#1a94ff]',
        date: '04/03/2025',
        time: '21:05',
        gmv: 550000,
        cashbackRate: 12.0,
        cashbackAmount: 66000,
        status: 'PENDING',
        statusText: 'Đang chờ duyệt (12 ngày)',
        statusBadgeClass: 'bg-orange-100 text-orange-800',
        dotColor: 'bg-orange-600',
        daysRemaining: 12,
      },
      {
        id: 'ord_4',
        orderCode: '#LUV-96302-GB',
        storeName: 'GrabFood',
        storeIcon: 'delivery_dining',
        storeBg: 'bg-[#00b14f]/10',
        storeColor: 'text-[#00b14f]',
        date: '28/02/2025',
        time: '12:11',
        gmv: 320000,
        cashbackRate: 10.0,
        cashbackAmount: 32000,
        status: 'PAID',
        statusText: 'Đã rút về thẻ',
        statusBadgeClass: 'bg-slate-100 text-slate-700',
        dotColor: 'bg-slate-400',
      },
      {
        id: 'ord_5',
        orderCode: '#LUV-95880-HL',
        storeName: 'Highlands Coffee',
        storeIcon: 'coffee',
        storeBg: 'bg-rose-500/10',
        storeColor: 'text-rose-600',
        date: '22/02/2025',
        time: '08:45',
        gmv: 180000,
        cashbackRate: 15.0,
        cashbackAmount: 27000,
        status: 'CONFIRMED',
        statusText: 'Đã duyệt tiền',
        statusBadgeClass: 'bg-emerald-100 text-emerald-800',
        dotColor: 'bg-emerald-600',
      },
      {
        id: 'ord_6',
        orderCode: '#LUV-95112-LZ',
        storeName: 'Lazada Mall',
        storeIcon: 'shopping_cart',
        storeBg: 'bg-indigo-500/10',
        storeColor: 'text-indigo-600',
        date: '16/02/2025',
        time: '19:20',
        gmv: 980000,
        cashbackRate: 10.0,
        cashbackAmount: 98000,
        status: 'PAID',
        statusText: 'Đã rút về thẻ',
        statusBadgeClass: 'bg-slate-100 text-slate-700',
        dotColor: 'bg-slate-400',
      },
    ];

    // If real transactions exist in database, merge them at the top
    if (transactions && transactions.length > 0) {
      const realItems: OrderDisplayItem[] = transactions.map((t) => {
        let statusBadgeClass = 'bg-orange-100 text-orange-800';
        let statusText = 'Đang chờ duyệt';
        let dotColor = 'bg-orange-600';

        if (t.status === 'CONFIRMED' || t.status === 'AVAILABLE') {
          statusBadgeClass = 'bg-emerald-100 text-emerald-800';
          statusText = 'Đã duyệt tiền';
          dotColor = 'bg-emerald-600';
        } else if (t.status === 'PAID') {
          statusBadgeClass = 'bg-slate-100 text-slate-700';
          statusText = 'Đã rút về thẻ';
          dotColor = 'bg-slate-400';
        } else if (t.status === 'REVERSED') {
          statusBadgeClass = 'bg-rose-100 text-rose-800';
          statusText = 'Đã đảo hoàn trả';
          dotColor = 'bg-rose-600';
        }

        return {
          id: t._id,
          orderCode: `#${t.orderId || 'LUV-' + t._id.slice(-5).toUpperCase()}`,
          storeName: t.merchantName || 'Shopee Mall',
          storeIcon: 'storefront',
          storeBg: 'bg-blue-500/10',
          storeColor: 'text-blue-600',
          date: new Date(t.createdAt).toLocaleDateString('vi-VN'),
          time: new Date(t.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
          gmv: t.gmv || 1000000,
          cashbackRate: Math.round((t.cashbackRate || 0.1) * 100),
          cashbackAmount: t.cashbackAmount || 100000,
          status: (t.status as any) || 'CONFIRMED',
          statusText,
          statusBadgeClass,
          dotColor,
          paymentLabel: t.paymentLabel || 'Thanh toán luôn (VietQR 24/7)',
        };
      });

      return [...realItems, ...list];
    }

    return list;
  }, [transactions]);

  // Filtered orders based on selected tab
  const filteredOrders = useMemo(() => {
    if (orderFilter === 'all') return allOrders;
    if (orderFilter === 'pending') return allOrders.filter((o) => o.status === 'PENDING');
    if (orderFilter === 'confirmed') return allOrders.filter((o) => o.status === 'CONFIRMED');
    if (orderFilter === 'paid') return allOrders.filter((o) => o.status === 'PAID');
    return allOrders;
  }, [allOrders, orderFilter]);

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (withdrawAmount > availableBalance) {
      showToast('Số dư khả dụng không đủ để thực hiện giao dịch này.');
      return;
    }
    if (withdrawAmount < 50000) {
      showToast('Hạn mức rút tiền tối thiểu là 50.000 VNĐ.');
      return;
    }

    setIsSubmittingWithdraw(true);
    try {
      const res = await fetch('/api/v1/payouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: withdrawAmount,
          bankName,
          accountNumber,
          accountName,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Lỗi khi gửi yêu cầu rút tiền');
      }

      setShowWithdrawModal(false);
      showToast('Yêu cầu rút tiền thành công! Tiền sẽ về tài khoản ngân hàng trong 3-5 phút.');
      onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Lỗi xử lý yêu cầu.');
    } finally {
      setIsSubmittingWithdraw(false);
    }
  };

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupOrderCode.trim()) {
      showToast('Vui lòng nhập mã đơn hàng của bạn.');
      return;
    }
    setShowLookupModal(false);
    setLookupOrderCode('');
    setLookupNote('');
    showToast(`Hệ thống đã tiếp nhận đối soát đơn hàng ${lookupOrderCode}. Kết quả sẽ có trong 24h!`);
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    showToast(`Đã sao chép ${label}!`);
  };

  return (
    <div className="w-full bg-[#f9f9ff] font-body-md text-slate-800 antialiased min-h-screen flex flex-col pb-20">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-bottom-5">
          <span className="material-symbols-outlined text-emerald-400 text-[20px]">check_circle</span>
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Top Profile Welcome & Quick Stats Bar */}
      <section className="w-full bg-gradient-to-b from-blue-100/60 via-blue-50/40 to-[#f9f9ff] pb-8 pt-6 border-b border-slate-200/60">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                className="w-16 h-16 rounded-full object-cover shadow-md border-2 border-white ring-2 ring-blue-100"
                alt="Portrait of modern Asian professional user"
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80"
                onError={handleImageError}
              />
              <div className="absolute -bottom-1 -right-1 bg-emerald-600 text-white rounded-full p-1 shadow-xs flex items-center justify-center ring-2 ring-white">
                <span className="material-symbols-outlined text-[14px]">verified</span>
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  Chào bạn, {user?.fullName || 'Minh Trí'}
                </h1>
                <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2.5 py-0.5 rounded-full border border-blue-200">
                  Hội viên VIP Gold
                </span>
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                <span className="material-symbols-outlined text-[16px] text-emerald-600">check_circle</span>
                Tài khoản đã định danh eKYC &amp; liên kết Vietcombank (***8921)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <button
              onClick={() => setShowWithdrawModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-md flex items-center gap-2 transition-all transform hover:-translate-y-0.5 cursor-pointer"
              id="open-withdraw-btn"
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">payments</span>
              Rút tiền về ngân hàng
            </button>
            <button
              onClick={() => setShowHistoryModal(true)}
              className="bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold px-3.5 py-2.5 rounded-xl shadow-xs border border-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
              type="button"
            >
              <span className="material-symbols-outlined text-[18px] text-slate-400">history</span>
              Nhật ký rút
            </button>
            <button
              onClick={() => {
                eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'financial-model');
              }}
              className="bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-bold px-3.5 py-2.5 rounded-xl shadow-xs border border-blue-200 flex items-center gap-1.5 transition-colors cursor-pointer"
              type="button"
              title="Xem mô hình phân bổ dòng tiền & quy trình đối soát V1.0"
            >
              <span className="material-symbols-outlined text-[18px] text-blue-600">account_tree</span>
              Mô hình dòng tiền
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 w-full -mt-2 pb-16 flex flex-col gap-6">
        {/* 4 Overview Balance Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Khả dụng */}
          <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200 relative overflow-hidden flex flex-col justify-between group hover:shadow-md transition-shadow">
            <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-blue-500/5 rounded-full pointer-events-none group-hover:scale-110 transition-transform"></div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Số dư khả dụng
                </span>
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">account_balance_wallet</span>
                </div>
              </div>
              <div className="text-2xl font-black text-blue-600">
                {new Intl.NumberFormat('vi-VN').format(availableBalance)}{' '}
                <span className="text-lg">₫</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Sẵn sàng chuyển về thẻ hoặc đổi quà</p>
            </div>
            <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setShowWithdrawModal(true)}
                className="text-blue-600 hover:text-blue-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                id="quick-withdraw"
              >
                Rút ngay
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                Miễn phí rút
              </span>
            </div>
          </div>

          {/* Card 2: Chờ đối tác duyệt */}
          <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200 relative overflow-hidden flex flex-col justify-between group hover:shadow-md transition-shadow">
            <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-orange-500/5 rounded-full pointer-events-none group-hover:scale-110 transition-transform"></div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Chờ duyệt hoàn tiền
                </span>
                <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">hourglass_top</span>
                </div>
              </div>
              <div className="text-2xl font-black text-orange-600">
                {new Intl.NumberFormat('vi-VN').format(balances?.pendingCashback ?? 480000)}{' '}
                <span className="text-lg">₫</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Dự kiến duyệt sau 15–30 ngày từ Shopee, Tiki</p>
            </div>
            <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">5 đơn đang đối soát</span>
              <span
                className="material-symbols-outlined text-slate-400 text-[18px] cursor-pointer hover:text-slate-600"
                title="Tiền hoàn tạm giữ theo chính sách đổi trả của sàn"
              >
                info
              </span>
            </div>
          </div>

          {/* Card 3: Tích lũy trọn đời */}
          <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200 relative overflow-hidden flex flex-col justify-between group hover:shadow-md transition-shadow">
            <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-emerald-500/5 rounded-full pointer-events-none group-hover:scale-110 transition-transform"></div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Tiết kiệm trọn đời
                </span>
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">savings</span>
                </div>
              </div>
              <div className="text-2xl font-black text-emerald-600">
                8.650.000 <span className="text-lg">₫</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Tích lũy từ 48 giao dịch thành công</p>
            </div>
            <div className="mt-4 pt-2 border-t border-slate-100 flex items-center gap-1.5 text-emerald-600 text-[11px] font-bold">
              <span className="material-symbols-outlined text-[16px]">trending_up</span>
              <span>Tăng 34% so với tháng trước</span>
            </div>
          </div>

          {/* Card 4: Hoa hồng giới thiệu */}
          <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200 relative overflow-hidden flex flex-col justify-between group hover:shadow-md transition-shadow">
            <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-blue-100/30 rounded-full pointer-events-none group-hover:scale-110 transition-transform"></div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Hoa hồng giới thiệu
                </span>
                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">diversity_3</span>
                </div>
              </div>
              <div className="text-2xl font-black text-slate-900">
                {new Intl.NumberFormat('vi-VN').format(
                  balances ? balances.referralAvailable + balances.referralPending : 620000
                )}{' '}
                <span className="text-lg">₫</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Thu nhập thụ động từ 12 bạn bè mời</p>
            </div>
            <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => {
                  const el = document.getElementById('referral-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                  else if (onOpenReferral) onOpenReferral();
                }}
                className="text-blue-600 hover:text-blue-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                Chi tiết &amp; Mời thêm
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </button>
              <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                10% trọn đời
              </span>
            </div>
          </div>
        </section>

        {/* Quick Action Pills Row */}
        <section className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-bold text-slate-900">Thao tác nhanh tiện ích</span>
            <span className="text-xs text-slate-400">Hỗ trợ 24/7 tức thì</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* Action 1 */}
            <button
              onClick={() => setShowWithdrawModal(true)}
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-blue-50/60 transition-colors text-left group border border-slate-150 cursor-pointer"
              type="button"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[20px]">account_balance</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-900">Rút về ngân hàng</span>
                <span className="text-[11px] text-slate-500">Xử lý tự động 30s</span>
              </div>
            </button>

            {/* Action 2 */}
            <button
              onClick={() => setShowVoucherModal(true)}
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-orange-50/60 transition-colors text-left group border border-slate-150 cursor-pointer"
              type="button"
            >
              <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[20px]">confirmation_number</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-900">Đổi Voucher / Thẻ</span>
                <span className="text-[11px] text-slate-500">Thêm ưu đãi +5%</span>
              </div>
            </button>

            {/* Action 3 */}
            <button
              onClick={() => setShowLinkedBankModal(true)}
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-emerald-50/60 transition-colors text-left group border border-slate-150 cursor-pointer"
              type="button"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[20px]">credit_card</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-900">Liên kết tài khoản</span>
                <span className="text-[11px] text-slate-500">Quản lý thẻ nhận tiền</span>
              </div>
            </button>

            {/* Action 4 */}
            <button
              onClick={() => setShowLookupModal(true)}
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-purple-50/60 transition-colors text-left group border border-slate-150 cursor-pointer"
              type="button"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-800 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[20px]">receipt_long</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-900">Tra cứu đơn hàng</span>
                <span className="text-[11px] text-slate-500">Khiếu nại chưa hoàn tiền</span>
              </div>
            </button>
          </div>
        </section>

        {/* Analytics & Activity Breakdown Bento Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 6-Month Savings Trend Chart (2 Cols) */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-xs border border-slate-200 flex flex-col justify-between">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-black text-slate-900">Đà tăng trưởng hoàn tiền</h3>
                  <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full">
                    +42.8% YoY
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">Biểu đồ tổng tiền hoàn tích lũy trong 6 tháng gần nhất</p>
              </div>

              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start sm:self-auto text-xs font-bold">
                <button
                  onClick={() => setChartRange('6m')}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    chartRange === '6m' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  6 tháng
                </button>
                <button
                  onClick={() => setChartRange('1y')}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    chartRange === '1y' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  1 năm
                </button>
                <button
                  onClick={() => setChartRange('all')}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    chartRange === 'all' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tất cả
                </button>
              </div>
            </div>

            {/* Inline SVG Visualization Chart */}
            <div className="relative w-full h-64 pt-4">
              <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 600 200">
                <defs>
                  <linearGradient id="luvioGraphGrad" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#0050cb" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#0050cb" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {/* Grid Lines */}
                <line stroke="#dee8ff" strokeDasharray="4 4" strokeWidth="1" x1="0" x2="600" y1="40" y2="40" />
                <line stroke="#dee8ff" strokeDasharray="4 4" strokeWidth="1" x1="0" x2="600" y1="90" y2="90" />
                <line stroke="#dee8ff" strokeDasharray="4 4" strokeWidth="1" x1="0" x2="600" y1="140" y2="140" />
                <line stroke="#dee8ff" strokeWidth="1" x1="0" x2="600" y1="190" y2="190" />
                {/* Area Fill */}
                <polygon fill="url(#luvioGraphGrad)" points="20,170 120,140 220,120 320,85 420,60 560,25 560,190 20,190" />
                {/* Trend Line */}
                <polyline
                  fill="none"
                  points="20,170 120,140 220,120 320,85 420,60 560,25"
                  stroke="#0050cb"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                />
                {/* Points */}
                <circle className="hover:r-6 transition-all" cx="20" cy="170" fill="#0050cb" r="4" />
                <circle className="hover:r-6 transition-all" cx="120" cy="140" fill="#0050cb" r="4" />
                <circle className="hover:r-6 transition-all" cx="220" cy="120" fill="#0050cb" r="4" />
                <circle className="hover:r-6 transition-all" cx="320" cy="85" fill="#0050cb" r="4" />
                <circle className="hover:r-6 transition-all" cx="420" cy="60" fill="#0050cb" r="4" />
                <circle className="cursor-pointer" cx="560" cy="25" fill="#0050cb" r="6" stroke="#ffffff" strokeWidth="2" />
              </svg>

              {/* Floating Data Badge on Peak */}
              <div className="absolute top-2 right-4 bg-blue-600 text-white px-3 py-1.5 rounded-xl shadow-md text-xs font-bold flex items-center gap-1.5 animate-pulse">
                <span className="material-symbols-outlined text-[16px]">verified</span>
                Tháng này: +1.850.000₫
              </div>
            </div>

            {/* Month X-Labels */}
            <div className="flex justify-between items-center text-slate-500 text-xs mt-2 px-3">
              <span>Tháng 10</span>
              <span>Tháng 11</span>
              <span>Tháng 12</span>
              <span>Tháng 01</span>
              <span>Tháng 02</span>
              <span className="text-blue-600 font-extrabold">Tháng 03 (Nay)</span>
            </div>

            <div className="mt-4 pt-3 bg-slate-50 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 border border-slate-150 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                <span className="text-slate-700">
                  Trung bình mỗi tháng tiết kiệm: <strong>1.440.000 ₫</strong>
                </span>
              </div>
              <span className="text-emerald-700 font-bold">Tỉ lệ hoàn nhận thành công 98.4%</span>
            </div>
          </div>

          {/* Category Distribution & Partner Highlight (1 Col) */}
          <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-lg font-black text-slate-900">Cơ cấu ngành hàng</h3>
                <span className="material-symbols-outlined text-slate-400 text-[20px]">pie_chart</span>
              </div>
              <p className="text-xs text-slate-500 mb-5">Tỷ trọng tiền hoàn thu về nhiều nhất</p>

              {/* Distribution Breakdown Items */}
              <div className="flex flex-col gap-3.5 text-xs">
                <div>
                  <div className="flex justify-between font-bold mb-1">
                    <span className="flex items-center gap-2 text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span> Sàn TMĐT (Shopee, Tiki)
                    </span>
                    <span className="text-slate-900 font-extrabold">52%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: '52%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold mb-1">
                    <span className="flex items-center gap-2 text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span> Du lịch &amp; Vé máy bay (Agoda)
                    </span>
                    <span className="text-slate-900 font-extrabold">28%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="bg-orange-500 h-2 rounded-full" style={{ width: '28%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold mb-1">
                    <span className="flex items-center gap-2 text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span> Đặt đồ ăn &amp; Di chuyển (Grab)
                    </span>
                    <span className="text-slate-900 font-extrabold">14%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="bg-emerald-600 h-2 rounded-full" style={{ width: '14%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold mb-1">
                    <span className="flex items-center gap-2 text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span> Công nghệ &amp; Khác
                    </span>
                    <span className="text-slate-900 font-extrabold">6%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="bg-slate-400 h-2 rounded-full" style={{ width: '6%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 p-3.5 bg-blue-50/70 rounded-2xl flex items-center gap-3 border border-blue-150">
              <img
                className="w-12 h-12 rounded-xl object-cover shrink-0 shadow-xs"
                alt="Cash discount voucher"
                src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=300&q=80"
                onError={handleImageError}
              />
              <div className="flex flex-col">
                <span className="text-xs text-blue-700 font-black">Săn hoàn tiền 30% hôm nay!</span>
                <span className="text-[11px] text-slate-500">Thương hiệu điện tử chính hãng tại Lazada.</span>
              </div>
            </div>
          </div>
        </section>

        {/* Recent Orders & Cashback Status Table */}
        <section className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
          {/* Section Header & Filter Toolbar */}
          <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/60 border-b border-slate-150">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-slate-900">
                  Lịch sử đơn hàng &amp; Trạng thái hoàn tiền
                </h2>
                <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {allOrders.length} đơn
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Thời gian cập nhật gần nhất: 10 phút trước</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Filter Tabs */}
              <div className="flex items-center bg-white rounded-xl p-1 shadow-xs border border-slate-200 text-xs font-bold">
                <button
                  onClick={() => setOrderFilter('all')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    orderFilter === 'all'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tất cả
                </button>
                <button
                  onClick={() => setOrderFilter('pending')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    orderFilter === 'pending'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Đang chờ
                </button>
                <button
                  onClick={() => setOrderFilter('confirmed')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    orderFilter === 'confirmed'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Đã duyệt
                </button>
                <button
                  onClick={() => setOrderFilter('paid')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    orderFilter === 'paid'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Đã rút
                </button>
              </div>

              {/* Report Issue Button */}
              <button
                onClick={() => setShowLookupModal(true)}
                className="bg-orange-100 hover:bg-orange-200 text-orange-900 font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                id="btn-report-issue"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">report_problem</span>
                Báo sự cố &gt;48h
              </button>
            </div>
          </div>

          {/* Orders Data Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider border-b border-slate-150">
                  <th className="py-3.5 px-6">Mã đơn &amp; Cửa hàng</th>
                  <th className="py-3.5 px-6">Ngày mua</th>
                  <th className="py-3.5 px-6">Giá trị đơn</th>
                  <th className="py-3.5 px-6">% Hoàn</th>
                  <th className="py-3.5 px-6">Tiền hoàn ước tính</th>
                  <th className="py-3.5 px-6">Trạng thái</th>
                  <th className="py-3.5 px-6 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl ${order.storeBg} flex items-center justify-center font-bold ${order.storeColor} shrink-0`}
                        >
                          <span className="material-symbols-outlined text-[20px]">{order.storeIcon}</span>
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1 text-sm">
                            <span>{order.storeName}</span>
                            <span className="material-symbols-outlined text-[14px] text-emerald-600">check</span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[11px] text-slate-400 font-mono">{order.orderCode}</span>
                            {order.paymentLabel && (
                              <span className="text-[9px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.2 rounded">
                                {order.paymentLabel.split('(')[0].trim()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      <div>{order.date}</div>
                      <span className="text-[11px] text-slate-400">{order.time}</span>
                    </td>
                    <td className="py-4 px-6 font-bold text-slate-900">{formatVND(order.gmv)}</td>
                    <td className="py-4 px-6">
                      <span className="bg-blue-50 text-blue-700 font-extrabold px-2 py-0.5 rounded-full border border-blue-200">
                        {order.cashbackRate}%
                      </span>
                    </td>
                    <td className="py-4 px-6 font-bold text-sm text-emerald-700">
                      +{formatVND(order.cashbackAmount)}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${order.statusBadgeClass}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${order.dotColor}`}></span>
                        {order.statusText}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() =>
                          showToast(
                            `Chi tiết đơn ${order.orderCode} tại ${order.storeName}: Đã ghi nhận đúng mã tracking!`
                          )
                        }
                        className="text-blue-600 hover:text-blue-800 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Xem chi tiết đơn"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[18px]">visibility</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table Footer Pagination & Note */}
          <div className="p-4 bg-slate-50/60 border-t border-slate-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-emerald-600">verified_user</span>
              <span>Hệ thống đối soát đơn hàng hoàn tiền tự động 6 tiếng/lần.</span>
            </div>
            <div className="flex items-center gap-1 self-end sm:self-auto font-bold">
              <button
                disabled={tablePage === 1}
                onClick={() => setTablePage(Math.max(1, tablePage - 1))}
                className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-800 flex items-center justify-center hover:bg-slate-100 transition-colors disabled:opacity-40 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              </button>
              <span className="px-3 py-1 bg-blue-600 text-white rounded-lg">{tablePage}</span>
              <button
                onClick={() => setTablePage(2)}
                className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-800 flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer"
              >
                2
              </button>
              <button
                onClick={() => setTablePage(3)}
                className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-800 flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer"
              >
                3
              </button>
              <button
                onClick={() => setTablePage(Math.min(3, tablePage + 1))}
                className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-800 flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
            </div>
          </div>
        </section>

        {/* Referral Program Section (Giới thiệu bạn bè nhận hoa hồng trọn đời) */}
        <section
          className="bg-gradient-to-br from-white via-blue-50/40 to-blue-100/30 rounded-3xl p-6 sm:p-8 shadow-xs border border-blue-200 relative overflow-hidden"
          id="referral-section"
        >
          <div className="absolute -right-16 -top-16 w-64 h-64 bg-blue-500/5 rounded-full pointer-events-none"></div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            {/* Left details (7 cols) */}
            <div className="lg:col-span-7 flex flex-col gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="bg-orange-100 text-orange-800 text-xs px-3 py-1 rounded-full uppercase tracking-wider font-extrabold border border-orange-200">
                  Chương trình Affiliate Luvio
                </span>
                <span className="text-xs text-emerald-700 font-extrabold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">all_inclusive</span> Hoa hồng trọn đời
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                Mời bạn bè mua sắm, nhận ngay <span className="text-blue-600">10% hoa hồng</span> không giới hạn
              </h2>

              <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
                Mỗi khi bạn bè hoàn thành đơn hàng và nhận tiền hoàn thành công, bạn sẽ nhận được ngay 10% trích xuất từ tiền hoàn của họ vĩnh viễn. Càng mời nhiều, thu nhập thụ động càng cao!
              </p>

              {/* Referral Stats Highlights */}
              <div className="grid grid-cols-3 gap-3 py-1 my-1 max-w-lg">
                <div className="bg-white p-3 rounded-2xl shadow-xs border border-slate-150 text-center">
                  <span className="text-xl font-black text-blue-600">12</span>
                  <p className="text-[11px] text-slate-500 font-medium">Bạn bè đã mời</p>
                </div>
                <div className="bg-white p-3 rounded-2xl shadow-xs border border-slate-150 text-center">
                  <span className="text-xl font-black text-emerald-600">620.000₫</span>
                  <p className="text-[11px] text-slate-500 font-medium">Hoa hồng nhận</p>
                </div>
                <div className="bg-white p-3 rounded-2xl shadow-xs border border-slate-150 text-center">
                  <span className="text-xl font-black text-orange-600">10%</span>
                  <p className="text-[11px] text-slate-500 font-medium">Tỷ lệ thưởng</p>
                </div>
              </div>

              {/* Code Box & Copy Link Widget */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-xl mt-2">
                <div className="flex-1 bg-white rounded-2xl p-2.5 px-4 shadow-xs border border-slate-200 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">
                      Mã giới thiệu của bạn
                    </span>
                    <span
                      className="text-base text-blue-600 font-black font-mono tracking-wider"
                      id="referral-code-txt"
                    >
                      {user?.referralCode || 'LUVIO-BANBE88'}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(user?.referralCode || 'LUVIO-BANBE88', 'mã giới thiệu')}
                    className="bg-slate-100 hover:bg-slate-200 text-blue-700 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 transition-colors cursor-pointer"
                    id="copy-code-btn"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[16px]">content_copy</span>
                    Sao chép mã
                  </button>
                </div>

                <button
                  onClick={() =>
                    handleCopy(
                      `https://luvio.deepcode.vn/invite/${user?.referralCode || 'LUVIO-BANBE88'}`,
                      'liên kết giới thiệu'
                    )
                  }
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-5 py-3 rounded-2xl shadow-md flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5 shrink-0 cursor-pointer"
                  id="copy-link-btn"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[18px]">share</span>
                  Sao chép link 1 chạm
                </button>
              </div>

              {/* Quick Share Channels */}
              <div className="flex items-center gap-2 pt-2 text-xs flex-wrap">
                <span className="text-slate-500 font-medium">Chia sẻ nhanh:</span>
                <button
                  onClick={() => showToast('Đang kết nối chia sẻ qua Facebook...')}
                  className="bg-[#1877F2] text-white hover:opacity-90 text-[11px] font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 shadow-xs transition-opacity cursor-pointer"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[16px]">thumb_up</span> Facebook
                </button>
                <button
                  onClick={() => showToast('Đang kết nối chia sẻ qua Zalo...')}
                  className="bg-[#0068FF] text-white hover:opacity-90 text-[11px] font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 shadow-xs transition-opacity cursor-pointer"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[16px]">chat</span> Zalo
                </button>
                <button
                  onClick={() => showToast('Đang kết nối chia sẻ qua Telegram...')}
                  className="bg-[#229ED9] text-white hover:opacity-90 text-[11px] font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 shadow-xs transition-opacity cursor-pointer"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[16px]">send</span> Telegram
                </button>
              </div>
            </div>

            {/* Right Visual Showcase (5 cols) */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-sm rounded-3xl overflow-hidden shadow-xl bg-white p-2 border border-slate-200">
                <img
                  className="w-full h-80 object-cover rounded-2xl"
                  alt="A group of young Vietnamese friends happily laughing together"
                  src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80"
                  onError={handleImageError}
                />
                {/* Overlaid Live Commission Pill */}
                <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-lg border border-slate-200 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                    <span className="material-symbols-outlined text-[20px]">attach_money</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold text-slate-900 truncate">Ngọc Anh vừa nhận hoàn tiền</span>
                    <span className="text-[11px] text-emerald-700 font-extrabold truncate">
                      +18.500₫ hoa hồng chuyển về ví bạn
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Withdrawal Modal (Rút tiền về tài khoản ngân hàng) */}
      {showWithdrawModal && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowWithdrawModal(false);
          }}
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative border border-slate-100 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-blue-600 text-[24px]">account_balance</span>
                <h3 className="text-lg font-black text-slate-900">Rút tiền về tài khoản</h3>
              </div>
              <button
                onClick={() => setShowWithdrawModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                type="button"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleWithdrawSubmit} className="flex flex-col gap-4">
              <div className="bg-blue-50/70 p-4 rounded-2xl border border-blue-150">
                <span className="text-xs text-slate-500">Số dư khả dụng sẵn sàng rút</span>
                <div className="text-2xl font-black text-blue-600">
                  {new Intl.NumberFormat('vi-VN').format(availableBalance)} ₫
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-700">Ngân hàng thụ hưởng</label>
                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
                      VCB
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-900">{bankName}</span>
                      <span className="text-[11px] text-slate-500">
                        {accountName} - ***{accountNumber.slice(-4)}
                      </span>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-emerald-600 text-[20px]">check_circle</span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-700">Số tiền cần rút (VNĐ)</label>
                <div className="relative">
                  <input
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-black text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
                    min={50000}
                    max={availableBalance}
                    step={10000}
                    type="number"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                  />
                  <button
                    type="button"
                    onClick={() => setWithdrawAmount(availableBalance)}
                    className="absolute right-2 top-2 text-blue-600 font-bold text-xs bg-white px-3 py-1.5 rounded-xl shadow-xs border border-slate-200 hover:bg-slate-50 cursor-pointer"
                  >
                    Rút tất cả
                  </button>
                </div>
                <span className="text-[11px] text-slate-400">
                  Tối thiểu: 50.000 ₫ | Miễn 100% phí chuyển khoản
                </span>
              </div>

              <button
                disabled={isSubmittingWithdraw}
                type="submit"
                className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-3.5 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmittingWithdraw ? (
                  <span>Đang xử lý...</span>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">verified</span>
                    Xác nhận yêu cầu rút tiền
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Order Lookup / Khiếu nại Modal */}
      {showLookupModal && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowLookupModal(false);
          }}
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative border border-slate-100 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-purple-600 text-[24px]">receipt_long</span>
                <h3 className="text-lg font-black text-slate-900">Tra cứu &amp; Khiếu nại đơn hàng</h3>
              </div>
              <button
                onClick={() => setShowLookupModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                type="button"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleLookupSubmit} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-700">Sàn / Đối tác mua sắm</label>
                <select
                  value={lookupStore}
                  onChange={(e) => setLookupStore(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-slate-900 font-semibold focus:outline-hidden"
                >
                  <option value="Shopee">Shopee Việt Nam</option>
                  <option value="Lazada">Lazada Mall</option>
                  <option value="Tiki">Tiki Official</option>
                  <option value="Agoda">Agoda Travel</option>
                  <option value="Grab">GrabFood / GrabCar</option>
                  <option value="Highlands">Highlands Coffee</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-700">Mã đơn hàng đối tác (Order ID)</label>
                <input
                  type="text"
                  placeholder="Ví dụ: 240315SP89912..."
                  value={lookupOrderCode}
                  onChange={(e) => setLookupOrderCode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-slate-900 font-mono font-bold focus:outline-hidden"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-700">Ghi chú hoặc liên kết đơn</label>
                <textarea
                  rows={3}
                  placeholder="Mô tả tình trạng chưa thấy đơn hoàn tiền sau 48h..."
                  value={lookupNote}
                  onChange={(e) => setLookupNote(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-slate-900 focus:outline-hidden"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-2 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">search</span>
                Gửi yêu cầu tra cứu đối soát
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Withdrawal Log / History Modal */}
      {showHistoryModal && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowHistoryModal(false);
          }}
        >
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-slate-100 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-slate-700 text-[24px]">history</span>
                <h3 className="text-lg font-black text-slate-900">Nhật ký rút tiền về ngân hàng</h3>
              </div>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                type="button"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-3 max-h-96 overflow-y-auto text-xs">
              {payouts && payouts.length > 0 ? (
                payouts.map((p) => (
                  <div
                    key={p._id}
                    className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-slate-900 text-sm">
                        {new Intl.NumberFormat('vi-VN').format(p.amount)} ₫
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {p.bankName} - {p.accountNumber} ({p.accountName})
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {new Date(p.requestedAt || Date.now()).toLocaleString('vi-VN')}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        p.status === 'PAID'
                          ? 'bg-emerald-100 text-emerald-800'
                          : p.status === 'PENDING' || p.status === 'PROCESSING'
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {p.status === 'PAID' ? 'Thành công' : p.status === 'PROCESSING' ? 'Đang chuyển' : p.status === 'PENDING' ? 'Đang duyệt' : 'Từ chối'}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-400">
                  <span className="material-symbols-outlined text-[40px] text-slate-300 mb-2">savings</span>
                  <p>Bạn chưa có yêu cầu rút tiền nào.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Voucher Modal */}
      {showVoucherModal && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowVoucherModal(false);
          }}
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-slate-100 text-center">
            <span className="material-symbols-outlined text-[48px] text-orange-600 mb-2">
              confirmation_number
            </span>
            <h3 className="text-lg font-black text-slate-900">Đổi Voucher Siêu Thị &amp; Thẻ Quà</h3>
            <p className="text-xs text-slate-500 mt-1 mb-6">
              Quy đổi số dư hoàn tiền Luvio sang voucher Grab, ShopeeFood, CGV với mức ưu đãi thêm +5% giá trị.
            </p>
            <div className="space-y-2 text-left text-xs mb-6">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center">
                <span className="font-bold text-slate-800">E-Voucher GrabFood 100k</span>
                <span className="font-black text-orange-600">95.000₫ số dư</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center">
                <span className="font-bold text-slate-800">Thẻ GotIt Đa Năng 200k</span>
                <span className="font-black text-orange-600">190.000₫ số dư</span>
              </div>
            </div>
            <button
              onClick={() => {
                setShowVoucherModal(false);
                showToast('Hệ thống đổi voucher quà tặng đang chuẩn bị kết nối kho mã số!');
              }}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs py-3 rounded-2xl cursor-pointer"
            >
              Đồng ý
            </button>
          </div>
        </div>
      )}

      {/* Linked Bank Modal */}
      {showLinkedBankModal && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowLinkedBankModal(false);
          }}
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-slate-100 text-center">
            <span className="material-symbols-outlined text-[48px] text-emerald-600 mb-2">credit_card</span>
            <h3 className="text-lg font-black text-slate-900">Tài Khoản Ngân Hàng Liên Kết</h3>
            <p className="text-xs text-slate-500 mt-1 mb-6">
              Tài khoản nhận tiền tự động được mã hóa an toàn theo tiêu chuẩn PCI-DSS.
            </p>
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-left text-xs space-y-1 mb-6">
              <div className="text-slate-500">Ngân hàng:</div>
              <div className="font-black text-slate-900 text-sm">{bankName}</div>
              <div className="text-slate-500 mt-2">Số tài khoản:</div>
              <div className="font-mono font-bold text-slate-900">{accountNumber}</div>
              <div className="text-slate-500 mt-2">Chủ tài khoản:</div>
              <div className="font-bold text-slate-900">{accountName}</div>
            </div>
            <button
              onClick={() => {
                setShowLinkedBankModal(false);
                showToast('Thông tin tài khoản ngân hàng đã được xác minh chính chủ!');
              }}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-2xl cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
