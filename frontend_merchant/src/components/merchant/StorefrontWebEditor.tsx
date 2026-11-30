import React, { useState } from 'react';
import { StorefrontProfile, StorefrontProduct } from '../../types/merchant';
import { HighlandsLogo } from '../common/HighlandsLogo';
import { 
  Store, 
  Sparkles, 
  Tag, 
  Percent, 
  Coffee, 
  Eye, 
  Save, 
  RotateCcw, 
  Plus, 
  Trash2, 
  Check, 
  CheckCircle2, 
  ExternalLink, 
  Globe, 
  Clock, 
  Phone, 
  MapPin, 
  Flame,
  ShoppingBag,
  Info
} from 'lucide-react';

interface StorefrontWebEditorProps {
  profile: StorefrontProfile;
  onSaveProfile: (updated: StorefrontProfile) => void;
  onOpenCustomerPreview?: () => void;
}

export const StorefrontWebEditor: React.FC<StorefrontWebEditorProps> = ({
  profile,
  onSaveProfile,
  onOpenCustomerPreview,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'INFO' | 'DISCOUNT' | 'PRODUCTS' | 'PREVIEW'>('INFO');
  const [formData, setFormData] = useState<StorefrontProfile>(profile);
  const [isSaved, setIsSaved] = useState(false);

  // New product form states
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('Cà Phê Phin Truyền Thống');
  const [newProdPrice, setNewProdPrice] = useState(45000);
  const [newProdCashback, setNewProdCashback] = useState(15);
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdBestSeller, setNewProdBestSeller] = useState(false);

  const formatVnd = (val: number) => new Intl.NumberFormat('vi-VN').format(val) + '₫';

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onSaveProfile(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) return;

    const newProd: StorefrontProduct = {
      id: `prod-${Date.now().toString().slice(-4)}`,
      sku: `HL-SKU-${Math.floor(100 + Math.random() * 900)}`,
      name: newProdName,
      category: newProdCategory,
      price: Number(newProdPrice),
      cashbackRate: Number(newProdCashback),
      description: newProdDesc || 'Món đặc trưng thương hiệu pha chế tươi ngon mỗi ngày.',
      isBestSeller: newProdBestSeller,
      inStock: true
    };

    setFormData(prev => ({
      ...prev,
      products: [newProd, ...prev.products]
    }));

    setIsAddingProduct(false);
    setNewProdName('');
    setNewProdDesc('');
  };

  const handleToggleProductStock = (id: string) => {
    setFormData(prev => ({
      ...prev,
      products: prev.products.map(p => p.id === id ? { ...p, inStock: !p.inStock } : p)
    }));
  };

  const handleToggleBestSeller = (id: string) => {
    setFormData(prev => ({
      ...prev,
      products: prev.products.map(p => p.id === id ? { ...p, isBestSeller: !p.isBestSeller } : p)
    }));
  };

  const handleDeleteProduct = (id: string) => {
    setFormData(prev => ({
      ...prev,
      products: prev.products.filter(p => p.id !== id)
    }));
  };

  const handleUpdateHighlight = (idx: number, text: string) => {
    setFormData(prev => {
      const next = [...prev.promoHighlights];
      next[idx] = text;
      return { ...prev, promoHighlights: next };
    });
  };

  return (
    <div id="storefront-editor" className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden scroll-mt-24">
      {/* Editor Header */}
      <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-emerald-50/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                Chỉnh Sửa Thông Tin Cửa Hàng & Ưu Đãi Trưng Bày Trên Web Tổng
              </h2>
              <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded-full border border-emerald-300/60 hidden sm:inline">
                SOP Mục 2 & 3
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Cập nhật thông điệp thương hiệu, mức chiết khấu / hoàn tiền, thực đơn niêm yết và xem trước giao diện người dùng thấy trên Luvio.
            </p>
          </div>
        </div>

        {/* Global Save Button */}
        <div className="flex items-center gap-2.5 self-start md:self-auto shrink-0">
          <button
            onClick={() => handleSave()}
            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-extrabold rounded-xl shadow-md transition-all cursor-pointer"
          >
            {isSaved ? <Check className="w-4 h-4 text-emerald-200" /> : <Save className="w-4 h-4" />}
            <span>{isSaved ? 'Đã Lưu Thay Đổi!' : 'Lưu Lên Web Tổng'}</span>
          </button>
        </div>
      </div>

      {/* Editor Sub-Tabs Navigation */}
      <div className="px-6 pt-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-2 text-xs font-bold">
        <button
          onClick={() => setActiveSubTab('INFO')}
          className={`pb-3 pt-2 px-3.5 border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'INFO'
              ? 'border-emerald-600 text-emerald-950 bg-white rounded-t-xl shadow-2xs'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Store className="w-4 h-4 text-emerald-600" />
          <span>1. Thông Tin & Mô Tả Gian Hàng</span>
        </button>

        <button
          onClick={() => setActiveSubTab('DISCOUNT')}
          className={`pb-3 pt-2 px-3.5 border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'DISCOUNT'
              ? 'border-emerald-600 text-emerald-950 bg-white rounded-t-xl shadow-2xs'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Percent className="w-4 h-4 text-orange-600" />
          <span>2. Ưu Đãi & Tỷ Lệ Chiết Khấu</span>
        </button>

        <button
          onClick={() => setActiveSubTab('PRODUCTS')}
          className={`pb-3 pt-2 px-3.5 border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'PRODUCTS'
              ? 'border-emerald-600 text-emerald-950 bg-white rounded-t-xl shadow-2xs'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Coffee className="w-4 h-4 text-purple-600" />
          <span>3. Danh Mục Món & Thực Đơn ({formData.products.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('PREVIEW')}
          className={`pb-3 pt-2 px-3.5 border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'PREVIEW'
              ? 'border-emerald-600 text-emerald-950 bg-white rounded-t-xl shadow-2xs'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Eye className="w-4 h-4 text-blue-600" />
          <span>4. Xem Trước Gian Hàng Web Tổng</span>
        </button>
      </div>

      {/* Editor Tab Content */}
      <div className="p-6 sm:p-8">
        {/* SUB-TAB 1: Brand Info & Description */}
        {activeSubTab === 'INFO' && (
          <div className="space-y-6 max-w-4xl text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block font-bold text-slate-800 mb-1.5">
                  Tên Thương Hiệu Công Khai (Brand Name)
                </label>
                <input
                  type="text"
                  value={formData.brandName}
                  onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
                  className="w-full py-2.5 px-3.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1.5">
                  Tiêu Đề Gian Hàng (Hiển thị đầu trang web tổng)
                </label>
                <input
                  type="text"
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  className="w-full py-2.5 px-3.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1.5">
                  Đường dẫn URL thân thiện (Slug)
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                  <span className="px-3 text-slate-400 font-mono text-[11px]">luvio.vn/thuong-hieu/</span>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="flex-1 py-2.5 pr-3 bg-white font-mono text-emerald-800 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1.5">
                  Ngành hàng chính niêm yết
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full py-2.5 px-3.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium"
                >
                  <option value="Ăn uống (F&B) & Cà phê chuỗi">Ăn uống (F&B) & Cà phê chuỗi</option>
                  <option value="Thương mại điện tử & Bán lẻ">Thương mại điện tử & Bán lẻ</option>
                  <option value="Làm đẹp & Mỹ phẩm">Làm đẹp & Mỹ phẩm</option>
                  <option value="Thời trang & Phụ kiện">Thời trang & Phụ kiện</option>
                  <option value="Du lịch & Nghỉ dưỡng">Du lịch & Nghỉ dưỡng</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1.5">
                Câu khẩu hiệu / Slogan ngắn gọn (Tagline)
              </label>
              <input
                type="text"
                value={formData.tagline}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                className="w-full py-2.5 px-3.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1.5">
                Mô tả chi tiết câu chuyện thương hiệu & Thực đơn đặc trưng (100 - 300 từ)
              </label>
              <textarea
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full p-3.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block font-bold text-slate-800 mb-1.5">Hotline CSKH Niêm Yết</label>
                <input
                  type="text"
                  value={formData.hotline}
                  onChange={(e) => setFormData({ ...formData, hotline: e.target.value })}
                  className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1.5">Giờ Phục Vụ Chung</label>
                <input
                  type="text"
                  value={formData.operatingHours}
                  onChange={(e) => setFormData({ ...formData, operatingHours: e.target.value })}
                  className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1.5">Website Thương Hiệu</label>
                <input
                  type="text"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white font-mono text-[11px]"
                />
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 2: Cashback & Discount Rates on Web Tong */}
        {activeSubTab === 'DISCOUNT' && (
          <div className="space-y-6 max-w-4xl text-xs">
            {/* Rates range sliders */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                <Percent className="w-4 h-4 text-orange-600" />
                <span>Mức Hoàn Tiền Bày Bán Cho Khách Hàng Trên Web Tổng</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Mức hoàn tiền tối thiểu: <strong className="text-orange-600 font-mono">{formData.cashbackRateMin}%</strong>
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="20"
                    value={formData.cashbackRateMin}
                    onChange={(e) => setFormData({ ...formData, cashbackRateMin: Number(e.target.value) })}
                    className="w-full accent-orange-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Mức hoàn tiền tối đa: <strong className="text-orange-600 font-mono">{formData.cashbackRateMax}%</strong>
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="30"
                    value={formData.cashbackRateMax}
                    onChange={(e) => setFormData({ ...formData, cashbackRateMax: Number(e.target.value) })}
                    className="w-full accent-orange-600"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                <span className="text-slate-600 font-medium">Text hiển thị trên thẻ thương hiệu:</span>
                <span className="font-mono font-extrabold text-orange-600 text-sm bg-orange-50 px-3 py-1 rounded-lg border border-orange-200">
                  Hoàn tiền {formData.cashbackRateMin}% - {formData.cashbackRateMax}%
                </span>
              </div>
            </div>

            {/* Special Badge Text */}
            <div>
              <label className="block font-bold text-slate-800 mb-1.5">
                Huy Hiệu Khuyến Mãi Nổi Bật (Badge Text)
              </label>
              <input
                type="text"
                value={formData.specialOfferBadge}
                onChange={(e) => setFormData({ ...formData, specialOfferBadge: e.target.value })}
                className="w-full py-2.5 px-3.5 rounded-xl border border-slate-200 bg-white font-mono font-bold text-emerald-800"
              />
            </div>

            {/* 4 Promo highlights bullet points */}
            <div>
              <label className="block font-bold text-slate-800 mb-2">
                4 Điểm Nhấn Khuyến Mãi (Hiển thị trong hộp nổi bật của gian hàng)
              </label>
              <div className="space-y-2.5">
                {formData.promoHighlights.map((hl, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={hl}
                      onChange={(e) => handleUpdateHighlight(idx, e.target.value)}
                      className="flex-1 py-2 px-3 rounded-xl border border-slate-200 bg-white font-medium"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Publication Toggle */}
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
              <div>
                <strong className="text-emerald-950 block">Trạng thái công khai trên Luvio Web Tổng</strong>
                <span className="text-[11px] text-emerald-800">
                  Khi bật, gian hàng và các mức ưu đãi sẽ xuất hiện trên ứng dụng người dùng Luvio.
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isPublishedOnWebTong}
                  onChange={(e) => setFormData({ ...formData, isPublishedOnWebTong: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>
          </div>
        )}

        {/* SUB-TAB 3: Menu & Products Management */}
        {activeSubTab === 'PRODUCTS' && (
          <div className="space-y-6 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
                  Quản Lý Món Ăn & Đồ Uống Bày Bán Trên Web Tổng ({formData.products.length} món)
                </h3>
                <p className="text-slate-500 text-[11px]">
                  Khách hàng mở trang Highlands Coffee trên app sẽ thấy thực đơn này kèm mức hoàn tiền từng món.
                </p>
              </div>

              <button
                onClick={() => setIsAddingProduct(!isAddingProduct)}
                className="self-start sm:self-auto flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAddingProduct ? 'Đóng Form' : '+ Thêm Món Mới'}</span>
              </button>
            </div>

            {/* Add Product Form */}
            {isAddingProduct && (
              <form onSubmit={handleAddProduct} className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Coffee className="w-4 h-4 text-emerald-600" />
                  <span>Điền Thông Tin Món Mới</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Tên món đồ uống / thức ăn</label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Trà Đào Cam Sả"
                      value={newProdName}
                      onChange={(e) => setNewProdName(e.target.value)}
                      required
                      className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Nhóm danh mục</label>
                    <select
                      value={newProdCategory}
                      onChange={(e) => setNewProdCategory(e.target.value)}
                      className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="Cà Phê Phin Truyền Thống">Cà Phê Phin Truyền Thống</option>
                      <option value="Đá Xay Freeze">Đá Xay Freeze</option>
                      <option value="Trà Trái Cây & Trà Sen">Trà Trái Cây & Trà Sen</option>
                      <option value="Bánh Mì & Đồ Ăn Kèm">Bánh Mì & Đồ Ăn Kèm</option>
                      <option value="Bánh Ngọt Tráng Miệng">Bánh Ngọt Tráng Miệng</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Giá bán niêm yết (VNĐ)</label>
                    <input
                      type="number"
                      step="1000"
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(Number(e.target.value))}
                      className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Tỷ lệ hoàn tiền (% Cashback)</label>
                    <input
                      type="number"
                      min="5"
                      max="30"
                      value={newProdCashback}
                      onChange={(e) => setNewProdCashback(Number(e.target.value))}
                      className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white font-mono"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Mô tả hương vị / Thành phần ngắn</label>
                    <input
                      type="text"
                      placeholder="Hương vị trà thơm mát, hòa quyện sốt hoa quả..."
                      value={newProdDesc}
                      onChange={(e) => setNewProdDesc(e.target.value)}
                      className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={newProdBestSeller}
                      onChange={(e) => setNewProdBestSeller(e.target.checked)}
                      className="accent-amber-500 rounded"
                    />
                    <span>Gắn huy hiệu Best Seller 🔥</span>
                  </label>

                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs"
                  >
                    Lưu Món Vào Thực Đơn
                  </button>
                </div>
              </form>
            )}

            {/* Products Table */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                    <th className="py-3 px-4">TÊN MÓN & DANH MỤC</th>
                    <th className="py-3 px-4 text-right">GIÁ NIÊM YẾT</th>
                    <th className="py-3 px-4 text-right">MỨC HOÀN TIỀN</th>
                    <th className="py-3 px-4 text-center">BEST SELLER</th>
                    <th className="py-3 px-4 text-center">TRẠNG THÁI</th>
                    <th className="py-3 px-4 text-right">XÓA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {formData.products.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 flex items-center gap-2">
                          <span>{p.name}</span>
                          {p.isBestSeller && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-amber-100 text-amber-800">
                              HOT
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {p.category} · SKU: {p.sku}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                        {formatVnd(p.price)}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-600 tabular-nums">
                        {p.cashbackRate}% hoàn
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleToggleBestSeller(p.id)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                            p.isBestSeller
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-400 hover:text-slate-700'
                          }`}
                        >
                          {p.isBestSeller ? '🔥 Nổi Bật' : 'Thường'}
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleToggleProductStock(p.id)}
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                            p.inStock
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {p.inStock ? 'Còn món' : 'Tạm hết'}
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                          title="Xóa món khỏi thực đơn"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SUB-TAB 4: Live Storefront Preview on Web Tong */}
        {activeSubTab === 'PREVIEW' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-emerald-600" />
                <span>Mô phỏng chính xác giao diện gian hàng công khai của Highlands Coffee trên ứng dụng Luvio:</span>
              </span>

              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded">
                  luvio.vn/thuong-hieu/{formData.slug}
                </span>

                {onOpenCustomerPreview && (
                  <button
                    type="button"
                    onClick={onOpenCustomerPreview}
                    className="flex items-center gap-1.5 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Mở Xem Dưới Dạng Khách (Mobile & Web)</span>
                  </button>
                )}
              </div>
            </div>

            {/* Public Store Mockup Container */}
            <div className="border-4 border-slate-200 rounded-3xl overflow-hidden bg-white shadow-lg">
              {/* Cover Banner with Brand Profile */}
              <div className="bg-gradient-to-r from-[#991b1b] via-[#b91c1c] to-[#7f1d1d] text-white p-6 sm:p-8 relative">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="flex items-start sm:items-center gap-4">
                    <HighlandsLogo size={64} className="ring-4 ring-white/30 shrink-0" />
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-bold tracking-wide uppercase mb-1">
                        <span>ĐỐI TÁC KIM CƯƠNG F&B</span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-white">{formData.displayName}</h3>
                      <p className="text-xs text-red-100 mt-0.5 max-w-xl">{formData.tagline}</p>
                    </div>
                  </div>

                  {/* Big Cashback Badge for consumer */}
                  <div className="bg-white text-slate-900 p-4 rounded-2xl shadow-xl flex flex-col items-center text-center shrink-0 border border-red-100">
                    <span className="text-[10px] uppercase font-bold text-slate-400">ĐỘC QUYỀN LUVIO</span>
                    <span className="text-xl font-extrabold text-orange-600 font-mono">
                      {formData.cashbackRateMin}% - {formData.cashbackRateMax}%
                    </span>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full mt-1">
                      Hoàn tiền tức thì
                    </span>
                  </div>
                </div>
              </div>

              {/* Promo highlights strip */}
              <div className="bg-orange-50/70 border-y border-orange-200/60 p-4 px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                {formData.promoHighlights.map((hl, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                    <span className="text-slate-700 font-medium leading-snug">{hl}</span>
                  </div>
                ))}
              </div>

              {/* Menu items preview */}
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-slate-900 text-sm">
                    Thực Đơn Nổi Bật Bày Bán Trên App ({formData.products.length} món)
                  </h4>
                  <span className="text-xs text-slate-400 font-medium">Khách quét Standee tại quầy được hoàn tiền</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {formData.products.map((p) => (
                    <div key={p.id} className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/40 hover:bg-white hover:shadow-xs transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h5 className="font-bold text-slate-900 text-xs">{p.name}</h5>
                          {p.isBestSeller && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-amber-100 text-amber-800">
                              HOT
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                          {p.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <div className="font-mono font-extrabold text-slate-900 text-xs">
                            {formatVnd(p.price)}
                          </div>
                        </div>
                        <div className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-bold text-[10px] font-mono border border-emerald-200">
                          +{p.cashbackRate}% Hoàn Ví
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer bar with Save Confirmation */}
      <div className="p-4 px-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
        <span className="text-slate-500">
          Mọi thay đổi ưu đãi hoặc thực đơn sẽ có hiệu lực tức thời trên Web Tổng sau khi lưu.
        </span>

        <button
          onClick={() => handleSave()}
          className="flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
        >
          {isSaved ? <Check className="w-4 h-4 text-emerald-200" /> : <Save className="w-4 h-4" />}
          <span>{isSaved ? 'Đã Lưu Thành Công' : 'Lưu Thay Đổi'}</span>
        </button>
      </div>
    </div>
  );
};
