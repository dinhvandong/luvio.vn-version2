import React, { useMemo, useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  CreatePartnerPayload,
  PartnerDocumentCategory,
  PartnerDocumentItem,
  PartnerItem,
  PartnerStatus,
  PartnerType,
} from '../../types/admin';
import {
  Search,
  CheckCircle,
  AlertTriangle,
  FileSpreadsheet,
  X,
  Play,
  Pause,
  Upload,
  Download,
  Trash2,
  ShieldCheck,
  KeyRound,
  Building2,
  UserCheck,
  Clock,
  XCircle,
  Lock,
  Unlock,
  Plus,
  Store,
} from 'lucide-react';

type ModalSectionTab = 'overview' | 'kyb' | 'account';

const DOC_CATEGORY_OPTIONS: Array<{
  value: PartnerDocumentCategory;
  scope: 'ENTERPRISE' | 'REPRESENTATIVE';
  label: string;
  required?: boolean;
}> = [
  {
    value: 'ENTERPRISE_BUSINESS_LICENSE',
    scope: 'ENTERPRISE',
    label: 'Giấy chứng nhận ĐKKD / GPKD doanh nghiệp (Bắt buộc)',
    required: true,
  },
  {
    value: 'ENTERPRISE_TAX_CERT',
    scope: 'ENTERPRISE',
    label: 'Giấy chứng nhận Mã số thuế / Hồ sơ thuế',
  },
  {
    value: 'ENTERPRISE_CONTRACT',
    scope: 'ENTERPRISE',
    label: 'Hợp đồng hợp tác / Xác nhận tài khoản doanh nghiệp',
  },
  {
    value: 'REP_ID_FRONT',
    scope: 'REPRESENTATIVE',
    label: 'CCCD / Hộ chiếu người đại diện - Mặt trước (Bắt buộc)',
    required: true,
  },
  {
    value: 'REP_ID_BACK',
    scope: 'REPRESENTATIVE',
    label: 'CCCD / Hộ chiếu người đại diện - Mặt sau',
  },
  {
    value: 'REP_AUTHORIZATION',
    scope: 'REPRESENTATIVE',
    label: 'Giấy ủy quyền / Quyết định bổ nhiệm đại diện',
  },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const PartnersTab: React.FC = () => {
  const {
    partners,
    createPartner,
    togglePartnerStatus,
    uploadPartnerDocument,
    deletePartnerDocument,
    downloadPartnerDocument,
    approvePartnerApplication,
    rejectPartnerApplication,
    provisionMerchantAccount,
    updateMerchantAccountStatus,
    exportCSV,
    showToast,
    currentStaff,
  } = useAdmin();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PartnerStatus>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | PartnerType>('ALL');
  const [selectedPartner, setSelectedPartner] = useState<PartnerItem | null>(null);
  const [modalTab, setModalTab] = useState<ModalSectionTab>('overview');

  // KYB upload state
  const [uploadCategory, setUploadCategory] = useState<PartnerDocumentCategory>(
    'ENTERPRISE_BUSINESS_LICENSE'
  );
  const [uploadNote, setUploadNote] = useState('');
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);

  // Approval / Rejection state
  const [approvalCommissionPct, setApprovalCommissionPct] = useState<string>('8');
  const [approvalNote, setApprovalNote] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [isProcessingApproval, setIsProcessingApproval] = useState(false);

  // Merchant account provisioning state
  const [merchantEmail, setMerchantEmail] = useState('');
  const [merchantOwnerName, setMerchantOwnerName] = useState('');
  const [merchantPassword, setMerchantPassword] = useState('');
  const [merchantPasswordConfirm, setMerchantPasswordConfirm] = useState('');
  const [isProvisioning, setIsProvisioning] = useState(false);

  // Create Partner / Store modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreatingPartner, setIsCreatingPartner] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createForm, setCreateForm] = useState({
    type: 'DIRECT_MERCHANT' as PartnerType,
    name: '',
    companyName: '',
    taxCode: '',
    industry: 'Ẩm thực & Đồ uống (F&B)',
    storesCount: '1',
    businessAddress: '',
    website: '',
    representative: '',
    representativePosition: 'Giám đốc / Chủ cửa hàng',
    representativeIdNumber: '',
    email: '',
    phone: '',
    commissionPct: '8',
    contractEndDate: '31/12/2027',
    status: 'ACTIVE' as 'ACTIVE' | 'PENDING_APPROVAL',
    createMerchantAccount: true,
    merchantLoginEmail: '',
    merchantPassword: '',
    merchantPasswordConfirm: '',
  });
  const [createDocs, setCreateDocs] = useState<{
    license?: { fileName: string; mimeType: string; contentBase64: string; sizeBytes: number };
    repIdFront?: { fileName: string; mimeType: string; contentBase64: string; sizeBytes: number };
  }>({});

  const pendingCount = useMemo(
    () => partners.filter((p) => p.status === 'PENDING_APPROVAL').length,
    [partners]
  );

  const filteredPartners = useMemo(() => {
    return partners.filter((p) => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (typeFilter !== 'ALL' && p.type !== typeFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.companyName.toLowerCase().includes(q) ||
          p.taxCode.includes(q) ||
          p.email.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [partners, statusFilter, typeFilter, search]);

  const openPartnerModal = (partner: PartnerItem, initialTab: ModalSectionTab = 'overview') => {
    setSelectedPartner(partner);
    setModalTab(initialTab);
    setApprovalCommissionPct(String(Number((partner.defaultCommissionRate * 100).toFixed(2))));
    setApprovalNote('');
    setRejectReason('');
    setShowRejectBox(false);
    setMerchantEmail(partner.merchantAccount?.loginEmail || partner.email);
    setMerchantOwnerName(partner.merchantAccount?.ownerName || partner.representative);
    setMerchantPassword('');
    setMerchantPasswordConfirm('');
  };

  const handleTogglePartnerStatus = async (partner: PartnerItem) => {
    if (!currentStaff.permissions.canEdit) {
      showToast('Vai trò của bạn không có quyền sửa đổi trạng thái đối tác.', 'error');
      return;
    }
    const nextStatus: PartnerStatus = partner.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    const ok = await togglePartnerStatus(partner.id, nextStatus);
    if (ok && selectedPartner && selectedPartner.id === partner.id) {
      setSelectedPartner((prev) => (prev ? { ...prev, status: nextStatus } : null));
    }
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !selectedPartner) return;

    if (!currentStaff.permissions.canEdit) {
      showToast('Vai trò của bạn không có quyền tải lên giấy tờ KYB.', 'error');
      return;
    }

    const allowedMimes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMimes.includes(file.type)) {
      showToast('Chỉ chấp nhận tệp PDF, JPG, PNG hoặc WEBP.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Kích thước tệp vượt quá giới hạn 5MB.', 'error');
      return;
    }

    setIsUploadingDoc(true);
    try {
      const contentBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Không thể đọc tệp từ máy tính.'));
        reader.readAsDataURL(file);
      });

      const updated = await uploadPartnerDocument(selectedPartner.id, {
        category: uploadCategory,
        fileName: file.name,
        mimeType: file.type,
        contentBase64,
        note: uploadNote.trim() || undefined,
      });
      if (updated) {
        setSelectedPartner(updated);
        setUploadNote('');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi tải tệp lên.', 'error');
    } finally {
      setIsUploadingDoc(false);
    }
  };

  const handleDeleteDoc = async (doc: PartnerDocumentItem) => {
    if (!selectedPartner) return;
    if (!currentStaff.permissions.canEdit) {
      showToast('Vai trò của bạn không có quyền xóa tài liệu.', 'error');
      return;
    }
    const updated = await deletePartnerDocument(selectedPartner.id, doc.id);
    if (updated) {
      setSelectedPartner(updated);
    }
  };

  const handleApprovePartner = async () => {
    if (!selectedPartner) return;
    if (!currentStaff.permissions.canEdit) {
      showToast('Vai trò của bạn không có quyền phê duyệt đối tác.', 'error');
      return;
    }
    const pct = Number(approvalCommissionPct);
    if (!Number.isFinite(pct) || pct <= 0 || pct > 50) {
      showToast('Tỷ lệ hoa hồng phải nằm trong khoảng 0.1% đến 50%.', 'error');
      return;
    }

    setIsProcessingApproval(true);
    try {
      const updated = await approvePartnerApplication(selectedPartner.id, {
        defaultCommissionRate: pct / 100,
        note: approvalNote.trim() || undefined,
      });
      if (updated) {
        setSelectedPartner(updated);
        setModalTab('account');
      }
    } finally {
      setIsProcessingApproval(false);
    }
  };

  const handleRejectPartner = async () => {
    if (!selectedPartner) return;
    if (!rejectReason.trim()) {
      showToast('Vui lòng nhập lý do từ chối hồ sơ đối tác.', 'error');
      return;
    }
    setIsProcessingApproval(true);
    try {
      const updated = await rejectPartnerApplication(selectedPartner.id, rejectReason.trim());
      if (updated) {
        setSelectedPartner(updated);
        setShowRejectBox(false);
      }
    } finally {
      setIsProcessingApproval(false);
    }
  };

  const handleProvisionAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartner) return;
    if (merchantPassword.length < 8) {
      showToast('Mật khẩu tài khoản Merchant phải tối thiểu 8 ký tự.', 'error');
      return;
    }
    if (merchantPassword !== merchantPasswordConfirm) {
      showToast('Mật khẩu xác nhận không trùng khớp.', 'error');
      return;
    }

    setIsProvisioning(true);
    try {
      const updated = await provisionMerchantAccount(selectedPartner.id, {
        loginEmail: merchantEmail.trim(),
        ownerName: merchantOwnerName.trim(),
        password: merchantPassword,
      });
      if (updated) {
        setSelectedPartner(updated);
        setMerchantPassword('');
        setMerchantPasswordConfirm('');
      }
    } finally {
      setIsProvisioning(false);
    }
  };

  const handleToggleMerchantAccountStatus = async () => {
    if (!selectedPartner || !selectedPartner.merchantAccount) return;
    const nextStatus =
      selectedPartner.merchantAccount.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    const updated = await updateMerchantAccountStatus(
      selectedPartner.id,
      nextStatus,
      nextStatus === 'SUSPENDED'
        ? 'Admin tạm khóa quyền đăng nhập Merchant Portal'
        : 'Admin kích hoạt lại quyền đăng nhập Merchant Portal'
    );
    if (updated) {
      setSelectedPartner(updated);
    }
  };

  const openCreateModal = () => {
    if (!currentStaff.permissions.canCreate) {
      showToast('Vai trò của bạn không có quyền tạo mới đối tác hoặc cửa hàng.', 'error');
      return;
    }
    setCreateError(null);
    setCreateForm({
      type: 'DIRECT_MERCHANT',
      name: '',
      companyName: '',
      taxCode: '',
      industry: 'Ẩm thực & Đồ uống (F&B)',
      storesCount: '1',
      businessAddress: '',
      website: '',
      representative: '',
      representativePosition: 'Giám đốc / Chủ cửa hàng',
      representativeIdNumber: '',
      email: '',
      phone: '',
      commissionPct: '8',
      contractEndDate: '31/12/2027',
      status: 'ACTIVE',
      createMerchantAccount: true,
      merchantLoginEmail: '',
      merchantPassword: '',
      merchantPasswordConfirm: '',
    });
    setCreateDocs({});
    setIsCreateOpen(true);
  };

  const handleCreateDocUpload = async (
    slot: 'license' | 'repIdFront',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const allowedMimes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMimes.includes(file.type)) {
      setCreateError('Chỉ chấp nhận tệp PDF, JPG, PNG hoặc WEBP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setCreateError('Kích thước tệp vượt quá giới hạn 5MB.');
      return;
    }
    try {
      const contentBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Không thể đọc tệp từ máy tính.'));
        reader.readAsDataURL(file);
      });
      setCreateError(null);
      setCreateDocs((prev) => ({
        ...prev,
        [slot]: {
          fileName: file.name,
          mimeType: file.type,
          contentBase64,
          sizeBytes: file.size,
        },
      }));
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Lỗi đọc tệp tải lên.');
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    const pct = Number(createForm.commissionPct);
    if (!Number.isFinite(pct) || pct <= 0 || pct > 50) {
      setCreateError('Tỷ lệ hoa hồng mặc định phải từ 0.1% đến 50%.');
      return;
    }
    const stores = Math.floor(Number(createForm.storesCount));
    if (!Number.isFinite(stores) || stores < 1) {
      setCreateError('Số lượng cửa hàng phải lớn hơn hoặc bằng 1.');
      return;
    }

    const shouldProvision =
      createForm.status === 'ACTIVE' && createForm.createMerchantAccount;
    if (shouldProvision) {
      if (createForm.merchantPassword.length < 8) {
        setCreateError('Mật khẩu tài khoản Merchant Portal phải tối thiểu 8 ký tự.');
        return;
      }
      if (createForm.merchantPassword !== createForm.merchantPasswordConfirm) {
        setCreateError('Mật khẩu xác nhận Merchant Portal không khớp.');
        return;
      }
    }

    const docsToSend: NonNullable<CreatePartnerPayload['documents']> = [];
    if (createDocs.license) {
      docsToSend.push({
        category: 'ENTERPRISE_BUSINESS_LICENSE',
        fileName: createDocs.license.fileName,
        mimeType: createDocs.license.mimeType,
        contentBase64: createDocs.license.contentBase64,
      });
    }
    if (createDocs.repIdFront) {
      docsToSend.push({
        category: 'REP_ID_FRONT',
        fileName: createDocs.repIdFront.fileName,
        mimeType: createDocs.repIdFront.mimeType,
        contentBase64: createDocs.repIdFront.contentBase64,
      });
    }

    const payload: CreatePartnerPayload = {
      name: createForm.name.trim(),
      companyName: createForm.companyName.trim() || createForm.name.trim(),
      taxCode: createForm.taxCode.trim(),
      type: createForm.type,
      industry: createForm.industry.trim() || undefined,
      businessAddress: createForm.businessAddress.trim() || undefined,
      representative: createForm.representative.trim(),
      representativePosition: createForm.representativePosition.trim() || undefined,
      representativeIdNumber: createForm.representativeIdNumber.trim() || undefined,
      email: createForm.email.trim(),
      phone: createForm.phone.trim(),
      website: createForm.website.trim() || undefined,
      defaultCommissionRate: pct / 100,
      storesCount: stores,
      contractEndDate: createForm.contractEndDate.trim() || undefined,
      status: createForm.status,
      documents: docsToSend.length > 0 ? docsToSend : undefined,
      merchantAccount: shouldProvision
        ? {
            create: true,
            loginEmail: (createForm.merchantLoginEmail || createForm.email).trim(),
            ownerName: createForm.representative.trim(),
            password: createForm.merchantPassword,
          }
        : undefined,
    };

    setIsCreatingPartner(true);
    try {
      const created = await createPartner(payload);
      if (created) {
        setIsCreateOpen(false);
        openPartnerModal(created, created.status === 'PENDING_APPROVAL' ? 'kyb' : 'overview');
      }
    } finally {
      setIsCreatingPartner(false);
    }
  };

  const docs = selectedPartner?.kybDocuments || [];
  const enterpriseDocs = docs.filter((d) => d.scope === 'ENTERPRISE');
  const representativeDocs = docs.filter((d) => d.scope === 'REPRESENTATIVE');
  const hasLicense = docs.some((d) => d.category === 'ENTERPRISE_BUSINESS_LICENSE');
  const hasRepId = docs.some((d) => d.category === 'REP_ID_FRONT' || d.category === 'REP_ID_BACK');
  const isKybReady = hasLicense && hasRepId;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Đối Tác, Thẩm Định KYB &amp; Cấp Tài Khoản Merchant
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Tiếp nhận đăng ký từ <code>/partner</code>, kiểm tra &amp; tải lên giấy tờ doanh nghiệp + người đại diện, phê duyệt và cấp quyền đăng nhập <code>frontend_merchant</code>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={openCreateModal}
            className="px-3.5 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tạo Đối Tác / Cửa Hàng</span>
          </button>

          <button
            onClick={() => exportCSV('Partners_Directory')}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Xuất báo cáo</span>
          </button>
        </div>
      </div>

      {/* Quick Queue Strip */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <button
          onClick={() => setStatusFilter('ALL')}
          className={`px-3 py-1.5 rounded-lg font-medium border transition-colors cursor-pointer ${
            statusFilter === 'ALL'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          Tất cả ({partners.length})
        </button>

        <button
          onClick={() => setStatusFilter('PENDING_APPROVAL')}
          className={`px-3 py-1.5 rounded-lg font-medium border transition-colors flex items-center gap-1.5 cursor-pointer ${
            statusFilter === 'PENDING_APPROVAL'
              ? 'bg-amber-600 text-white border-amber-600'
              : pendingCount > 0
                ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Chờ phê duyệt KYB ({pendingCount})</span>
        </button>

        <button
          onClick={() => setStatusFilter('ACTIVE')}
          className={`px-3 py-1.5 rounded-lg font-medium border transition-colors cursor-pointer ${
            statusFilter === 'ACTIVE'
              ? 'bg-emerald-700 text-white border-emerald-700'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          Đang hoạt động ({partners.filter((p) => p.status === 'ACTIVE').length})
        </button>

        <button
          onClick={() => setStatusFilter('PAUSED')}
          className={`px-3 py-1.5 rounded-lg font-medium border transition-colors cursor-pointer ${
            statusFilter === 'PAUSED'
              ? 'bg-slate-700 text-white border-slate-700'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          Tạm dừng ({partners.filter((p) => p.status === 'PAUSED').length})
        </button>
      </div>

      {/* Filter Row */}
      <div className="bg-white p-3.5 border border-slate-200 rounded-xl shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative w-full max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo tên đối tác, mã hồ sơ, MST, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | PartnerStatus)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 outline-none"
          >
            <option value="ALL">Mọi trạng thái</option>
            <option value="PENDING_APPROVAL">Chờ phê duyệt KYB</option>
            <option value="ACTIVE">Đang hoạt động</option>
            <option value="PAUSED">Tạm dừng</option>
            <option value="TERMINATED">Đã từ chối / Ngừng hợp tác</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'ALL' | PartnerType)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 outline-none"
          >
            <option value="ALL">Mọi loại hình</option>
            <option value="ECOMMERCE_PLATFORM">Sàn TMĐT</option>
            <option value="DIRECT_MERCHANT">Nhãn hàng trực tiếp</option>
            <option value="AFFILIATE_NETWORK">Mạng Affiliate</option>
          </select>
        </div>
      </div>

      {/* Partners Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Đối tác</th>
                <th className="py-3 px-3">Pháp nhân &amp; Đại diện</th>
                <th className="py-3 px-3">Trạng thái</th>
                <th className="py-3 px-3">Hồ sơ KYB</th>
                <th className="py-3 px-3">Tài khoản Merchant</th>
                <th className="py-3 px-3 text-right">Tổng GMV</th>
                <th className="py-3 px-4 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal">
              {filteredPartners.map((p) => {
                const pDocs = p.kybDocuments || [];
                const pHasLic = pDocs.some((d) => d.category === 'ENTERPRISE_BUSINESS_LICENSE');
                const pHasRep = pDocs.some(
                  (d) => d.category === 'REP_ID_FRONT' || d.category === 'REP_ID_BACK'
                );
                const kybComplete = pHasLic && pHasRep;

                return (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center font-bold text-blue-700 shrink-0">
                          {p.code.slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">{p.name}</div>
                          <div className="font-mono text-[11px] text-slate-500">{p.code}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="text-slate-800 font-medium truncate max-w-[200px]">
                        {p.companyName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        MST: <span className="font-mono">{p.taxCode}</span> · {p.representative}
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      {p.status === 'ACTIVE' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                          <CheckCircle className="w-3 h-3" /> Đang hoạt động
                        </span>
                      )}
                      {p.status === 'PENDING_APPROVAL' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                          <Clock className="w-3 h-3" /> Chờ phê duyệt
                        </span>
                      )}
                      {p.status === 'PAUSED' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-100 border border-slate-300 px-2 py-0.5 rounded">
                          <Pause className="w-3 h-3" /> Tạm dừng
                        </span>
                      )}
                      {p.status === 'TERMINATED' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded">
                          <XCircle className="w-3 h-3" /> Đã từ chối / Ngừng
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[11px] font-medium ${
                            kybComplete ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {pDocs.length} tài liệu
                        </span>
                        <span className="text-[10px] text-slate-500">
                          ({kybComplete ? 'Đủ GPKD & CCCD' : 'Thiếu giấy tờ'})
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      {p.merchantAccount ? (
                        <div>
                          <span
                            className={`text-[11px] font-semibold flex items-center gap-1 ${
                              p.merchantAccount.status === 'ACTIVE'
                                ? 'text-emerald-700'
                                : 'text-rose-700'
                            }`}
                          >
                            <KeyRound className="w-3 h-3" />
                            {p.merchantAccount.status === 'ACTIVE'
                              ? 'Đã cấp quyền login'
                              : 'Đang tạm khóa'}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500 block truncate max-w-[170px]">
                            {p.merchantAccount.loginEmail}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">Chưa cấp tài khoản</span>
                      )}
                    </td>

                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                      {(p.totalGmv / 1000000000).toFixed(2)} Tỷ
                    </td>

                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() =>
                          openPartnerModal(
                            p,
                            p.status === 'PENDING_APPROVAL' ? 'kyb' : 'overview'
                          )
                        }
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded border transition-colors cursor-pointer ${
                          p.status === 'PENDING_APPROVAL'
                            ? 'bg-amber-600 hover:bg-amber-700 text-white border-amber-600'
                            : 'text-blue-700 hover:bg-blue-50 border-blue-200'
                        }`}
                      >
                        {p.status === 'PENDING_APPROVAL'
                          ? 'Thẩm định & Duyệt'
                          : 'Hồ sơ, KYB & TK'}
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredPartners.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    Không có đối tác nào phù hợp với bộ lọc hiện tại.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Partner Detail, KYB Upload & Merchant Account Provisioning Modal */}
      {selectedPartner && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden text-xs">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
                  {selectedPartner.code.slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-slate-900 truncate">
                      {selectedPartner.name}
                    </h3>
                    <span className="font-mono text-[11px] text-slate-500">
                      ({selectedPartner.code})
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        selectedPartner.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : selectedPartner.status === 'PENDING_APPROVAL'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {selectedPartner.status}
                    </span>
                  </div>
                  <div className="text-slate-500 text-[11px] mt-0.5 truncate">
                    {selectedPartner.companyName} · MST: {selectedPartner.taxCode}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedPartner(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/50 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Section Tabs */}
            <div className="px-4 border-b border-slate-200 bg-white flex items-center gap-4">
              <button
                onClick={() => setModalTab('overview')}
                className={`py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                  modalTab === 'overview'
                    ? 'border-blue-600 text-blue-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                1. Thông tin Pháp nhân
              </button>
              <button
                onClick={() => setModalTab('kyb')}
                className={`py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
                  modalTab === 'kyb'
                    ? 'border-blue-600 text-blue-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>2. Giấy tờ KYB ({docs.length})</span>
                {!isKybReady && (
                  <span className="w-2 h-2 rounded-full bg-amber-500" title="Thiếu giấy tờ bắt buộc" />
                )}
              </button>
              <button
                onClick={() => setModalTab('account')}
                className={`py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
                  modalTab === 'account'
                    ? 'border-blue-600 text-blue-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>3. Phê duyệt &amp; Tài khoản Merchant</span>
                {selectedPartner.merchantAccount && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                )}
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {/* TAB 1: LEGAL & TECHNICAL OVERVIEW */}
              {modalTab === 'overview' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                    <div>
                      <span className="text-slate-500 block text-[11px]">Tên doanh nghiệp pháp nhân</span>
                      <span className="font-semibold text-slate-900">{selectedPartner.companyName}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Mã số thuế</span>
                      <span className="font-mono font-semibold text-slate-900">{selectedPartner.taxCode}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Người đại diện doanh nghiệp</span>
                      <span className="font-semibold text-slate-900">
                        {selectedPartner.representative}
                        {selectedPartner.representativePosition ? ` (${selectedPartner.representativePosition})` : ''}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Số CCCD / Hộ chiếu đại diện</span>
                      <span className="font-mono font-semibold text-slate-800">
                        {selectedPartner.representativeIdNumber || 'Chưa cập nhật'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Email liên hệ</span>
                      <span className="font-semibold text-slate-800">{selectedPartner.email}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Số điện thoại</span>
                      <span className="font-semibold text-slate-800">{selectedPartner.phone}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Địa chỉ trụ sở</span>
                      <span className="font-medium text-slate-800">
                        {selectedPartner.businessAddress || 'Chưa cung cấp'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Website / Lĩnh vực</span>
                      <span className="font-medium text-slate-800">
                        {selectedPartner.website || '—'} {selectedPartner.industry ? `· ${selectedPartner.industry}` : ''}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Phiên bản hợp đồng</span>
                      <span className="font-semibold text-blue-700">{selectedPartner.contractVersion}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Hoa hồng mặc định / Thời hạn</span>
                      <span className="font-semibold text-slate-800">
                        {(selectedPartner.defaultCommissionRate * 100).toFixed(1)}% · {selectedPartner.contractEndDate}
                      </span>
                    </div>
                  </div>

                  {selectedPartner.approvedAt && (
                    <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between">
                      <span>
                        Đã phê duyệt bởi <strong>{selectedPartner.approvedBy}</strong>
                      </span>
                      <span className="font-mono text-[11px]">{selectedPartner.approvedAt}</span>
                    </div>
                  )}

                  {selectedPartner.rejectionReason && (
                    <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-900">
                      <strong>Lý do từ chối:</strong> {selectedPartner.rejectionReason}
                    </div>
                  )}

                  <div className="border border-slate-200 rounded-lg p-3">
                    <div className="font-semibold text-slate-900 mb-2 flex items-center justify-between">
                      <span>Thông số Kỹ thuật &amp; Tích hợp API/Webhook</span>
                      <span className="text-[11px] text-slate-500">SHA-256 Signature</span>
                    </div>
                    <div className="space-y-2 text-slate-600">
                      <div className="flex items-center justify-between bg-slate-50 p-2 rounded">
                        <span>Webhook Endpoint:</span>
                        <span className="font-mono text-slate-800 text-[11px] truncate max-w-xs">
                          {selectedPartner.webhookUrl || 'Chưa cấu hình'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between bg-slate-50 p-2 rounded">
                        <span>API Key Status:</span>
                        <span className="font-mono text-slate-800 text-[11px]">
                          {selectedPartner.apiKeyStatus}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* TAB 2: KYB DOCUMENTS (ENTERPRISE + REPRESENTATIVE) */}
              {modalTab === 'kyb' && (
                <div className="space-y-4">
                  {/* Checklist Status */}
                  <div
                    className={`p-3 rounded-lg border flex flex-wrap items-center justify-between gap-2 ${
                      isKybReady
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold">
                      {isKybReady ? (
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                      )}
                      <span>
                        {isKybReady
                          ? 'Hồ sơ KYB đã có đủ giấy tờ pháp nhân và người đại diện bắt buộc.'
                          : 'Yêu cầu tối thiểu 01 GPKD/ĐKKD doanh nghiệp và 01 CCCD/Hộ chiếu người đại diện trước khi phê duyệt.'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-medium">
                      <span className={hasLicense ? 'text-emerald-700' : 'text-amber-700'}>
                        {hasLicense ? '✓ ĐKKD Doanh nghiệp' : '○ Thiếu ĐKKD'}
                      </span>
                      <span className={hasRepId ? 'text-emerald-700' : 'text-amber-700'}>
                        {hasRepId ? '✓ CCCD Người đại diện' : '○ Thiếu CCCD Đại diện'}
                      </span>
                    </div>
                  </div>

                  {/* Upload Box */}
                  <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50 space-y-3">
                    <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5 text-blue-600" />
                      <span>Tải lên tài liệu doanh nghiệp / người đại diện (PDF, JPG, PNG, WEBP ≤ 5MB)</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                      <select
                        value={uploadCategory}
                        onChange={(e) => setUploadCategory(e.target.value as PartnerDocumentCategory)}
                        className="sm:col-span-6 bg-white border border-slate-200 rounded-lg px-2.5 py-2 text-slate-800 outline-none"
                      >
                        {DOC_CATEGORY_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            [{opt.scope === 'ENTERPRISE' ? 'Doanh nghiệp' : 'Đại diện'}] {opt.label}
                          </option>
                        ))}
                      </select>

                      <input
                        type="text"
                        value={uploadNote}
                        onChange={(e) => setUploadNote(e.target.value)}
                        placeholder="Ghi chú xác minh (tùy chọn)..."
                        className="sm:col-span-4 bg-white border border-slate-200 rounded-lg px-2.5 py-2 text-slate-800 outline-none"
                      />

                      <label
                        className={`sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer transition-colors ${
                          isUploadingDoc ? 'opacity-60 pointer-events-none' : ''
                        }`}
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isUploadingDoc ? 'Đang lưu...' : 'Chọn tệp'}</span>
                        <input
                          type="file"
                          accept=".pdf,image/png,image/jpeg,image/webp"
                          onChange={(e) => void handleUploadFile(e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Enterprise Documents Group */}
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 font-semibold text-slate-800 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-blue-600" />
                      <span>Giấy tờ phía Doanh nghiệp ({enterpriseDocs.length})</span>
                    </div>
                    {enterpriseDocs.length === 0 ? (
                      <div className="p-4 text-center text-slate-400">
                        Chưa có giấy tờ doanh nghiệp nào được tải lên.
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {enterpriseDocs.map((doc) => (
                          <div
                            key={doc.id}
                            className="p-3 flex items-center justify-between gap-3 hover:bg-slate-50"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 truncate">
                                {doc.title}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate">
                                <span className="font-mono text-slate-700">{doc.fileName}</span> ·{' '}
                                {formatFileSize(doc.sizeBytes)} · Tải bởi {doc.uploadedBy} ({doc.uploadedAt})
                              </div>
                              {doc.note && (
                                <div className="text-[11px] text-blue-700 mt-0.5">
                                  Ghi chú: {doc.note}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                onClick={() =>
                                  void downloadPartnerDocument(selectedPartner.id, doc.id, doc.fileName)
                                }
                                className="px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-medium flex items-center gap-1 cursor-pointer"
                              >
                                <Download className="w-3 h-3" /> Tải xem
                              </button>
                              <button
                                onClick={() => void handleDeleteDoc(doc)}
                                className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                                title="Xóa tài liệu"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Representative Documents Group */}
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 font-semibold text-slate-800 flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Giấy tờ phía Người đại diện doanh nghiệp ({representativeDocs.length})</span>
                    </div>
                    {representativeDocs.length === 0 ? (
                      <div className="p-4 text-center text-slate-400">
                        Chưa có giấy tờ người đại diện nào được tải lên.
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {representativeDocs.map((doc) => (
                          <div
                            key={doc.id}
                            className="p-3 flex items-center justify-between gap-3 hover:bg-slate-50"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 truncate">
                                {doc.title}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate">
                                <span className="font-mono text-slate-700">{doc.fileName}</span> ·{' '}
                                {formatFileSize(doc.sizeBytes)} · Tải bởi {doc.uploadedBy} ({doc.uploadedAt})
                              </div>
                              {doc.note && (
                                <div className="text-[11px] text-blue-700 mt-0.5">
                                  Ghi chú: {doc.note}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                onClick={() =>
                                  void downloadPartnerDocument(selectedPartner.id, doc.id, doc.fileName)
                                }
                                className="px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-medium flex items-center gap-1 cursor-pointer"
                              >
                                <Download className="w-3 h-3" /> Tải xem
                              </button>
                              <button
                                onClick={() => void handleDeleteDoc(doc)}
                                className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                                title="Xóa tài liệu"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: APPROVAL & MERCHANT PORTAL ACCOUNT PROVISIONING */}
              {modalTab === 'account' && (
                <div className="space-y-4">
                  {/* Step 1: Partner Approval */}
                  <div className="border border-slate-200 rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">
                          Bước 1: Phê duyệt hồ sơ Đối tác
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          Chỉ đối tác đã kiểm tra đủ giấy tờ KYB và chuyển sang trạng thái ACTIVE mới được cấp tài khoản đăng nhập Merchant Portal.
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded font-bold text-[11px] ${
                          selectedPartner.status === 'ACTIVE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {selectedPartner.status}
                      </span>
                    </div>

                    {selectedPartner.status !== 'ACTIVE' ? (
                      <div className="space-y-3 pt-2 border-t border-slate-100">
                        {!isKybReady && (
                          <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 flex items-center justify-between">
                            <span>
                              Chưa đủ giấy tờ KYB bắt buộc (ĐKKD doanh nghiệp + CCCD người đại diện).
                            </span>
                            <button
                              onClick={() => setModalTab('kyb')}
                              className="px-2.5 py-1 rounded bg-amber-600 text-white font-semibold cursor-pointer"
                            >
                              Tải giấy tờ ngay
                            </button>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                              Tỷ lệ hoa hồng hợp đồng (% GMV)
                            </label>
                            <input
                              type="number"
                              step="0.5"
                              min="0.5"
                              max="50"
                              value={approvalCommissionPct}
                              onChange={(e) => setApprovalCommissionPct(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-900 font-mono outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                              Ghi chú thẩm định phê duyệt
                            </label>
                            <input
                              type="text"
                              value={approvalNote}
                              onChange={(e) => setApprovalNote(e.target.value)}
                              placeholder="Đã đối chiếu GPKD và CCCD người đại diện"
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-900 outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => void handleApprovePartner()}
                            disabled={isProcessingApproval || !isKybReady}
                            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold flex items-center gap-1.5 cursor-pointer"
                          >
                            <ShieldCheck className="w-4 h-4" />
                            <span>
                              {isProcessingApproval ? 'Đang phê duyệt...' : 'Phê duyệt Đối tác (ACTIVE)'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setShowRejectBox((prev) => !prev)}
                            className="px-3.5 py-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold cursor-pointer"
                          >
                            Từ chối hồ sơ
                          </button>
                        </div>

                        {showRejectBox && (
                          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg space-y-2">
                            <input
                              type="text"
                              value={rejectReason}
                              onChange={(e) => setRejectReason(e.target.value)}
                              placeholder="Nhập lý do từ chối hồ sơ đối tác..."
                              className="w-full bg-white border border-rose-200 rounded-lg px-3 py-1.5 text-slate-900 outline-none"
                            />
                            <button
                              onClick={() => void handleRejectPartner()}
                              disabled={isProcessingApproval}
                              className="px-3 py-1.5 rounded bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
                            >
                              Xác nhận từ chối
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-3 flex items-center justify-between">
                        <span>
                          Đối tác đã được phê duyệt ({selectedPartner.approvedAt || 'ACTIVE'}). Sẵn sàng cấp tài khoản Merchant.
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Step 2: Provision Merchant Portal Account */}
                  <div className="border border-slate-200 rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">
                          Bước 2: Cấp tài khoản đăng nhập Cổng Doanh nghiệp (frontend_merchant)
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          Doanh nghiệp chỉ có thể đăng nhập vào <code>frontend_merchant</code> bằng tài khoản đã được Admin tạo tại đây.
                        </p>
                      </div>
                    </div>

                    {selectedPartner.merchantAccount && (
                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="font-semibold text-slate-900 flex items-center gap-2">
                            <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                            <span className="font-mono">{selectedPartner.merchantAccount.loginEmail}</span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                selectedPartner.merchantAccount.status === 'ACTIVE'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {selectedPartner.merchantAccount.status}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Chủ tài khoản: <strong>{selectedPartner.merchantAccount.ownerName}</strong> · Cấp bởi{' '}
                            {selectedPartner.merchantAccount.createdByStaffName} ({selectedPartner.merchantAccount.updatedAt})
                            {selectedPartner.merchantAccount.lastLogin
                              ? ` · Đăng nhập gần nhất: ${selectedPartner.merchantAccount.lastLogin}`
                              : ' · Chưa từng đăng nhập'}
                          </div>
                        </div>

                        <button
                          onClick={() => void handleToggleMerchantAccountStatus()}
                          className={`px-3 py-1.5 rounded-lg font-semibold text-white flex items-center gap-1.5 cursor-pointer ${
                            selectedPartner.merchantAccount.status === 'ACTIVE'
                              ? 'bg-rose-600 hover:bg-rose-700'
                              : 'bg-emerald-600 hover:bg-emerald-700'
                          }`}
                        >
                          {selectedPartner.merchantAccount.status === 'ACTIVE' ? (
                            <>
                              <Lock className="w-3.5 h-3.5" /> Tạm khóa đăng nhập
                            </>
                          ) : (
                            <>
                              <Unlock className="w-3.5 h-3.5" /> Mở lại đăng nhập
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    <form onSubmit={handleProvisionAccount} className="space-y-3 pt-2 border-t border-slate-100">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Email đăng nhập Merchant Portal *
                          </label>
                          <input
                            type="email"
                            required
                            disabled={selectedPartner.status !== 'ACTIVE'}
                            value={merchantEmail}
                            onChange={(e) => setMerchantEmail(e.target.value)}
                            placeholder="merchant@doanhnghiep.vn"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-900 outline-none disabled:opacity-60"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Tên người quản trị doanh nghiệp *
                          </label>
                          <input
                            type="text"
                            required
                            disabled={selectedPartner.status !== 'ACTIVE'}
                            value={merchantOwnerName}
                            onChange={(e) => setMerchantOwnerName(e.target.value)}
                            placeholder="Nguyễn Văn A"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-900 outline-none disabled:opacity-60"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            {selectedPartner.merchantAccount
                              ? 'Mật khẩu mới (tối thiểu 8 ký tự) *'
                              : 'Mật khẩu khởi tạo (tối thiểu 8 ký tự) *'}
                          </label>
                          <input
                            type="password"
                            required
                            minLength={8}
                            disabled={selectedPartner.status !== 'ACTIVE'}
                            value={merchantPassword}
                            onChange={(e) => setMerchantPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-900 outline-none disabled:opacity-60"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Xác nhận mật khẩu *
                          </label>
                          <input
                            type="password"
                            required
                            minLength={8}
                            disabled={selectedPartner.status !== 'ACTIVE'}
                            value={merchantPasswordConfirm}
                            onChange={(e) => setMerchantPasswordConfirm(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-900 outline-none disabled:opacity-60"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={selectedPartner.status !== 'ACTIVE' || isProvisioning}
                        className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>
                          {isProvisioning
                            ? 'Đang lưu tài khoản...'
                            : selectedPartner.merchantAccount
                              ? 'Cập nhật / Đặt lại mật khẩu tài khoản Merchant'
                              : 'Tạo tài khoản đăng nhập frontend_merchant'}
                        </span>
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">
                Trạng thái đối tác: <strong className="text-slate-800">{selectedPartner.status}</strong>
              </span>
              <div className="flex items-center gap-2">
                {(selectedPartner.status === 'ACTIVE' || selectedPartner.status === 'PAUSED') && (
                  <button
                    onClick={() => void handleTogglePartnerStatus(selectedPartner)}
                    className={`px-3 py-1.5 font-medium rounded-lg text-white transition-colors flex items-center gap-1.5 cursor-pointer ${
                      selectedPartner.status === 'ACTIVE'
                        ? 'bg-amber-600 hover:bg-amber-700'
                        : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    {selectedPartner.status === 'ACTIVE' ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Tạm dừng đối tác</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Kích hoạt lại đối tác</span>
                      </>
                    )}
                  </button>
                )}
                <button
                  onClick={() => setSelectedPartner(null)}
                  className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Create Partner / Store Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateSubmit}
            className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden text-xs"
          >
            {/* Header */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Store className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Tạo Mới Đối Tác / Cửa Hàng
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Khởi tạo trực tiếp hồ sơ doanh nghiệp, cửa hàng &amp; tùy chọn cấp tài khoản Merchant Portal qua Backend API.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto space-y-5">
              {createError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>{createError}</span>
                </div>
              )}

              {/* Section 1: Business & Store Info */}
              <div className="space-y-3">
                <div className="font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <Building2 className="w-4 h-4 text-blue-600" />
                  <span>1. Thông tin Đối tác / Cửa hàng &amp; Pháp nhân</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Loại hình đối tác *
                    </label>
                    <select
                      value={createForm.type}
                      onChange={(e) =>
                        setCreateForm((prev) => ({
                          ...prev,
                          type: e.target.value as PartnerType,
                        }))
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                    >
                      <option value="DIRECT_MERCHANT">Cửa hàng / Nhãn hàng trực tiếp</option>
                      <option value="ECOMMERCE_PLATFORM">Sàn Thương mại điện tử</option>
                      <option value="AFFILIATE_NETWORK">Mạng lưới Affiliate</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Tên cửa hàng / Thương hiệu hiển thị *
                    </label>
                    <input
                      type="text"
                      required
                      value={createForm.name}
                      onChange={(e) =>
                        setCreateForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="VD: Highlands Coffee Q.1"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Tên pháp nhân công ty
                    </label>
                    <input
                      type="text"
                      value={createForm.companyName}
                      onChange={(e) =>
                        setCreateForm((prev) => ({ ...prev, companyName: e.target.value }))
                      }
                      placeholder="Mặc định theo tên thương hiệu"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Mã số thuế (10–14 số) *
                    </label>
                    <input
                      type="text"
                      required
                      value={createForm.taxCode}
                      onChange={(e) =>
                        setCreateForm((prev) => ({ ...prev, taxCode: e.target.value }))
                      }
                      placeholder="VD: 0312345678"
                      className="w-full font-mono bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Ngành hàng / Lĩnh vực
                    </label>
                    <input
                      type="text"
                      value={createForm.industry}
                      onChange={(e) =>
                        setCreateForm((prev) => ({ ...prev, industry: e.target.value }))
                      }
                      placeholder="VD: Ẩm thực & F&B, Thời trang..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Số lượng cửa hàng / Điểm bán *
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={createForm.storesCount}
                      onChange={(e) =>
                        setCreateForm((prev) => ({ ...prev, storesCount: e.target.value }))
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1">
                      Địa chỉ cửa hàng / Trụ sở chính
                    </label>
                    <input
                      type="text"
                      value={createForm.businessAddress}
                      onChange={(e) =>
                        setCreateForm((prev) => ({
                          ...prev,
                          businessAddress: e.target.value,
                        }))
                      }
                      placeholder="VD: 123 Nguyễn Huệ, P. Bến Nghé, Q.1, TP.HCM"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Website / Fanpage
                    </label>
                    <input
                      type="text"
                      value={createForm.website}
                      onChange={(e) =>
                        setCreateForm((prev) => ({ ...prev, website: e.target.value }))
                      }
                      placeholder="https://..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Legal Representative */}
              <div className="space-y-3">
                <div className="font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <UserCheck className="w-4 h-4 text-blue-600" />
                  <span>2. Người đại diện &amp; Liên hệ</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Họ tên người đại diện *
                    </label>
                    <input
                      type="text"
                      required
                      value={createForm.representative}
                      onChange={(e) =>
                        setCreateForm((prev) => ({
                          ...prev,
                          representative: e.target.value,
                        }))
                      }
                      placeholder="VD: Nguyễn Văn Minh"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Chức vụ</label>
                    <input
                      type="text"
                      value={createForm.representativePosition}
                      onChange={(e) =>
                        setCreateForm((prev) => ({
                          ...prev,
                          representativePosition: e.target.value,
                        }))
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Số CCCD / Hộ chiếu
                    </label>
                    <input
                      type="text"
                      value={createForm.representativeIdNumber}
                      onChange={(e) =>
                        setCreateForm((prev) => ({
                          ...prev,
                          representativeIdNumber: e.target.value,
                        }))
                      }
                      placeholder="12 chữ số CCCD"
                      className="w-full font-mono bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Email doanh nghiệp *
                    </label>
                    <input
                      type="email"
                      required
                      value={createForm.email}
                      onChange={(e) =>
                        setCreateForm((prev) => ({
                          ...prev,
                          email: e.target.value,
                          merchantLoginEmail:
                            prev.merchantLoginEmail === prev.email || !prev.merchantLoginEmail
                              ? e.target.value
                              : prev.merchantLoginEmail,
                        }))
                      }
                      placeholder="partner@company.vn"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Số điện thoại liên hệ *
                    </label>
                    <input
                      type="tel"
                      required
                      value={createForm.phone}
                      onChange={(e) =>
                        setCreateForm((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      placeholder="090xxxxxxx"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Contract, Commission & KYB Docs */}
              <div className="space-y-3">
                <div className="font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>3. Cấu hình Hợp đồng, Trạng thái &amp; Tài liệu KYB (tùy chọn)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Hoa hồng mặc định (%) *
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      max="50"
                      required
                      value={createForm.commissionPct}
                      onChange={(e) =>
                        setCreateForm((prev) => ({ ...prev, commissionPct: e.target.value }))
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Thời hạn hợp đồng
                    </label>
                    <input
                      type="text"
                      value={createForm.contractEndDate}
                      onChange={(e) =>
                        setCreateForm((prev) => ({
                          ...prev,
                          contractEndDate: e.target.value,
                        }))
                      }
                      placeholder="31/12/2027"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Trạng thái khởi tạo *
                    </label>
                    <select
                      value={createForm.status}
                      onChange={(e) =>
                        setCreateForm((prev) => ({
                          ...prev,
                          status: e.target.value as 'ACTIVE' | 'PENDING_APPROVAL',
                        }))
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                    >
                      <option value="ACTIVE">Kích hoạt ngay (ACTIVE)</option>
                      <option value="PENDING_APPROVAL">Đưa vào hàng đợi duyệt KYB</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <label className="border border-dashed border-slate-300 rounded-lg p-3 bg-slate-50 hover:bg-white cursor-pointer flex items-center justify-between gap-2 transition-colors">
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800">
                        Giấy phép ĐKKD / GPKD doanh nghiệp
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {createDocs.license
                          ? `${createDocs.license.fileName} (${formatFileSize(createDocs.license.sizeBytes)})`
                          : 'PDF, JPG, PNG, WEBP (tối đa 5MB)'}
                      </div>
                    </div>
                    <Upload className="w-4 h-4 text-blue-600 shrink-0" />
                    <input
                      type="file"
                      accept=".pdf,image/jpeg,image/png,image/webp"
                      onChange={(e) => void handleCreateDocUpload('license', e)}
                      className="hidden"
                    />
                  </label>

                  <label className="border border-dashed border-slate-300 rounded-lg p-3 bg-slate-50 hover:bg-white cursor-pointer flex items-center justify-between gap-2 transition-colors">
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800">
                        CCCD / Hộ chiếu người đại diện
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {createDocs.repIdFront
                          ? `${createDocs.repIdFront.fileName} (${formatFileSize(createDocs.repIdFront.sizeBytes)})`
                          : 'PDF, JPG, PNG, WEBP (tối đa 5MB)'}
                      </div>
                    </div>
                    <Upload className="w-4 h-4 text-blue-600 shrink-0" />
                    <input
                      type="file"
                      accept=".pdf,image/jpeg,image/png,image/webp"
                      onChange={(e) => void handleCreateDocUpload('repIdFront', e)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Section 4: Optional immediate Merchant Portal account */}
              {createForm.status === 'ACTIVE' && (
                <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/70 space-y-3">
                  <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-900">
                    <input
                      type="checkbox"
                      checked={createForm.createMerchantAccount}
                      onChange={(e) =>
                        setCreateForm((prev) => ({
                          ...prev,
                          createMerchantAccount: e.target.checked,
                        }))
                      }
                      className="rounded border-slate-300 text-blue-600"
                    />
                    <KeyRound className="w-4 h-4 text-blue-600" />
                    <span>Cấp luôn tài khoản đăng nhập Merchant Portal (frontend_merchant)</span>
                  </label>

                  {createForm.createMerchantAccount && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Email đăng nhập *
                        </label>
                        <input
                          type="email"
                          required
                          value={createForm.merchantLoginEmail}
                          onChange={(e) =>
                            setCreateForm((prev) => ({
                              ...prev,
                              merchantLoginEmail: e.target.value,
                            }))
                          }
                          placeholder="merchant@company.vn"
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Mật khẩu (tối thiểu 8 ký tự) *
                        </label>
                        <input
                          type="password"
                          required
                          minLength={8}
                          value={createForm.merchantPassword}
                          onChange={(e) =>
                            setCreateForm((prev) => ({
                              ...prev,
                              merchantPassword: e.target.value,
                            }))
                          }
                          placeholder="Nhập mật khẩu Merchant"
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Xác nhận mật khẩu *
                        </label>
                        <input
                          type="password"
                          required
                          minLength={8}
                          value={createForm.merchantPasswordConfirm}
                          onChange={(e) =>
                            setCreateForm((prev) => ({
                              ...prev,
                              merchantPasswordConfirm: e.target.value,
                            }))
                          }
                          placeholder="Nhập lại mật khẩu"
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-lg font-medium cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={isCreatingPartner}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isCreatingPartner ? 'Đang lưu...' : 'Tạo Đối Tác / Cửa Hàng'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
