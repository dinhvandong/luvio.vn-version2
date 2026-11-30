import React, { useState } from 'react';
import { HighlandsLogo } from '../common/HighlandsLogo';
import { STORE_INFO } from '../../data/mockData';
import { 
  Terminal, 
  RefreshCw, 
  CheckCircle2, 
  PlusCircle, 
  QrCode,
  Sparkles,
  MapPin,
  Clock,
  Eye
} from 'lucide-react';

interface MerchantHeroProps {
  onOpenWebhookModal: () => void;
  onSyncData: () => void;
  onOpenNewBranchModal: () => void;
  onOpenStandeeModal: () => void;
  onOpenCustomerPreview?: () => void;
  isSyncing: boolean;
  activeBranchCount: number;
}

export const MerchantHero: React.FC<MerchantHeroProps> = ({
  onOpenWebhookModal,
  onSyncData,
  onOpenNewBranchModal,
  onOpenStandeeModal,
  onOpenCustomerPreview,
  isSyncing,
  activeBranchCount
}) => {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#064e3b] via-[#043e30] to-[#022c22] text-white shadow-lg border border-emerald-800/60 p-6 md:p-8">
      {/* Decorative ambient background rings */}
      <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
      <div className="absolute right-1/3 -bottom-24 w-72 h-72 rounded-full bg-teal-500/10 blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        {/* Brand Identity & Title */}
        <div className="flex items-start sm:items-center gap-4 md:gap-5">
          <HighlandsLogo size={68} className="ring-2 ring-emerald-400/30 shrink-0" />
          
          <div className="flex flex-col gap-1.5">
            {/* Diamond Partner Badge matching image_b6ee178d.png */}
            <div className="inline-flex items-center gap-1.5 self-start px-2.5 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold tracking-wide">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>{STORE_INFO.tier}</span>
            </div>

            {/* Title matching image_b6ee178d.png */}
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white">
              {STORE_INFO.displayName}
            </h1>

            {/* Description matching image_b6ee178d.png */}
            <p className="text-xs sm:text-sm text-emerald-100/80 max-w-2xl leading-relaxed">
              Quản lý chiến dịch hoàn tiền khách hàng, theo dõi đơn hàng phát sinh, gửi Webhook đối soát và đo lường doanh thu thời gian thực.
            </p>

            {/* Live Operational Quick Stats */}
            <div className="flex flex-wrap items-center gap-4 mt-1 text-[11px] text-emerald-200/70">
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3 text-emerald-400" />
                <span>{activeBranchCount} chi nhánh O2O đang kết nối</span>
              </span>
              <span className="hidden sm:inline">·</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-emerald-400" />
                <span>Kỳ đối soát: <strong>T+15 (01/11 - 15/11/2026)</strong></span>
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons matching image_b6ee178d.png */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto shrink-0">
          {/* Button: Xem Dưới Dạng Khách */}
          {onOpenCustomerPreview && (
            <button
              onClick={onOpenCustomerPreview}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all duration-150 cursor-pointer"
              title="Xem giao diện gian hàng và thực đơn dưới góc nhìn của khách hàng"
            >
              <Eye className="w-4 h-4" />
              <span>Xem Dưới Dạng Khách</span>
            </button>
          )}

          {/* Green button: Test Webhook Đơn Hàng */}
          <button
            onClick={onOpenWebhookModal}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all duration-150 cursor-pointer"
          >
            <Terminal className="w-4 h-4" />
            <span>Test Webhook Đơn Hàng</span>
          </button>

          {/* Dark translucent button: Đồng bộ */}
          <button
            onClick={onSyncData}
            disabled={isSyncing}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-700/60 active:bg-emerald-950 text-white font-semibold text-xs rounded-xl transition-all duration-150 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-emerald-400' : ''}`} />
            <span>{isSyncing ? 'Đang đồng bộ...' : 'Đồng bộ'}</span>
          </button>

          {/* Quick Standee QR Kit button */}
          <button
            onClick={onOpenStandeeModal}
            className="hidden xl:flex items-center gap-1.5 px-3 py-2.5 bg-emerald-900/40 hover:bg-emerald-900/70 border border-emerald-600/40 text-emerald-200 hover:text-white font-medium text-xs rounded-xl transition-colors cursor-pointer"
            title="In ấn Standee QR O2O chuẩn hóa cho quầy thu ngân"
          >
            <QrCode className="w-3.5 h-3.5 text-emerald-400" />
            <span>Bộ POS Kit</span>
          </button>
        </div>
      </div>
    </div>
  );
};
