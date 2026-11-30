import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { StaffItem, AdminRole } from '../../types/admin';
import {
  UserCog,
  Shield,
  Search,
  CheckCircle,
  XCircle,
  FileSpreadsheet,
  AlertTriangle,
  Lock,
  Plus
} from 'lucide-react';

export const StaffTab: React.FC = () => {
  const { staff, exportCSV, showToast, currentStaff } = useAdmin();
  const [search, setSearch] = useState('');

  const filteredStaff = staff.filter(s => {
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.roleTitle.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Nhân Viên & Ma Trận Phân Quyền (RBAC)</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Quản trị vai trò tối thiểu (Least Privilege), hạn mức ký duyệt tài chính và phạm vi dữ liệu nhân sự.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportCSV('Staff_RBAC_Matrix')}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Xuất ma trận quyền</span>
          </button>
        </div>
      </div>

      {/* RBAC Constitution Callout */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs">
        <div className="flex items-center gap-2 font-bold text-slate-900 mb-1">
          <Shield className="w-4 h-4 text-blue-600" />
          <span>Nguyên tắc cấp quyền tối thiểu (Principle of Least Privilege)</span>
        </div>
        <p className="text-slate-600 leading-relaxed text-[11px]">
          Không cấp quyền Super Admin cho tài khoản làm việc hàng ngày nếu không thực sự cần thiết. Thao tác tài chính nhạy cảm bắt buộc tuân theo hạn mức phê duyệt độc lập (Maker-Checker) và không thể tự ký duyệt nếu chính sách đòi hỏi 2 cấp.
        </p>
      </div>

      {/* Staff Directory Table with Permission Matrix */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Nhân sự</th>
                <th className="py-3 px-3">Vai trò chức năng</th>
                <th className="py-3 px-3 text-right">Hạn mức ký duyệt</th>
                <th className="py-3 px-2 text-center">Xem (View)</th>
                <th className="py-3 px-2 text-center">Sửa (Edit)</th>
                <th className="py-3 px-2 text-center">Tài chính (Approve)</th>
                <th className="py-3 px-2 text-center">Khóa User</th>
                <th className="py-3 px-2 text-center">Xuất CSV</th>
                <th className="py-3 px-4 text-right">Lần đăng nhập</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal">
              {filteredStaff.map(member => (
                <tr key={member.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
                        {member.name.slice(0, 1)}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900">{member.name}</div>
                        <div className="text-[11px] text-slate-500">{member.email}</div>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    <span className="font-semibold text-slate-800 block">{member.roleTitle}</span>
                    <span className="font-mono text-[10px] text-blue-700">{member.role}</span>
                  </td>

                  <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                    {member.financialApprovalLimit > 0 ? (
                      <span className="text-emerald-700">
                        {member.financialApprovalLimit.toLocaleString('vi-VN')} đ
                      </span>
                    ) : (
                      <span className="text-slate-400 font-normal">Không có</span>
                    )}
                  </td>

                  {/* Permission Matrix Toggles */}
                  <td className="py-3 px-2 text-center">
                    {member.permissions.canView ? (
                      <CheckCircle className="w-4 h-4 text-emerald-600 inline" />
                    ) : (
                      <XCircle className="w-4 h-4 text-slate-300 inline" />
                    )}
                  </td>

                  <td className="py-3 px-2 text-center">
                    {member.permissions.canEdit ? (
                      <CheckCircle className="w-4 h-4 text-emerald-600 inline" />
                    ) : (
                      <XCircle className="w-4 h-4 text-slate-300 inline" />
                    )}
                  </td>

                  <td className="py-3 px-2 text-center">
                    {member.permissions.canApproveFinancial ? (
                      <CheckCircle className="w-4 h-4 text-emerald-600 inline" />
                    ) : (
                      <XCircle className="w-4 h-4 text-slate-300 inline" />
                    )}
                  </td>

                  <td className="py-3 px-2 text-center">
                    {member.permissions.canSuspend ? (
                      <CheckCircle className="w-4 h-4 text-emerald-600 inline" />
                    ) : (
                      <XCircle className="w-4 h-4 text-slate-300 inline" />
                    )}
                  </td>

                  <td className="py-3 px-2 text-center">
                    {member.permissions.canExport ? (
                      <CheckCircle className="w-4 h-4 text-emerald-600 inline" />
                    ) : (
                      <XCircle className="w-4 h-4 text-slate-300 inline" />
                    )}
                  </td>

                  <td className="py-3 px-4 text-right font-mono text-[11px] text-slate-500">
                    {member.lastLogin}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
