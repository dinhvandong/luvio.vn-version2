import React, { useState } from 'react';
import { Order, OrderItem, StoreBranch } from '../../types/merchant';
import { 
  Terminal, 
  Send, 
  Check, 
  Copy, 
  RefreshCw, 
  CheckCircle2, 
  Coffee, 
  Sparkles, 
  Code, 
  ChevronDown, 
  ChevronUp, 
  Store, 
  DollarSign, 
  History,
  Zap
} from 'lucide-react';

interface WebhookSimulatorTabProps {
  branches: StoreBranch[];
  onTriggerOrder: (newOrder: Order) => void;
}

interface QuickScenario {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  amount: number;
  customerName: string;
  items: OrderItem[];
}

export const WebhookSimulatorTab: React.FC<WebhookSimulatorTabProps> = ({
  branches,
  onTriggerOrder,
}) => {
  // Pre-configured 1-click scenarios for instant testing
  const quickScenarios: QuickScenario[] = [
    {
      id: 'coffee_snack',
      title: 'Đơn Cà Phê Sáng',
      subtitle: 'Phin Sữa Đá + Bánh Mì',
      icon: '☕',
      amount: 80000,
      customerName: 'Nguyễn Văn Minh',
      items: [
        { sku: 'CF-SUA-DA-M', name: 'Phin Sữa Đá Size M', quantity: 1, price: 45000 },
        { sku: 'BANH-MI-GA', name: 'Bánh Mì Gà Xé', quantity: 1, price: 35000 },
      ],
    },
    {
      id: 'freeze_treat',
      title: 'Đơn Freeze Trà Chiều',
      subtitle: '2 Ly Freeze Trà Xanh',
      icon: '🧋',
      amount: 130000,
      customerName: 'Lê Thu Trang',
      items: [
        { sku: 'FREEZE-TRA-XANH', name: 'Freeze Trà Xanh Size M', quantity: 2, price: 65000 },
      ],
    },
    {
      id: 'team_meeting',
      title: 'Đơn Nhóm Họp Công Ty',
      subtitle: 'Combo 4 Món Cao Cấp',
      icon: '👥',
      amount: 245000,
      customerName: 'Trần Hoàng Bách',
      items: [
        { sku: 'CF-SUA-DA-L', name: 'Phin Sữa Đá Size L', quantity: 2, price: 50000 },
        { sku: 'TRA-SEN-VANG', name: 'Trà Sen Vàng Size L', quantity: 1, price: 55000 },
        { sku: 'FREEZE-CHOCO', name: 'Freeze Sô-cô-la Size M', quantity: 1, price: 65000 },
        { sku: 'BANH-PHO-MAI', name: 'Bánh Phô Mai Cà Phê', quantity: 1, price: 25000 },
      ],
    },
  ];

  const [selectedBranchId, setSelectedBranchId] = useState(branches[0]?.id || 'STR-HL-001');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('coffee_snack');
  const [customAmount, setCustomAmount] = useState<number>(80000);
  const [customerName, setCustomerName] = useState<string>('Nguyễn Văn Minh');
  const [cashbackRate, setCashbackRate] = useState<number>(15);

  const [isSending, setIsSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showJsonDetails, setShowJsonDetails] = useState(false);

  // Recent simulated orders log in current session
  const [recentWebhookLogs, setRecentWebhookLogs] = useState<{
    orderId: string;
    branchName: string;
    amount: number;
    cashback: number;
    time: string;
  }[]>([]);

  // Active scenario data
  const currentScenario = quickScenarios.find(s => s.id === selectedScenarioId) || quickScenarios[0];
  const selectedBranch = branches.find(b => b.id === selectedBranchId) || branches[0];

  const formatVnd = (val: number) => new Intl.NumberFormat('vi-VN').format(val) + '₫';

  // Apply scenario
  const handleSelectScenario = (sc: QuickScenario) => {
    setSelectedScenarioId(sc.id);
    setCustomAmount(sc.amount);
    setCustomerName(sc.customerName);
  };

  const cashbackAmount = Math.min(Math.round((customAmount * cashbackRate) / 100), 50000);
  const cpaFee = Math.round((customAmount * 18) / 100);

  const generatedOrderId = `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(10000 + Math.random() * 90000)}`;

  // JSON payload structure according to SOP Section 9.2
  const webhookPayload = {
    event: "order.completed",
    partner_id: "partner_highlands_vn",
    store_id: selectedBranch?.id || "STR-HL-001",
    order_id: generatedOrderId,
    currency: "VND",
    gmv: customAmount,
    net_amount: customAmount,
    discount_amount: 0,
    timestamp: new Date().toISOString(),
    branch_name: selectedBranch?.name || "Highlands Coffee",
    cashier_id: "pos_cashier_01",
    cashback_rate: cashbackRate,
    cashback_amount: cashbackAmount,
    cpa_rate: 18,
    cpa_fee: cpaFee,
    items: currentScenario.items,
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(webhookPayload, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Trigger test webhook
  const handleSendWebhook = () => {
    setIsSending(true);

    setTimeout(() => {
      const newOrder: Order = {
        id: generatedOrderId,
        customerName: customerName || 'Khách quét mã Luvio',
        customerPhone: '098****789',
        clickId: `clk_${Math.random().toString(36).substring(2, 9)}`,
        storeId: selectedBranch?.id || 'STR-HL-001',
        branchName: selectedBranch?.name || 'Highlands Coffee',
        cashierId: 'pos_cashier_01',
        timestamp: new Date().toISOString(),
        gmv: customAmount,
        netAmount: customAmount,
        discountAmount: 0,
        cashbackRate: cashbackRate,
        cashbackAmount: cashbackAmount,
        cpaRate: 18,
        cpaFee: cpaFee,
        status: 'CONFIRMED',
        method: 'WEBHOOK_API',
        items: currentScenario.items,
        fraudCheck: {
          geoFencePassed: true,
          deviceFingerprintScore: 99,
          isSuspicious: false,
        },
      };

      onTriggerOrder(newOrder);

      // Append to recent logs
      setRecentWebhookLogs(prev => [
        {
          orderId: generatedOrderId,
          branchName: selectedBranch?.name.replace('Highlands Coffee - ', '') || 'Chi nhánh',
          amount: customAmount,
          cashback: cashbackAmount,
          time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        },
        ...prev.slice(0, 4)
      ]);

      setIsSending(false);
    }, 450);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 1. Header giải thích ngắn gọn */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <Zap className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Môi Trường Thử Nghiệm Sandbox
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            Giả Lập Webhook Đơn Hàng (1 Chạm)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Mô phỏng máy POS tại quầy gửi thông báo thanh toán thành công về hệ thống Luvio để hoàn tiền ngay cho khách.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-mono bg-slate-100 text-slate-700 px-2.5 py-1 rounded border border-slate-200">
            POST /api/v1/orders/postback
          </span>
        </div>
      </div>

      {/* 2. Khối Thao Tác Nhanh (Main Action Card) */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
        {/* Bước 1: Chọn kịch bản mẫu nhanh */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
            1. Chọn Kịch Bản Đơn Hàng Thử Nghiệm
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {quickScenarios.map((sc) => {
              const isSelected = selectedScenarioId === sc.id;
              return (
                <button
                  key={sc.id}
                  onClick={() => handleSelectScenario(sc)}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">{sc.icon}</span>
                    <span className={`text-[11px] font-bold font-mono px-2 py-0.5 rounded ${
                      isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {formatVnd(sc.amount)}
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{sc.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{sc.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bước 2: Điểm bán phát sinh đơn & Số tiền */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-slate-500" />
              <span>Quầy POS Phát Sinh Đơn</span>
            </label>
            <select
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="w-full text-xs font-semibold py-2.5 px-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  📍 {b.name} ({b.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-slate-500" />
              <span>Giá Trị Đơn Hàng (GMV)</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="10000"
                value={customAmount}
                onChange={(e) => setCustomAmount(Number(e.target.value))}
                className="w-full text-xs font-mono font-bold py-2.5 px-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
              <span className="text-xs font-bold text-slate-500 shrink-0">VNĐ</span>
            </div>
          </div>
        </div>

        {/* Bước 3: Tóm tắt tính toán nhanh */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div>
            <span className="text-slate-500">Khách được hoàn tiền ({cashbackRate}%):</span>
            <strong className="text-emerald-700 font-mono font-bold text-sm ml-1.5">
              +{formatVnd(cashbackAmount)}
            </strong>
          </div>
          <div>
            <span className="text-slate-500">Phí CPA Luvio (18%):</span>
            <strong className="text-purple-700 font-mono font-bold text-sm ml-1.5">
              {formatVnd(cpaFee)}
            </strong>
          </div>
          <div>
            <span className="text-slate-500">Doanh thu quán nhận:</span>
            <strong className="text-slate-900 font-mono font-bold text-sm ml-1.5">
              {formatVnd(customAmount - cpaFee)}
            </strong>
          </div>
        </div>

        {/* Nút bấm Kích hoạt Bắn Đơn Ngay */}
        <div>
          <button
            onClick={handleSendWebhook}
            disabled={isSending || customAmount <= 0}
            className="w-full py-3.5 px-6 rounded-xl bg-slate-950 hover:bg-slate-900 active:bg-black text-white font-black text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50"
          >
            {isSending ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                <span>Đang xử lý Webhook tới Luvio Server...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4 text-emerald-400" />
                <span>Bắn Thử Webhook Đơn Hàng Ngay ({formatVnd(customAmount)})</span>
              </>
            )}
          </button>
          <p className="text-[11px] text-center text-slate-400 mt-2">
            Sau khi bấm, đơn hàng sẽ ngay lập tức được cộng vào Doanh thu GMV và xuất hiện tại sổ cái đơn hàng.
          </p>
        </div>
      </div>

      {/* 3. Lịch Sử Các Đơn Vừa Bắn Thử Nghiệm (Realtime Log) */}
      {recentWebhookLogs.length > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <History className="w-4 h-4 text-emerald-600" />
              <span>Đơn Vừa Giả Lập Thành Công ({recentWebhookLogs.length})</span>
            </h3>
            <span className="text-[11px] text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded">
              HTTP 200 OK
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {recentWebhookLogs.map((log) => (
              <div key={log.orderId} className="py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <div>
                    <div className="font-mono font-bold text-slate-900">{log.orderId}</div>
                    <div className="text-[10px] text-slate-400">{log.branchName} · {log.time}</div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-mono font-bold text-slate-900">{formatVnd(log.amount)}</div>
                  <div className="text-[10px] font-mono text-emerald-600">+{formatVnd(log.cashback)} hoàn ví</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Tùy Chọn Xem Chi Tiết JSON Payload Kỹ Thuật (Thu Gọn / Collapsible) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <button
          onClick={() => setShowJsonDetails(!showJsonDetails)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Code className="w-4 h-4 text-slate-500" />
            <span>Xem Chi Tiết Kỹ Thuật JSON Payload (Dành Cho Lập Trình Viên POS)</span>
          </div>
          {showJsonDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showJsonDetails && (
          <div className="p-4 bg-slate-950 text-slate-200 border-t border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-emerald-400">
                POST Content-Type: application/json
              </span>
              <button
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-300 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Đã sao chép' : 'Sao chép JSON'}</span>
              </button>
            </div>

            <pre className="p-3 rounded-xl bg-slate-900 text-emerald-300 font-mono text-[11px] overflow-x-auto max-h-60 leading-relaxed">
              {JSON.stringify(webhookPayload, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
