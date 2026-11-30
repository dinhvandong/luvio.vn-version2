import React, { useState, useId } from 'react';
import { Merchant, Transaction } from '../../types';

interface PartnerMFEProps {
  merchants?: Merchant[];
  transactions?: Transaction[];
  onOpenWebhookModal?: () => void;
  onNavigateHome?: () => void;
}

export const PartnerMFE: React.FC<PartnerMFEProps> = ({
  merchants = [],
  onOpenWebhookModal,
  onNavigateHome,
}) => {
  // Simulator state
  const [revenue, setRevenue] = useState<number>(500); // In Millions VNĐ
  const [cashbackRate, setCashbackRate] = useState<number>(8); // In percentage
  const chartGradientId = useId();

  // Accordion FAQ state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Form submission state
  const [formData, setFormData] = useState({
    businessName: '',
    taxCode: '',
    industry: '',
    businessAddress: '',
    contactName: '',
    position: '',
    representativeIdNumber: '',
    email: '',
    phone: '',
    website: '',
    models: {
      cpa: true,
      o2o: false,
      cobrand: false,
      evoucher: false,
    },
  });
  const [kybFiles, setKybFiles] = useState<{
    license?: { fileName: string; mimeType: string; contentBase64: string; sizeBytes: number };
    repIdFront?: { fileName: string; mimeType: string; contentBase64: string; sizeBytes: number };
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    partnerCode: string;
    businessName: string;
    status: string;
    submittedAt: string;
    docsUploadedCount: number;
  } | null>(null);

  // Application status lookup state
  const [lookupCode, setLookupCode] = useState('');
  const [lookupEmail, setLookupEmail] = useState('');
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<{
    partnerCode: string;
    businessName: string;
    status: string;
    registeredAt: string | null;
    approvedAt: string | null;
    rejectionReason: string | null;
    kybDocsCount: number;
    hasMerchantAccount: boolean;
    merchantAccountStatus: string | null;
    merchantLoginEmail: string | null;
  } | null>(null);

  // Download Media Kit notification
  const [showMediaKitToast, setShowMediaKitToast] = useState(false);

  // Simulator calculations
  const totalRevVND = revenue * 1000000;
  const avgOrderValue = 350000;
  const estimatedOrders = Math.round(totalRevVND / avgOrderValue);
  const estimatedNewUsers = Math.round(estimatedOrders * 0.72);
  const marketingCost = Math.round(totalRevVND * (cashbackRate / 100));
  const roiMultiplier = ((totalRevVND / (marketingCost || 1))).toFixed(1);

  const formatRevenueDisplay = (rev: number) => {
    if (rev >= 1000) {
      return (rev / 1000).toFixed(1).replace('.0', '') + ' Tỷ VNĐ';
    }
    return rev + ' Triệu VNĐ';
  };

  const handleAttachKybFile = async (
    slot: 'license' | 'repIdFront',
    file: File | undefined
  ) => {
    setSubmitError(null);
    if (!file) {
      setKybFiles((prev) => ({ ...prev, [slot]: undefined }));
      return;
    }
    const allowedMimes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMimes.includes(file.type)) {
      setSubmitError('Chỉ chấp nhận tệp định dạng PDF, JPG, PNG hoặc WEBP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setSubmitError('Kích thước tệp đính kèm không được vượt quá 5MB.');
      return;
    }
    const contentBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Không thể đọc tệp từ thiết bị.'));
      reader.readAsDataURL(file);
    });
    setKybFiles((prev) => ({
      ...prev,
      [slot]: {
        fileName: file.name,
        mimeType: file.type,
        contentBase64,
        sizeBytes: file.size,
      },
    }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const selectedModels: string[] = [];
      if (formData.models.cpa) selectedModels.push('CPA/CPS Online');
      if (formData.models.o2o) selectedModels.push('QR O2O Offline');
      if (formData.models.cobrand) selectedModels.push('Co-branding');
      if (formData.models.evoucher) selectedModels.push('E-Voucher');

      const documents: Array<{
        category: string;
        fileName: string;
        mimeType: string;
        contentBase64: string;
      }> = [];
      if (kybFiles.license) {
        documents.push({
          category: 'ENTERPRISE_BUSINESS_LICENSE',
          fileName: kybFiles.license.fileName,
          mimeType: kybFiles.license.mimeType,
          contentBase64: kybFiles.license.contentBase64,
        });
      }
      if (kybFiles.repIdFront) {
        documents.push({
          category: 'REP_ID_FRONT',
          fileName: kybFiles.repIdFront.fileName,
          mimeType: kybFiles.repIdFront.mimeType,
          contentBase64: kybFiles.repIdFront.contentBase64,
        });
      }

      const res = await fetch('/api/v1/partner-onboarding/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: formData.businessName,
          taxCode: formData.taxCode,
          industry: formData.industry,
          businessAddress: formData.businessAddress,
          contactName: formData.contactName,
          position: formData.position,
          representativeIdNumber: formData.representativeIdNumber,
          email: formData.email,
          phone: formData.phone,
          website: formData.website,
          models: selectedModels,
          documents,
        }),
      });

      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        throw new Error(payload?.error || 'Không thể gửi hồ sơ đăng ký đối tác.');
      }

      setSubmittedResult(payload.data);
      setLookupCode(payload.data.partnerCode);
      setLookupEmail(formData.email);
      setFormData({
        businessName: '',
        taxCode: '',
        industry: '',
        businessAddress: '',
        contactName: '',
        position: '',
        representativeIdNumber: '',
        email: '',
        phone: '',
        website: '',
        models: {
          cpa: true,
          o2o: false,
          cobrand: false,
          evoucher: false,
        },
      });
      setKybFiles({});
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Gửi hồ sơ thất bại. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLookupStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupResult(null);
    setIsLookingUp(true);
    try {
      const res = await fetch(
        `/api/v1/partner-onboarding/status?code=${encodeURIComponent(lookupCode.trim())}&email=${encodeURIComponent(lookupEmail.trim())}`
      );
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        throw new Error(payload?.error || 'Không tìm thấy hồ sơ đối tác.');
      }
      setLookupResult(payload.data);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Lỗi tra cứu hồ sơ.');
    } finally {
      setIsLookingUp(false);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDownloadMediaKit = () => {
    setShowMediaKitToast(true);
    setTimeout(() => setShowMediaKitToast(false), 3500);
  };

  const faqData = [
    {
      q: 'Chi phí bắt đầu hợp tác với Luvio là bao nhiêu?',
      a: 'Luvio hoạt động hoàn toàn dựa trên mô hình thuần hiệu suất (Pay-for-Performance). Đối tác không phải trả bất kỳ khoản phí khởi tạo, phí duy trì định kỳ hàng tháng hay phí tích hợp hệ thống. Bạn chỉ trả hoa hồng phần trăm khi có đơn hàng thành công thực tế phát sinh từ người dùng Luvio.',
    },
    {
      q: 'Mất bao lâu để nhãn hàng có thể bắt đầu hoạt động trên Luvio?',
      a: 'Thời gian tích hợp trung bình chỉ mất từ 24 đến 48 giờ làm việc. Với các website xây dựng trên Haravan, Shopify, Sapo hoặc WooCommerce, chúng tôi có sẵn plugin kết nối chỉ trong 15 phút. Với các chuỗi cửa hàng F&B quét mã O2O, đối tác chỉ cần nhận bộ mã QR Standee là có thể vận hành ngay lập tức.',
    },
    {
      q: 'Quy trình đối soát và thanh toán hoa hồng diễn ra như thế nào?',
      a: 'Hàng tháng vào ngày 10, hệ thống Merchant Portal tự động xuất bảng kê đối soát chi tiết (bao gồm mã đơn, giá trị đơn, trạng thái hoàn tất). Doanh nghiệp có 10 ngày để kiểm tra và xác nhận. Khoản hoa hồng chỉ tính trên các đơn hàng không bị hủy hoặc hoàn trả theo đúng chính sách của quý đối tác.',
    },
    {
      q: 'Luvio chống gian lận và đơn ảo (Fraud Detection) như thế nào?',
      a: 'Luvio áp dụng công nghệ máy học đa lớp (Device Fingerprinting, IP Reputation, Behavioral Analysis). Mọi hành vi dùng bot, đặt đơn ảo hàng loạt để trục lợi tiền hoàn sẽ bị phát hiện và đóng băng tài khoản người dùng ngay lập tức, đảm bảo ngân sách đối tác luôn được bảo vệ 100%.',
    },
  ];

  return (
    <div className="w-full bg-[#f9f9ff] text-slate-800 font-sans antialiased">
      {/* Toast Notification */}
      {showMediaKitToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-in slide-in-from-bottom duration-200">
          <span className="material-symbols-outlined text-emerald-400 text-[22px]">download_done</span>
          <div>
            <div className="text-xs font-bold">Luvio Media Kit &amp; Rate Card 2025</div>
            <div className="text-[11px] text-slate-400">Đã gửi tài liệu giới thiệu giải pháp vào hòm thư đối tác.</div>
          </div>
        </div>
      )}

      {/* =========================================================================
          HERO SECTION: Banner hoành tráng & Hub số liệu thời gian thực
      ========================================================================= */}
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#f0f3ff] via-[#f9f9ff] to-[#e7eeff] py-12 md:py-20 lg:py-24">
        {/* Atmospheric Glows */}
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute top-1/2 -right-32 w-[30rem] h-[30rem] bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Column: Heading, description, actions */}
            <div className="lg:col-span-7 flex flex-col items-start gap-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#dae1ff] text-[#001849] shadow-xs">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  Chương trình Hợp tác Doanh nghiệp &amp; Nhãn hàng 2025
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                Tăng Trưởng Doanh Số Vượt Trội Cùng Hệ Sinh Thái{' '}
                <span className="text-primary">1.000.000+</span> Khách Hàng Luvio
              </h1>

              <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                Tiếp cận cộng đồng người tiêu dùng thông minh sẵn sàng chi tiêu cao. Tối ưu hóa chi phí quảng cáo (CPA) — chỉ trả phí trên đơn hàng thành công, gia tăng tỷ lệ quay lại và tạo dựng khách hàng trung thành bền vững.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => scrollToSection('dang-ky-doi-tac')}
                  className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-container text-white px-7 py-3 rounded-xl text-sm font-bold shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5 w-full sm:w-auto cursor-pointer"
                >
                  <span>Đăng ký trở thành đối tác ngay</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('mo-hinh-hop-tac')}
                  className="inline-flex items-center justify-center gap-2 bg-white text-primary hover:bg-slate-50 border border-slate-200 px-6 py-3 rounded-xl text-sm font-bold shadow-xs transition-all duration-200 w-full sm:w-auto cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">download</span>
                  <span>Mô hình &amp; Media Kit</span>
                </button>

                {onOpenWebhookModal && (
                  <button
                    type="button"
                    onClick={onOpenWebhookModal}
                    className="inline-flex items-center justify-center gap-1.5 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    title="Mở cổng kiểm thử API & Webhook"
                  >
                    <span className="material-symbols-outlined text-[16px] text-emerald-600">terminal</span>
                    <span>Test Webhook API</span>
                  </button>
                )}
              </div>

              {/* Quick Trust Badges */}
              <div className="pt-4 flex flex-wrap items-center gap-4 text-slate-600 text-xs font-semibold">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-emerald-600 text-[18px]">check_circle</span>
                  <span>Không phí duy trì ban đầu</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-emerald-600 text-[18px]">check_circle</span>
                  <span>Bảo vệ thương hiệu 100% (Anti-Fraud)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-emerald-600 text-[18px]">check_circle</span>
                  <span>Hỗ trợ kỹ thuật 24/7</span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Real-time Dashboard Preview */}
            <div className="lg:col-span-5 w-full">
              <div className="relative bg-white rounded-3xl shadow-xl p-6 sm:p-7 border border-slate-100">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary to-emerald-500 rounded-3xl opacity-10 blur-xl -z-10"></div>

                {/* Dashboard Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-primary flex items-center justify-center border border-blue-100">
                      <span className="material-symbols-outlined text-[24px]">analytics</span>
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900 leading-tight">Luvio Merchant Portal</h2>
                      <p className="text-[11px] text-slate-500">Real-time Performance Hub</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold flex items-center gap-1 border border-emerald-100">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Live Data
                  </span>
                </div>

                {/* Big Stat Preview */}
                <div className="grid grid-cols-2 gap-3 my-4">
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-[11px] text-slate-500 block mb-0.5 font-medium">GMV Tháng Này</span>
                    <span className="text-base sm:text-lg font-black text-primary block leading-tight">
                      2.845.000.000₫
                    </span>
                    <span className="text-[10px] text-emerald-600 flex items-center gap-0.5 mt-1 font-semibold">
                      <span className="material-symbols-outlined text-[12px]">trending_up</span> +38.4% so tháng trước
                    </span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-[11px] text-slate-500 block mb-0.5 font-medium">Đơn Hàng Duyệt</span>
                    <span className="text-base sm:text-lg font-black text-slate-900 block leading-tight">
                      14.920 đơn
                    </span>
                    <span className="text-[10px] text-emerald-600 flex items-center gap-0.5 mt-1 font-semibold">
                      <span className="material-symbols-outlined text-[12px]">verified</span> 99.2% Hợp lệ
                    </span>
                  </div>
                </div>

                {/* Mini SVG Sparkline Chart */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-800">Tăng trưởng doanh thu 7 ngày qua</span>
                    <span className="text-[11px] text-primary font-bold bg-primary/10 px-2 py-0.5 rounded-md">
                      CPA: 6.2%
                    </span>
                  </div>
                  <svg className="w-full h-20 text-primary" fill="none" viewBox="0 0 300 80">
                    <defs>
                      <linearGradient id={chartGradientId} x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#0066ff" stopOpacity="0.25"></stop>
                        <stop offset="100%" stopColor="#0066ff" stopOpacity="0.0"></stop>
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 60 Q 40 45, 80 50 T 160 30 T 240 18 T 300 5 L 300 80 L 0 80 Z"
                      fill={`url(#${chartGradientId})`}
                    ></path>
                    <path
                      d="M0 60 Q 40 45, 80 50 T 160 30 T 240 18 T 300 5"
                      stroke="#0050cb"
                      strokeLinecap="round"
                      strokeWidth="3"
                    ></path>
                    <circle cx="80" cy="50" fill="#0050cb" r="3.5"></circle>
                    <circle cx="160" cy="30" fill="#0050cb" r="3.5"></circle>
                    <circle cx="240" cy="18" fill="#0050cb" r="3.5"></circle>
                    <circle cx="300" cy="5" fill="#00825c" r="4.5"></circle>
                  </svg>
                  <div className="flex justify-between text-slate-400 text-[10px] font-semibold pt-1">
                    <span>Thứ 2</span>
                    <span>Thứ 3</span>
                    <span>Thứ 4</span>
                    <span>Thứ 5</span>
                    <span>Thứ 6</span>
                    <span>Thứ 7</span>
                    <span className="text-primary font-bold">CN</span>
                  </div>
                </div>

                {/* Mini Live Stream Feed */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-100 shadow-2xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[15px]">shopping_cart</span>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 leading-tight">Đơn hàng #LUV-88293</p>
                        <p className="text-[10px] text-slate-500">Giỏ hàng: 1.450.000₫ • Hoàn 7%</p>
                      </div>
                    </div>
                    <span className="text-xs font-black text-emerald-600">+101.500₫</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-100 shadow-2xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[15px]">qr_code_scanner</span>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 leading-tight">Quét mã O2O tại Highland Flagship</p>
                        <p className="text-[10px] text-slate-500">Hóa đơn: 185.000₫ • Hoàn ngay 10%</p>
                      </div>
                    </div>
                    <span className="text-xs font-black text-emerald-600">+18.500₫</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* KEY METRICS ROW */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 lg:mt-16">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-1 transition-all hover:-translate-y-1">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-primary flex items-center justify-center mb-2">
                <span className="material-symbols-outlined text-[24px]">storefront</span>
              </div>
              <span className="text-2xl lg:text-3xl font-black text-primary">50.000+</span>
              <span className="text-xs sm:text-sm text-slate-900 font-bold">Đối tác tin cậy</span>
              <p className="text-[11px] text-slate-500">Shopee, Lazada, Agoda, Phúc Long, CellphoneS...</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-1 transition-all hover:-translate-y-1">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-2">
                <span className="material-symbols-outlined text-[24px]">trending_up</span>
              </div>
              <span className="text-2xl lg:text-3xl font-black text-emerald-700">+350%</span>
              <span className="text-xs sm:text-sm text-slate-900 font-bold">Tăng trưởng doanh số</span>
              <p className="text-[11px] text-slate-500">Tăng trưởng trung bình quý đầu sau khi tích hợp</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-1 transition-all hover:-translate-y-1">
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-700 flex items-center justify-center mb-2">
                <span className="material-symbols-outlined text-[24px]">paid</span>
              </div>
              <span className="text-2xl lg:text-3xl font-black text-orange-700">3.8x</span>
              <span className="text-xs sm:text-sm text-slate-900 font-bold">Hiệu quả ROI</span>
              <p className="text-[11px] text-slate-500">So với kênh quảng cáo hiển thị &amp; tìm kiếm truyền thống</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-1 transition-all hover:-translate-y-1">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center mb-2">
                <span className="material-symbols-outlined text-[24px]">repeat</span>
              </div>
              <span className="text-2xl lg:text-3xl font-black text-primary">92%</span>
              <span className="text-xs sm:text-sm text-slate-900 font-bold">Tỷ lệ mua lần 2</span>
              <p className="text-[11px] text-slate-500">Khách hàng giữ thói quen quay lại mua sắm thường kỳ</p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          LOGO BANNER: Đối tác tin cậy
      ========================================================================= */}
      <section className="w-full bg-white py-8 border-y border-slate-100 shadow-2xs">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <p className="text-center text-xs font-bold text-slate-400 uppercase tracking-wider mb-6">
            Được tin cậy bởi các thương hiệu dẫn đầu tại Việt Nam &amp; Khu Vực
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-12 opacity-85 transition-all">
            <span className="text-xl sm:text-2xl font-black text-slate-800 tracking-tighter hover:text-orange-500 transition-colors cursor-pointer">
              Shopee
            </span>
            <span className="text-xl sm:text-2xl font-black text-primary tracking-tighter hover:scale-105 transition-transform cursor-pointer">
              Lazada
            </span>
            <span className="text-xl sm:text-2xl font-black text-emerald-700 tracking-tighter hover:scale-105 transition-transform cursor-pointer">
              GrabFood
            </span>
            <span className="text-xl sm:text-2xl font-black text-orange-600 tracking-tighter hover:scale-105 transition-transform cursor-pointer">
              Phúc Long
            </span>
            <span className="text-xl sm:text-2xl font-black text-rose-600 tracking-tighter hover:scale-105 transition-transform cursor-pointer">
              CellphoneS
            </span>
            <span className="text-xl sm:text-2xl font-black text-blue-600 tracking-tighter hover:scale-105 transition-transform cursor-pointer">
              Agoda
            </span>
            <span className="text-xl sm:text-2xl font-black text-slate-700 tracking-tighter hover:scale-105 transition-transform cursor-pointer">
              Coolmate
            </span>
            <span className="text-xl sm:text-2xl font-black text-emerald-800 tracking-tighter hover:scale-105 transition-transform cursor-pointer">
              Highlands
            </span>
          </div>
        </div>
      </section>

      {/* =========================================================================
          PARTNERSHIP MODELS: 4 Mô hình hợp tác linh hoạt
      ========================================================================= */}
      <section className="w-full py-16 lg:py-24 bg-[#f9f9ff]" id="mo-hinh-hop-tac">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-14">
            <div className="px-3.5 py-1 rounded-full bg-blue-100 text-primary text-xs uppercase font-extrabold tracking-wider mb-3">
              Giải pháp linh hoạt
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
              4 Mô Hình Hợp Tác Phù Hợp Cho Mọi Quy Mô Doanh Nghiệp
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Dù bạn là sàn thương mại điện tử khổng lồ, thương hiệu D2C, hay chuỗi cửa hàng dịch vụ bán lẻ truyền thống, Luvio đều có mô hình kết nối tối ưu.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Model 1: CPA / CPS Model */}
            <div className="bg-white p-7 sm:p-8 rounded-3xl shadow-sm hover:shadow-xl border border-slate-100 transition-all duration-300 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors border border-blue-100">
                    <span className="material-symbols-outlined text-[32px]">link</span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-primary text-[11px] font-bold">
                    CPA / CPS Model
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-3">
                  Affiliate &amp; Cashback Online
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
                  Tích hợp công nghệ theo dõi đơn hàng tự động (Server-to-Server, SDK, Affiliate Pixel) trên Sàn TMĐT, Website bán hàng và App di động. Doanh nghiệp chỉ chi trả hoa hồng khi đơn hàng thanh toán thành công và không bị đổi trả.
                </p>
                <ul className="flex flex-col gap-2.5 text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[18px]">done</span>
                    <span>Tracking tự động qua Deep-link và Cookies 30 ngày</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[18px]">done</span>
                    <span>Tỷ lệ chuyển đổi đơn hàng trung bình từ 6.5% - 11.2%</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[18px]">done</span>
                    <span>Tùy chỉnh phân bổ tỷ lệ hoàn tiền theo từng danh mục hàng</span>
                  </li>
                </ul>
              </div>
              <div className="mt-8 pt-5 bg-slate-50 p-4 rounded-2xl flex items-center justify-between border border-slate-100">
                <span className="text-xs text-slate-500">Phù hợp nhất với:</span>
                <span className="text-xs text-primary font-bold">Sàn TMĐT, Web Thời trang, Mỹ phẩm D2C</span>
              </div>
            </div>

            {/* Model 2: O2O In-Store */}
            <div className="bg-white p-7 sm:p-8 rounded-3xl shadow-sm hover:shadow-xl border border-slate-100 transition-all duration-300 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors border border-emerald-100">
                    <span className="material-symbols-outlined text-[32px]">qr_code_scanner</span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                    O2O In-Store
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-3">
                  O2O In-Store Cashback (Quét Mã Tại Quầy)
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
                  Kéo khách hàng từ online đến trực tiếp chuỗi cửa hàng, quán cà phê, nhà hàng và rạp chiếu phim. Khách hàng quét mã QR Luvio tại quầy thanh toán hoặc quét hóa đơn để nhận hoàn tiền tức thì trong 3 giây.
                </p>
                <ul className="flex flex-col gap-2.5 text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-emerald-600 text-[18px]">done</span>
                    <span>Không cần thay đổi máy POS hay phần mềm bán hàng hiện tại</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-emerald-600 text-[18px]">done</span>
                    <span>Kích cầu mạnh mẽ vào các khung giờ thấp điểm (Happy Hours)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-emerald-600 text-[18px]">done</span>
                    <span>Định vị vị trí cửa hàng gợi ý trên bản đồ Luvio Geo-location</span>
                  </li>
                </ul>
              </div>
              <div className="mt-8 pt-5 bg-slate-50 p-4 rounded-2xl flex items-center justify-between border border-slate-100">
                <span className="text-xs text-slate-500">Phù hợp nhất với:</span>
                <span className="text-xs text-emerald-700 font-bold">Chuỗi Cafe, Nhà hàng F&amp;B, Spa, Salon</span>
              </div>
            </div>

            {/* Model 3: Co-Branding Campaigns */}
            <div className="bg-white p-7 sm:p-8 rounded-3xl shadow-sm hover:shadow-xl border border-slate-100 transition-all duration-300 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center group-hover:bg-orange-600 group-hover:text-white transition-colors border border-orange-100">
                    <span className="material-symbols-outlined text-[32px]">campaign</span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-600 text-[11px] font-bold">
                    Brand Exposure
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-3">
                  Co-Branding Campaigns &amp; Mega Sale
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
                  Chiếm lĩnh vị trí kim cương trang chủ Luvio trong các đợt Mega Sale (Double Day 11.11, 12.12, Tết Âm lịch, Lương về X2 Hoàn tiền). Đẩy Push Notification, Pop-up App và Email Marketing đến hơn 500.000 khách hàng hoạt động.
                </p>
                <ul className="flex flex-col gap-2.5 text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-orange-600 text-[18px]">done</span>
                    <span>Vị trí Hero Banner &amp; Top Brand Spotlight độc quyền</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-orange-600 text-[18px]">done</span>
                    <span>Đẩy thông báo App mục tiêu theo hành vi người dùng</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-orange-600 text-[18px]">done</span>
                    <span>Cam kết lượng traffic chuyển tiếp trực tiếp vào gian hàng</span>
                  </li>
                </ul>
              </div>
              <div className="mt-8 pt-5 bg-slate-50 p-4 rounded-2xl flex items-center justify-between border border-slate-100">
                <span className="text-xs text-slate-500">Phù hợp nhất với:</span>
                <span className="text-xs text-orange-600 font-bold">Brand lớn ra mắt SP mới, Chiến dịch mùa vụ</span>
              </div>
            </div>

            {/* Model 4: Voucher & E-Voucher */}
            <div className="bg-white p-7 sm:p-8 rounded-3xl shadow-sm hover:shadow-xl border border-slate-100 transition-all duration-300 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-colors border border-purple-100">
                    <span className="material-symbols-outlined text-[32px]">redeem</span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-purple-50 text-purple-600 text-[11px] font-bold">
                    Loyalty &amp; Gift Cards
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-3">
                  Voucher &amp; Thẻ Quà Tặng Điện Tử (E-Voucher)
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
                  Số hóa và phân phối mã ưu đãi độc quyền trên kho quà Luvio Rewards. Cho phép người dùng đổi điểm tích lũy hoặc mua trực tiếp E-Voucher để tặng người thân bạn bè, kích thích mở rộng tệp người tiêu dùng mới một cách tự nhiên.
                </p>
                <ul className="flex flex-col gap-2.5 text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-purple-600 text-[18px]">done</span>
                    <span>Bán trước dịch vụ (Advance Cash In) tăng dòng tiền</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-purple-600 text-[18px]">done</span>
                    <span>Bảo mật mã code voucher thời gian thực, chống tái sử dụng</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-purple-600 text-[18px]">done</span>
                    <span>Tích hợp ví điện tử và cổng thanh toán quốc gia</span>
                  </li>
                </ul>
              </div>
              <div className="mt-8 pt-5 bg-slate-50 p-4 rounded-2xl flex items-center justify-between border border-slate-100">
                <span className="text-xs text-slate-500">Phù hợp nhất với:</span>
                <span className="text-xs text-purple-600 font-bold">Chuỗi Bán Lẻ, Khách Sạn &amp; Resort, Gym</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          WHY PARTNER WITH LUVIO: Lợi thế cạnh tranh
      ========================================================================= */}
      <section className="w-full py-16 lg:py-24 bg-[#f0f3ff] relative overflow-hidden">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="px-3.5 py-1 rounded-full bg-blue-100 text-primary text-xs uppercase font-extrabold tracking-wider self-start">
                Lợi Thế Vượt Trội
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                Tại Sao Doanh Nghiệp Chọn Luvio Thay Vì Quảng Cáo Truyền Thống?
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Trong kỷ nguyên người tiêu dùng đã bão hòa với quảng cáo mạng xã hội, Luvio mang lại giải pháp cộng hưởng giá trị thật: Khách hàng nhận lại tiền mặt — Thương hiệu có thêm doanh số và đơn hàng thực tế.
              </p>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100">
                  <span className="material-symbols-outlined text-[28px]">verified_user</span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">100% Thuật Toán Chống Gian Lận (AI Fraud Shield)</h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Hệ thống tự động phát hiện và loại bỏ các đơn ảo, hoàn hủy cố ý hoặc bot clone, bảo đảm từng đồng chi phí hoa hồng của đối tác đều đem lại giá trị doanh thu thực.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Benefit 1 */}
              <div className="bg-white p-6 rounded-3xl shadow-sm hover:shadow-md transition-shadow border border-slate-100">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-primary flex items-center justify-center mb-4 border border-blue-100">
                  <span className="material-symbols-outlined text-[26px]">pie_chart</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-2">Chỉ Chi Trả Trên Hiệu Quả Thật</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Không phí khởi tạo, không chi phí hiển thị lãng phí (Zero CPM waste). Bạn chỉ thanh toán tỷ lệ % thỏa thuận khi khách hàng hoàn tất giao dịch.
                </p>
              </div>

              {/* Benefit 2 */}
              <div className="bg-white p-6 rounded-3xl shadow-sm hover:shadow-md transition-shadow border border-slate-100">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4 border border-emerald-100">
                  <span className="material-symbols-outlined text-[26px]">insights</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-2">Dữ Liệu &amp; Insight Mua Sắm Chuẩn</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Tiếp cận chân dung khách hàng chi tiết: nhân khẩu học, sức mua trung bình, tần suất quay lại và danh mục được yêu thích để tối ưu hóa rổ hàng.
                </p>
              </div>

              {/* Benefit 3 */}
              <div className="bg-white p-6 rounded-3xl shadow-sm hover:shadow-md transition-shadow border border-slate-100">
                <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mb-4 border border-orange-100">
                  <span className="material-symbols-outlined text-[26px]">monitoring</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-2">Đối Soát Minh Bạch Real-time</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Bảng Merchant Portal cho phép tra cứu từng ID đơn hàng, trạng thái vận chuyển, đối soát và xuất file tài chính kế toán chỉ bằng một cú nhấp.
                </p>
              </div>

              {/* Benefit 4 */}
              <div className="bg-white p-6 rounded-3xl shadow-sm hover:shadow-md transition-shadow border border-slate-100">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4 border border-purple-100">
                  <span className="material-symbols-outlined text-[26px]">speed</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-2">Tích Hợp Siêu Tốc Trong 48 Giờ</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Bộ công cụ SDK, Webhook và tài liệu RESTful API hoàn chỉnh. Sẵn sàng plugin cắm nhanh cho Haravan, Sapo, Shopify, WooCommerce trong 2 ngày làm việc.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          INTERACTIVE ROI SIMULATOR: Bảng Ước Tính Lợi Nhuận Trực Quan
      ========================================================================= */}
      <section className="w-full py-16 lg:py-24 bg-[#f9f9ff]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="bg-gradient-to-br from-[#0050cb] via-[#003fa4] to-[#002878] rounded-3xl p-6 sm:p-10 lg:p-12 text-white shadow-2xl relative overflow-hidden">
            <div className="absolute -right-20 -top-20 w-80 h-80 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
              {/* Sliders Input Column */}
              <div className="lg:col-span-6 flex flex-col gap-4">
                <span className="px-3.5 py-1 rounded-full bg-white/20 text-white text-[11px] font-bold uppercase tracking-wider self-start backdrop-blur-xs">
                  Công cụ tính toán mô phỏng
                </span>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                  Bảng Ước Tính Lợi Nhuận &amp; Hiệu Quả Doanh Thu
                </h2>
                <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                  Kéo thanh trượt để dự phóng quy mô doanh thu mục tiêu của bạn trên Luvio. Tính toán ngay lượng khách hàng mới và chi phí quảng cáo tối ưu.
                </p>

                <div className="flex flex-col gap-6 mt-4">
                  {/* Slider 1: Revenue GMV */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs sm:text-sm text-white font-bold" htmlFor="revenue-range">
                        Doanh số mục tiêu mỗi tháng (GMV):
                      </label>
                      <span className="text-base sm:text-lg text-emerald-300 font-extrabold">
                        {formatRevenueDisplay(revenue)}
                      </span>
                    </div>
                    <input
                      id="revenue-range"
                      type="range"
                      min={100}
                      max={5000}
                      step={50}
                      value={revenue}
                      onChange={(e) => setRevenue(parseInt(e.target.value, 10))}
                      className="w-full h-2.5 bg-white/30 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                    />
                    <div className="flex justify-between text-[10px] text-blue-200 mt-1 font-semibold">
                      <span>100 Triệu</span>
                      <span>2.5 Tỷ</span>
                      <span>5 Tỷ VNĐ</span>
                    </div>
                  </div>

                  {/* Slider 2: Cashback Rate */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs sm:text-sm text-white font-bold" htmlFor="cashback-rate">
                        Tỷ lệ hoàn tiền dự kiến:
                      </label>
                      <span className="text-base sm:text-lg text-emerald-300 font-extrabold">
                        {cashbackRate}%
                      </span>
                    </div>
                    <input
                      id="cashback-rate"
                      type="range"
                      min={3}
                      max={25}
                      step={1}
                      value={cashbackRate}
                      onChange={(e) => setCashbackRate(parseInt(e.target.value, 10))}
                      className="w-full h-2.5 bg-white/30 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                    />
                    <div className="flex justify-between text-[10px] text-blue-200 mt-1 font-semibold">
                      <span>3% (Tối thiểu)</span>
                      <span>12% (Trung bình ngành)</span>
                      <span>25% (Chiến dịch sốc)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dynamic Output Card Column */}
              <div className="lg:col-span-6">
                <div className="bg-white rounded-3xl p-6 sm:p-8 text-slate-800 shadow-2xl">
                  <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider block mb-4">
                    Kết Quả Dự Báo Tăng Trưởng Luvio
                  </span>

                  <div className="grid grid-cols-2 gap-3.5 pb-6">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <span className="text-[11px] text-slate-500 block mb-1 font-medium">Khách Hàng Mới Dự Kiến</span>
                      <span className="text-lg sm:text-xl font-black text-primary block">
                        {estimatedNewUsers.toLocaleString('vi-VN')}+
                      </span>
                      <span className="text-[10px] text-emerald-600 font-semibold">người mua sắm thật</span>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <span className="text-[11px] text-slate-500 block mb-1 font-medium">Số Đơn Hàng Hoàn Tất</span>
                      <span className="text-lg sm:text-xl font-black text-slate-900 block">
                        {estimatedOrders.toLocaleString('vi-VN')} đơn
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">AOV ~ 350.000₫</span>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <span className="text-[11px] text-slate-500 block mb-1 font-medium">Chi Phí Tiếp Thị (Chỉ khi có đơn)</span>
                      <span className="text-lg sm:text-xl font-black text-orange-600 block">
                        {new Intl.NumberFormat('vi-VN').format(marketingCost)}₫
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">Chi phí cố định: 0₫</span>
                    </div>

                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
                      <span className="text-[11px] text-emerald-800 block mb-1 font-medium">Hệ Số Lợi Tức (ROI)</span>
                      <span className="text-lg sm:text-xl font-black text-emerald-700 block">
                        {roiMultiplier}x
                      </span>
                      <span className="text-[10px] text-emerald-700 font-extrabold">Hiệu quả xuất sắc</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-[20px]">thumb_up</span>
                      <span className="text-xs text-slate-500">Số liệu dựa trên kết quả trung bình 500+ nhãn hàng cùng ngành.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => scrollToSection('dang-ky-doi-tac')}
                      className="bg-primary hover:bg-primary-container text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shrink-0 w-full sm:w-auto text-center cursor-pointer"
                    >
                      Nhận Báo Cáo Chi Tiết
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          CASE STUDIES & SUCCESS STORIES
      ========================================================================= */}
      <section className="w-full py-16 lg:py-24 bg-[#f0f3ff]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-14">
            <div className="px-3.5 py-1 rounded-full bg-blue-100 text-primary text-xs uppercase font-extrabold tracking-wider mb-3">
              Câu Chuyện Thành Công
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
              Các Thương Hiệu Đã Đột Phá Doanh Số Cùng Luvio
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Lắng nghe những đối tác hàng đầu chia sẻ về hành trình tối ưu hóa ngân sách marketing và nhân rộng lòng trung thành khách hàng.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Case Study 1: Highlands & Phúc Long */}
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-slate-100 flex flex-col">
              <div
                className="h-52 bg-cover bg-center relative"
                style={{
                  backgroundImage: `url('https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80')`,
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between text-white">
                  <span className="text-base sm:text-lg font-bold">Chuỗi F&amp;B Highlands &amp; Phúc Long</span>
                  <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold">
                    O2O Cashback
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8 flex flex-col justify-between flex-1">
                <div>
                  <div className="flex items-center gap-6 mb-6">
                    <div>
                      <span className="text-2xl sm:text-3xl font-black text-primary block">+45%</span>
                      <span className="text-[11px] text-slate-500 font-semibold">Khách giờ thấp điểm</span>
                    </div>
                    <div className="w-px h-10 bg-slate-200"></div>
                    <div>
                      <span className="text-2xl sm:text-3xl font-black text-emerald-700 block">88.000+</span>
                      <span className="text-[11px] text-slate-500 font-semibold">Quét mã / quý</span>
                    </div>
                    <div className="w-px h-10 bg-slate-200"></div>
                    <div>
                      <span className="text-2xl sm:text-3xl font-black text-orange-600 block">68%</span>
                      <span className="text-[11px] text-slate-500 font-semibold">Khách quay lại</span>
                    </div>
                  </div>

                  <blockquote className="text-xs sm:text-sm text-slate-700 italic mb-6 leading-relaxed">
                    "Chương trình Hoàn tiền O2O 15% của Luvio đã giải quyết triệt để bài toán công suất bàn trống vào khung giờ từ 14:00 - 17:00 các ngày trong tuần. Khách hàng cực kỳ hào hứng khi thấy tiền hoàn nhảy về ví ngay trên điện thoại."
                  </blockquote>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center font-bold text-primary border border-blue-100">
                    PL
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Nguyễn Hoàng Nam</p>
                    <p className="text-[11px] text-slate-500">Giám đốc Tăng Trưởng &amp; Marketing F&amp;B</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Case Study 2: Coolmate & Canifa */}
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-slate-100 flex flex-col">
              <div
                className="h-52 bg-cover bg-center relative"
                style={{
                  backgroundImage: `url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80')`,
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between text-white">
                  <span className="text-base sm:text-lg font-bold">Thương hiệu Thời trang Coolmate &amp; Canifa</span>
                  <span className="px-3 py-1 rounded-full bg-primary text-white text-[11px] font-bold">
                    Mega Campaign
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-8 flex flex-col justify-between flex-1">
                <div>
                  <div className="flex items-center gap-6 mb-6">
                    <div>
                      <span className="text-2xl sm:text-3xl font-black text-primary block">2.4 Tỷ</span>
                      <span className="text-[11px] text-slate-500 font-semibold">GMV 7 ngày lễ hội</span>
                    </div>
                    <div className="w-px h-10 bg-slate-200"></div>
                    <div>
                      <span className="text-2xl sm:text-3xl font-black text-emerald-700 block">8.2%</span>
                      <span className="text-[11px] text-slate-500 font-semibold">CPA thực tế</span>
                    </div>
                    <div className="w-px h-10 bg-slate-200"></div>
                    <div>
                      <span className="text-2xl sm:text-3xl font-black text-orange-600 block">4.2x</span>
                      <span className="text-[11px] text-slate-500 font-semibold">Lợi tức vs Ads</span>
                    </div>
                  </div>

                  <blockquote className="text-xs sm:text-sm text-slate-700 italic mb-6 leading-relaxed">
                    "Điều ấn tượng nhất ở Luvio là khả năng push traffic chuyển đổi cực mạnh mà không làm giảm giá trị thương hiệu. Thay vì khuyến mãi xả kho, người tiêu dùng trân trọng giá trị hoàn tiền thật và có xu hướng gom đơn lớn hơn."
                  </blockquote>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center font-bold text-primary border border-blue-100">
                    CM
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Trần Đức Minh</p>
                    <p className="text-[11px] text-slate-500">Head of E-Commerce &amp; Performance</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          4-STEP ONBOARDING PROCESS
      ========================================================================= */}
      <section className="w-full py-16 lg:py-24 bg-[#f9f9ff]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-16">
            <div className="px-3.5 py-1 rounded-full bg-blue-100 text-primary text-xs uppercase font-extrabold tracking-wider mb-3">
              Triển Khai Nhanh Chóng
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
              Quy Trình 4 Bước Đơn Giản Để Bắt Đầu
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Không thủ tục rườm rà. Chúng tôi đồng hành cùng đội ngũ của bạn từ khâu tư vấn chiến lược đến khi chiến dịch tạo ra doanh thu đầu tiên.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {/* Step 1 */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 relative flex flex-col hover:-translate-y-1 transition-transform">
              <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center text-xl font-black mb-4 shadow-md shadow-primary/25">
                1
              </div>
              <span className="text-[11px] text-primary font-bold uppercase mb-1">Bước 1 • 2 phút</span>
              <h3 className="text-base font-bold text-slate-900 mb-2">Đăng Ký Thông Tin</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Điền form đăng ký doanh nghiệp trực tuyến trên trang hoặc để lại số điện thoại liên hệ để nhận tư vấn.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 relative flex flex-col hover:-translate-y-1 transition-transform">
              <div className="w-12 h-12 rounded-2xl bg-orange-600 text-white flex items-center justify-center text-xl font-black mb-4 shadow-md shadow-orange-600/25">
                2
              </div>
              <span className="text-[11px] text-orange-600 font-bold uppercase mb-1">Bước 2 • Trong 4 giờ</span>
              <h3 className="text-base font-bold text-slate-900 mb-2">Tư Vấn Giải Pháp 1-1</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Chuyên viên tư vấn cấp cao của Luvio thiết kế gói hoa hồng, ngân sách và mô hình tối ưu theo ngành nghề của bạn.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 relative flex flex-col hover:-translate-y-1 transition-transform">
              <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center text-xl font-black mb-4 shadow-md shadow-emerald-700/25">
                3
              </div>
              <span className="text-[11px] text-emerald-700 font-bold uppercase mb-1">Bước 3 • 24h - 48h</span>
              <h3 className="text-base font-bold text-slate-900 mb-2">Tích Hợp Kỹ Thuật</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Đội ngũ kỹ sư hỗ trợ kết nối API, SDK hoặc mã QR O2O tại cửa hàng. Kiểm thử đơn hàng mẫu bảo đảm 100% chuẩn xác.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 relative flex flex-col hover:-translate-y-1 transition-transform">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-xl font-black mb-4 shadow-md shadow-blue-600/25">
                4
              </div>
              <span className="text-[11px] text-blue-600 font-bold uppercase mb-1">Bước 4 • GO LIVE</span>
              <h3 className="text-base font-bold text-slate-900 mb-2">Bùng Nổ Doanh Số</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Gian hàng xuất hiện trên Luvio App, chạy banner chào mừng và bắt đầu đón nhận hàng ngàn lượt khách mua sắm mỗi ngày.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          ONBOARDING FORM & PROMO PACKAGE: Form đăng ký hợp tác
      ========================================================================= */}
      <section className="w-full py-16 lg:py-24 bg-[#f0f3ff] relative" id="dang-ky-doi-tac">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Column: Exclusive Welcome Package */}
              <div className="lg:col-span-5 bg-gradient-to-br from-primary via-[#003893] to-[#002878] p-8 sm:p-12 text-white flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white text-[11px] font-bold uppercase tracking-wider mb-6 backdrop-blur-xs">
                    <span className="material-symbols-outlined text-[16px]">stars</span> Gói Khởi Động Độc Quyền
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 leading-tight">
                    Kích Hoạt Gói Chào Mừng Đối Tác Mới Trị Giá 10.000.000₫
                  </h2>

                  <p className="text-xs sm:text-sm text-blue-100 mb-8 leading-relaxed">
                    Đăng ký trong tháng này để nhận trọn bộ quyền lợi truyền thông độc quyền giúp bứt phá doanh số ngay từ tuần đầu tiên ra mắt:
                  </p>

                  <div className="flex flex-col gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-white text-[18px]">featured_play_list</span>
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-bold text-white">Miễn phí 07 ngày Hero Banner</h3>
                        <p className="text-[11px] text-blue-100">Hiển thị ưu tiên hàng đầu trên ứng dụng Luvio với hơn 1 triệu lượt xem.</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-white text-[18px]">notifications_active</span>
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-bold text-white">01 Chiến Dịch Push App Cá Nhân Hóa</h3>
                        <p className="text-[11px] text-blue-100">Gửi thông báo đẩy đến 50.000 khách hàng tiềm năng có sở thích liên quan.</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-white text-[18px]">handshake</span>
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-bold text-white">Miễn 100% Chi Phí Tích Hợp Kỹ Thuật</h3>
                        <p className="text-[11px] text-blue-100">Kỹ sư Luvio trực tiếp hỗ trợ cài đặt API và bàn giao tài liệu trọn gói.</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-white text-[18px]">support_agent</span>
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-bold text-white">Dedicated Account Manager 1-1</h3>
                        <p className="text-[11px] text-blue-100">Chuyên viên hỗ trợ riêng biệt tối ưu hóa số liệu và chuyển đổi 24/7.</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-8 mt-8 border-t border-white/20 flex items-center gap-3">
                  <span className="material-symbols-outlined text-emerald-300 text-[28px]">security</span>
                  <p className="text-xs text-blue-100 leading-snug">
                    Luvio cam kết bảo mật thông tin tài chính &amp; kinh doanh của đối tác theo thỏa thuận NDA quốc tế.
                  </p>
                </div>
              </div>

              {/* Right Column: Registration Form */}
              <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12">
                <h2 className="text-2xl font-black text-slate-900 mb-2">Đăng Ký Hợp Tác Doanh Nghiệp (KYB)</h2>
                <p className="text-xs sm:text-sm text-slate-500 mb-6">
                  Hồ sơ được chuyển trực tiếp tới Luvio Admin để thẩm định pháp nhân, hoàn thiện giấy tờ doanh nghiệp &amp; người đại diện và cấp tài khoản đăng nhập Cổng Đối Tác.
                </p>

                {submitError && (
                  <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2">
                    <span className="material-symbols-outlined text-[18px] text-rose-600 shrink-0">error</span>
                    <span>{submitError}</span>
                  </div>
                )}

                {submittedResult ? (
                  <div className="p-6 sm:p-8 rounded-2xl bg-emerald-50 border border-emerald-200 text-center animate-in zoom-in-95 duration-200">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                      <span className="material-symbols-outlined text-[36px]">check_circle</span>
                    </div>
                    <h3 className="text-lg font-black text-emerald-900 mb-2">Đã Tiếp Nhận Hồ Sơ Đối Tác!</h3>
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-white border border-emerald-200 text-xs font-mono font-bold text-emerald-800 mb-3">
                      <span>Mã hồ sơ: {submittedResult.partnerCode}</span>
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px]">
                        {submittedResult.status}
                      </span>
                    </div>
                    <p className="text-xs text-emerald-800 leading-relaxed max-w-md mx-auto mb-5">
                      Hồ sơ doanh nghiệp <strong>{submittedResult.businessName}</strong> ({submittedResult.docsUploadedCount} tài liệu đính kèm) đang chờ Quản trị viên Luvio thẩm định KYB, phê duyệt và khởi tạo tài khoản đăng nhập Cổng Đối Tác (`frontend_merchant`).
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmittedResult(null)}
                      className="px-5 py-2 rounded-xl text-xs font-bold text-emerald-800 bg-emerald-200 hover:bg-emerald-300 transition-colors cursor-pointer"
                    >
                      Đăng ký hồ sơ khác
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-800 block mb-1.5">
                          Tên Doanh Nghiệp / Thương Hiệu *
                        </label>
                        <input
                          required
                          type="text"
                          value={formData.businessName}
                          onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                          placeholder="Ví dụ: Công ty TNHH Thời Trang ABC"
                          className="w-full bg-slate-50 text-slate-800 placeholder:text-slate-400 px-4 py-2.5 rounded-xl text-xs font-medium border border-slate-200 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-800 block mb-1.5">
                          Mã Số Thuế Doanh Nghiệp *
                        </label>
                        <input
                          required
                          type="text"
                          value={formData.taxCode}
                          onChange={(e) => setFormData({ ...formData, taxCode: e.target.value })}
                          placeholder="Ví dụ: 0312345678"
                          className="w-full bg-slate-50 text-slate-800 placeholder:text-slate-400 px-4 py-2.5 rounded-xl text-xs font-mono font-medium border border-slate-200 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-800 block mb-1.5">
                          Lĩnh Vực Hoạt Động *
                        </label>
                        <select
                          required
                          value={formData.industry}
                          onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                          className="w-full bg-slate-50 text-slate-800 px-4 py-2.5 rounded-xl text-xs font-medium border border-slate-200 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        >
                          <option value="">-- Chọn lĩnh vực --</option>
                          <option value="ecommerce">Thương mại điện tử &amp; Bán lẻ</option>
                          <option value="fb">Ẩm thực &amp; Nhà hàng (F&amp;B)</option>
                          <option value="travel">Du lịch &amp; Khách sạn (OTA)</option>
                          <option value="fashion">Thời trang &amp; Phụ kiện</option>
                          <option value="tech">Công nghệ &amp; Điện máy</option>
                          <option value="beauty">Làm đẹp &amp; Sức khỏe (Spa/Clinic)</option>
                          <option value="other">Lĩnh vực khác</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-800 block mb-1.5">
                          Địa Chỉ Trụ Sở Doanh Nghiệp
                        </label>
                        <input
                          type="text"
                          value={formData.businessAddress}
                          onChange={(e) => setFormData({ ...formData, businessAddress: e.target.value })}
                          placeholder="Số nhà, đường, quận/huyện, tỉnh/TP"
                          className="w-full bg-slate-50 text-slate-800 placeholder:text-slate-400 px-4 py-2.5 rounded-xl text-xs font-medium border border-slate-200 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-800 block mb-1.5">
                          Người Đại Diện Pháp Luật *
                        </label>
                        <input
                          required
                          type="text"
                          value={formData.contactName}
                          onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                          placeholder="Nguyễn Văn A"
                          className="w-full bg-slate-50 text-slate-800 placeholder:text-slate-400 px-4 py-2.5 rounded-xl text-xs font-medium border border-slate-200 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-800 block mb-1.5">
                          Chức Vụ *
                        </label>
                        <input
                          required
                          type="text"
                          value={formData.position}
                          onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                          placeholder="Giám đốc / CEO"
                          className="w-full bg-slate-50 text-slate-800 placeholder:text-slate-400 px-4 py-2.5 rounded-xl text-xs font-medium border border-slate-200 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-800 block mb-1.5">
                          Số CCCD / Hộ Chiếu
                        </label>
                        <input
                          type="text"
                          value={formData.representativeIdNumber}
                          onChange={(e) => setFormData({ ...formData, representativeIdNumber: e.target.value })}
                          placeholder="079092001234"
                          className="w-full bg-slate-50 text-slate-800 placeholder:text-slate-400 px-4 py-2.5 rounded-xl text-xs font-mono font-medium border border-slate-200 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-800 block mb-1.5">
                          Email Công Việc *
                        </label>
                        <input
                          required
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="contact@thuonghieu.vn"
                          className="w-full bg-slate-50 text-slate-800 placeholder:text-slate-400 px-4 py-2.5 rounded-xl text-xs font-medium border border-slate-200 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-800 block mb-1.5">
                          Số Điện Thoại Liên Hệ *
                        </label>
                        <input
                          required
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="0901 234 567"
                          className="w-full bg-slate-50 text-slate-800 placeholder:text-slate-400 px-4 py-2.5 rounded-xl text-xs font-medium border border-slate-200 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-800 block mb-1.5">
                        Website Hoặc Fanpage Chính Thức
                      </label>
                      <input
                        type="text"
                        value={formData.website}
                        onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                        placeholder="https://thuonghieu.vn hoặc link Facebook/TikTok"
                        className="w-full bg-slate-50 text-slate-800 placeholder:text-slate-400 px-4 py-2.5 rounded-xl text-xs font-medium border border-slate-200 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                    </div>

                    {/* Optional Initial KYB Upload */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-800">
                          Đính kèm giấy tờ KYB ban đầu (Tùy chọn · PDF/PNG/JPG ≤ 5MB)
                        </span>
                        <span className="text-[11px] text-slate-500">Admin có thể bổ sung khi duyệt</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block p-2.5 rounded-xl bg-white border border-dashed border-slate-300 hover:border-primary cursor-pointer transition-colors">
                          <span className="text-[11px] font-bold text-slate-700 block mb-1">
                            Giấy phép ĐKKD / GPKD doanh nghiệp
                          </span>
                          <input
                            type="file"
                            accept=".pdf,image/png,image/jpeg,image/webp"
                            onChange={(e) => void handleAttachKybFile('license', e.target.files?.[0])}
                            className="text-[11px] text-slate-500 w-full file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[11px] file:font-semibold file:bg-blue-50 file:text-blue-700"
                          />
                          {kybFiles.license && (
                            <span className="text-[10px] text-emerald-700 font-semibold block mt-1 truncate">
                              ✓ {kybFiles.license.fileName}
                            </span>
                          )}
                        </label>

                        <label className="block p-2.5 rounded-xl bg-white border border-dashed border-slate-300 hover:border-primary cursor-pointer transition-colors">
                          <span className="text-[11px] font-bold text-slate-700 block mb-1">
                            CCCD / Hộ chiếu người đại diện (Mặt trước)
                          </span>
                          <input
                            type="file"
                            accept=".pdf,image/png,image/jpeg,image/webp"
                            onChange={(e) => void handleAttachKybFile('repIdFront', e.target.files?.[0])}
                            className="text-[11px] text-slate-500 w-full file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[11px] file:font-semibold file:bg-blue-50 file:text-blue-700"
                          />
                          {kybFiles.repIdFront && (
                            <span className="text-[10px] text-emerald-700 font-semibold block mt-1 truncate">
                              ✓ {kybFiles.repIdFront.fileName}
                            </span>
                          )}
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-800 block mb-2">
                        Hình Thức Bạn Quan Tâm Nhất (Có thể chọn nhiều):
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors">
                          <input
                            type="checkbox"
                            checked={formData.models.cpa}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                models: { ...formData.models, cpa: e.target.checked },
                              })
                            }
                            className="rounded text-primary focus:ring-primary"
                          />
                          <span className="text-xs text-slate-700">Hoàn tiền Online (CPA/CPS)</span>
                        </label>

                        <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors">
                          <input
                            type="checkbox"
                            checked={formData.models.o2o}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                models: { ...formData.models, o2o: e.target.checked },
                              })
                            }
                            className="rounded text-primary focus:ring-primary"
                          />
                          <span className="text-xs text-slate-700">Quét mã tại quầy Offline (O2O)</span>
                        </label>

                        <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors">
                          <input
                            type="checkbox"
                            checked={formData.models.cobrand}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                models: { ...formData.models, cobrand: e.target.checked },
                              })
                            }
                            className="rounded text-primary focus:ring-primary"
                          />
                          <span className="text-xs text-slate-700">Co-branding &amp; Mega Sale Banner</span>
                        </label>

                        <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors">
                          <input
                            type="checkbox"
                            checked={formData.models.evoucher}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                models: { ...formData.models, evoucher: e.target.checked },
                              })
                            }
                            className="rounded text-primary focus:ring-primary"
                          />
                          <span className="text-xs text-slate-700">Phát hành E-Voucher / Thẻ quà</span>
                        </label>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-primary hover:bg-primary-container text-white py-3.5 px-6 rounded-xl text-sm font-bold shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
                      >
                        {isSubmitting ? (
                          <>
                            <span className="material-symbols-outlined text-[20px] animate-spin">refresh</span>
                            <span>Đang gửi hồ sơ đăng ký...</span>
                          </>
                        ) : (
                          <>
                            <span>Gửi hồ sơ đăng ký hợp tác</span>
                            <span className="material-symbols-outlined text-[18px]">send</span>
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-[11px] text-slate-400 text-center mt-1">
                      Bằng việc nhấn đăng ký, bạn đồng ý với{' '}
                      <span className="text-primary hover:underline cursor-pointer">Điều khoản Dịch vụ Đối tác</span>{' '}
                      và chính sách bảo mật dữ liệu của Luvio.
                    </p>
                  </form>
                )}

                {/* Partner Application Status Lookup */}
                <div className="mt-8 pt-6 border-t border-slate-200">
                  <div className="text-xs font-bold text-slate-800 mb-2">
                    Tra cứu tiến độ phê duyệt hồ sơ &amp; cấp tài khoản Merchant Portal
                  </div>
                  <form onSubmit={handleLookupStatus} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      type="text"
                      required
                      value={lookupCode}
                      onChange={(e) => setLookupCode(e.target.value)}
                      placeholder="Mã hồ sơ (VD: ABC_12AB)"
                      className="sm:col-span-4 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-800 focus:outline-hidden focus:border-primary"
                    />
                    <input
                      type="email"
                      required
                      value={lookupEmail}
                      onChange={(e) => setLookupEmail(e.target.value)}
                      placeholder="Email đã đăng ký"
                      className="sm:col-span-5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:border-primary"
                    />
                    <button
                      type="submit"
                      disabled={isLookingUp}
                      className="sm:col-span-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-3 py-2 text-xs font-bold cursor-pointer disabled:opacity-60"
                    >
                      {isLookingUp ? 'Đang tra...' : 'Kiểm tra'}
                    </button>
                  </form>

                  {lookupError && (
                    <div className="mt-2.5 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                      {lookupError}
                    </div>
                  )}

                  {lookupResult && (
                    <div className="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">
                          {lookupResult.businessName} ({lookupResult.partnerCode})
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                            lookupResult.status === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-800'
                              : lookupResult.status === 'PENDING_APPROVAL'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {lookupResult.status}
                        </span>
                      </div>
                      <div className="text-slate-600">
                        Tài liệu KYB đã lưu: <strong>{lookupResult.kybDocsCount}</strong> ·{' '}
                        {lookupResult.hasMerchantAccount ? (
                          <span className="text-emerald-700 font-semibold">
                            Đã cấp tài khoản đăng nhập Merchant ({lookupResult.merchantLoginEmail} · {lookupResult.merchantAccountStatus})
                          </span>
                        ) : (
                          <span>Chưa cấp tài khoản đăng nhập Merchant Portal</span>
                        )}
                      </div>
                      {lookupResult.rejectionReason && (
                        <div className="text-rose-700">Lý do từ chối: {lookupResult.rejectionReason}</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          FAQ SECTION: Giải đáp thắc mắc của doanh nghiệp
      ========================================================================= */}
      <section className="w-full py-16 lg:py-24 bg-[#f9f9ff]">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col items-center text-center mb-12">
            <div className="px-3.5 py-1 rounded-full bg-blue-100 text-primary text-xs uppercase font-extrabold tracking-wider mb-3">
              Giải Đáp Thắc Mắc
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Câu Hỏi Thường Gặp Của Doanh Nghiệp
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Mọi điều bạn cần biết trước khi bắt đầu chương trình hợp tác cùng Luvio.
            </p>
          </div>

          <div className="flex flex-col gap-3.5">
            {faqData.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-white p-5 sm:p-6 rounded-2xl shadow-xs border border-slate-100 transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full text-left font-bold text-sm sm:text-base text-slate-900 flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <span
                      className={`material-symbols-outlined text-primary text-[22px] transition-transform duration-200 shrink-0 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    >
                      expand_more
                    </span>
                  </button>
                  {isOpen && (
                    <p className="text-xs sm:text-sm text-slate-600 mt-3.5 leading-relaxed pt-2 border-t border-slate-100 animate-in fade-in duration-150">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          CTA CLOSING BANNER
      ========================================================================= */}
      <section className="w-full py-16 bg-white border-t border-slate-100">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="bg-gradient-to-r from-blue-50 via-indigo-50/60 to-blue-100/80 p-8 sm:p-12 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-8 border border-blue-200/60">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                Sẵn sàng đưa doanh thu của bạn lên tầm cao mới?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-xl leading-relaxed">
                Gia nhập cộng đồng hơn 50.000 thương hiệu thành công trên Luvio ngay hôm nay. Đội ngũ chuyên gia của chúng tôi luôn sẵn sàng hỗ trợ bạn.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0 w-full md:w-auto">
              <button
                type="button"
                onClick={() => scrollToSection('dang-ky-doi-tac')}
                className="bg-primary hover:bg-primary-container text-white px-8 py-3.5 rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all text-center w-full md:w-auto cursor-pointer"
              >
                Bắt đầu hợp tác
              </button>
              <button
                type="button"
                onClick={handleDownloadMediaKit}
                className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-5 py-3.5 rounded-xl text-xs sm:text-sm font-bold transition-all text-center w-full md:w-auto cursor-pointer"
              >
                Tải Media Kit
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
