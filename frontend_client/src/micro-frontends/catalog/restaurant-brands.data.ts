import { CATEGORY_PRODUCTS_DATABASE, CategoryProduct } from './category-products.data';

export interface RestaurantBrandInfo {
  id: string;
  name: string;
  slug: string;
  type: 'restaurant' | 'cafe' | 'brand' | 'store' | 'ecom';
  category: string;
  logo: string;
  bannerImage: string;
  tagline: string;
  description: string;
  maxCashbackRate: number;
  displayCashback: string;
  rating: number;
  totalOrders: number;
  reviewCount: number;
  popular: boolean;
  address: string;
  branchCount: string;
  phone: string;
  openHours: string;
  storeId?: string; // Links to DirectionsPageMFE storeId
  lat?: number;
  lng?: number;
  perks: string[];
  terms: string[];
  vouchers: {
    id: string;
    code: string;
    title: string;
    desc: string;
    badge: string;
    badgeColor: string;
    expiry: string;
  }[];
}

export const RESTAURANT_BRANDS_DATABASE: Record<string, RestaurantBrandInfo> = {
  'phuc-long': {
    id: 'rb_phuc_long',
    name: 'Phúc Long Coffee & Tea',
    slug: 'phuc-long',
    type: 'cafe',
    category: 'Ẩm thực & Đồ uống',
    logo: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Đậm vị trà - Trọn vị cuộc sống',
    description:
      'Thương hiệu trà và cà phê di sản Việt Nam từ năm 1968, nổi tiếng với Trà Đào Cam Sả, Trà Sữa Phúc Long thơm lừng và các dòng cà phê ủ lạnh hảo hạng.',
    maxCashbackRate: 15,
    displayCashback: 'Hoàn tiền 10% - 15%',
    rating: 4.9,
    totalOrders: 156000,
    reviewCount: 12400,
    popular: true,
    address: '63 Ngô Đức Kế, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    branchCount: '150+ chi nhánh toàn quốc',
    phone: '028 3822 8333',
    openHours: '07:00 - 22:30 (Mở cửa cả tuần)',
    storeId: 'pl',
    lat: 10.7733,
    lng: 106.7042,
    perks: [
      'Hoàn tiền tức thì 15% khi quét QR tại quầy thanh toán',
      'Đồng kiểm tra món và tích lũy song song thẻ thành viên Phúc Long',
      'Tặng voucher 30.000₫ cho hóa đơn nước uống đầu tiên qua Luvio',
    ],
    terms: [
      'Áp dụng tại mọi chi nhánh Phúc Long trên toàn quốc hoặc đặt mua qua Luvio',
      'Tiền hoàn ghi nhận tạm tính sau 5 phút và khả dụng rút sau 24h',
    ],
    vouchers: [
      {
        id: 'v_pl_1',
        code: 'LUVIOPL30K',
        title: 'Giảm 30.000₫ tại quầy',
        desc: 'Áp dụng cho hóa đơn nước uống từ 100.000₫ tại mọi chi nhánh',
        badge: 'ƯU ĐÃI QUẦY',
        badgeColor: 'bg-emerald-600 text-white',
        expiry: '31/12/2026',
      },
      {
        id: 'v_pl_2',
        code: 'LUVIOPLFREE',
        title: 'Tặng Topping Trân Châu / Đào',
        desc: 'Miễn phí 1 phần topping tự chọn khi mua size L',
        badge: 'TẶNG TOPPING',
        badgeColor: 'bg-blue-600 text-white',
        expiry: '28/02/2026',
      },
    ],
  },

  'highlands-coffee': {
    id: 'rb_highlands',
    name: 'Highlands Coffee',
    slug: 'highlands-coffee',
    type: 'cafe',
    category: 'Ẩm thực & Cà phê',
    logo: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Cà phê của người Việt - Tự hào kết nối',
    description:
      'Chuỗi cà phê hàng đầu Việt Nam với Phin Sữa Đá truyền thống, Trà Sen Vàng thơm bùi hạt sen, Freeze béo ngậy và bánh mì que giòn tan.',
    maxCashbackRate: 15,
    displayCashback: 'Hoàn tiền 12% - 15%',
    rating: 4.8,
    totalOrders: 189000,
    reviewCount: 15800,
    popular: true,
    address: 'Tòa nhà Bitexco, 2 Hải Triều, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    branchCount: '600+ quán trên khắp các tỉnh thành',
    phone: '1900 1755',
    openHours: '07:00 - 23:00 (Mở cửa xuyên lễ)',
    storeId: 'highlands-coffee',
    lat: 10.7716,
    lng: 106.7044,
    perks: [
      'Hoàn đến 15% cho mọi hóa đơn đồ uống và bánh ngọt',
      'Ưu đãi mua 1 tặng 1 thứ 5 hàng tuần khi quét QR Luvio',
      'Được hưởng song song quyền lợi tích điểm Highlands Community',
    ],
    terms: [
      'Áp dụng thanh toán tại quầy qua VietQR hoặc thanh toán trực tiếp trên Luvio',
      'Tiền hoàn ghi nhận ngay sau khi giao dịch thành công',
    ],
    vouchers: [
      {
        id: 'v_hl_1',
        code: 'LUVIOHL20K',
        title: 'Giảm 20.000₫ Trà Sen Vàng',
        desc: 'Áp dụng cho ly Trà Sen Vàng Size L hoặc PhinDi Hạnh Nhân',
        badge: 'BEST SELLER',
        badgeColor: 'bg-rose-600 text-white',
        expiry: '31/12/2026',
      },
      {
        id: 'v_hl_2',
        code: 'LUVIOHLFREE',
        title: 'Freeship Combo Bữa Sáng',
        desc: 'Miễn phí giao hàng tận văn phòng trong bán kính 3km',
        badge: 'FREESHIP',
        badgeColor: 'bg-emerald-600 text-white',
        expiry: '30/06/2026',
      },
    ],
  },

  haidilao: {
    id: 'rb_haidilao',
    name: 'Haidilao Hotpot',
    slug: 'haidilao',
    type: 'restaurant',
    category: 'Nhà hàng Lẩu Nướng Thượng Hạng',
    logo: 'https://images.unsplash.com/photo-1547928576-a4a33237cbc3?auto=format&fit=crop&w=200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Dịch vụ chuẩn 5 sao - Lẩu ngon trứ danh',
    description:
      'Thương hiệu lẩu nổi tiếng toàn cầu với trải nghiệm ẩm thực đỉnh cao, nước lẩu cà chua đậm đà, lẩu nấm bổ dưỡng, nghệ thuật múa mì và dịch vụ chăm sóc khách hàng trứ danh.',
    maxCashbackRate: 12,
    displayCashback: 'Hoàn tiền đến 12%',
    rating: 4.95,
    totalOrders: 94000,
    reviewCount: 9600,
    popular: true,
    address: 'Tầng 3, Vincom Center Đồng Khởi, 72 Lê Thánh Tôn, Bến Nghé, Quận 1, TP.HCM',
    branchCount: '18 nhà hàng tại TP.HCM, Hà Nội, Nha Trang',
    phone: '028 6273 1000',
    openHours: '10:00 - 02:00 sáng hôm sau',
    storeId: 'pl',
    lat: 10.7781,
    lng: 106.7018,
    perks: [
      'Hoàn tiền trực tiếp lên tới 12% trên tổng bill ăn uống',
      'Miễn phí quầy đồ ăn nhẹ, kem, hoa quả và làm móng tại sảnh chờ',
      'Tặng món nhúng đặc sản cho thành viên đặt bàn trước qua Luvio',
    ],
    terms: [
      'Áp dụng cho mọi hình thức thanh toán tại nhà hàng hoặc đặt set giao tận nhà',
      'Không giới hạn số tiền hoàn tối đa mỗi bàn',
    ],
    vouchers: [
      {
        id: 'v_hdl_1',
        code: 'LUVIOHDL100',
        title: 'Giảm 100.000₫ Bàn 4 Khách',
        desc: 'Áp dụng cho hóa đơn từ 1.000.000₫ khi dùng bữa tại nhà hàng',
        badge: 'HOT DEAL',
        badgeColor: 'bg-rose-600 text-white',
        expiry: '31/12/2026',
      },
    ],
  },

  'pizza-4ps': {
    id: 'rb_pizza_4ps',
    name: "Pizza 4P's",
    slug: 'pizza-4ps',
    type: 'restaurant',
    category: 'Nhà hàng Pizza & Ẩm thực Ý - Nhật',
    logo: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Make the World Smile for Peace',
    description:
      "Chuỗi nhà hàng Pizza lò củi thủ công danh tiếng được vinh danh Michelin Guide. Tự sản xuất phô mai tươi tại trang trại Đơn Dương Đà Lạt, nổi tiếng với Pizza 4 Cheese Mật Ong và Mì Ý Cua Sốt Kem.",
    maxCashbackRate: 12,
    displayCashback: 'Hoàn tiền đến 12%',
    rating: 4.92,
    totalOrders: 82000,
    reviewCount: 8900,
    popular: true,
    address: '8/15 Lê Thánh Tôn, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    branchCount: '32 chi nhánh tại TP.HCM, Hà Nội, Đà Nẵng, Hải Phòng',
    phone: '028 3622 0500',
    openHours: '10:00 - 22:30',
    storeId: 'pl',
    lat: 10.7794,
    lng: 106.7032,
    perks: [
      'Hoàn tiền 12% thẳng về ví Luvio sau bữa ăn',
      'Tặng phô mai Burrata tươi mini cho bàn đặt trước qua Luvio',
      'Cam kết 100% nguyên liệu hữu cơ canh tác bền vững',
    ],
    terms: [
      'Áp dụng ăn tại chỗ và đặt mang về (Takeaway/Delivery)',
      'Tiền hoàn ghi nhận trong vòng 2 giờ sau thanh toán',
    ],
    vouchers: [
      {
        id: 'v_4ps_1',
        code: 'LUVIO4PS50',
        title: 'Giảm 50.000₫ Pizza 4 Cheese',
        desc: 'Áp dụng cho hóa đơn từ 400.000₫',
        badge: 'MICHELIN PICK',
        badgeColor: 'bg-amber-600 text-white',
        expiry: '31/12/2026',
      },
    ],
  },

  kfc: {
    id: 'rb_kfc',
    name: 'KFC Vietnam',
    slug: 'kfc',
    type: 'restaurant',
    category: 'Nhà hàng Thức Ăn Nhanh & Gà Rán',
    logo: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1513639776629-7b61b0ac49cb?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Vị ngon trên từng ngón tay',
    description:
      'Thương hiệu gà rán số 1 thế giới với công thức bí truyền 11 loại thảo mộc của Đại tá Sanders. Phục vụ gà rán giòn cay, burger tôm béo ngậy và cơm gà truyền thống.',
    maxCashbackRate: 14,
    displayCashback: 'Hoàn tiền 10% - 14%',
    rating: 4.75,
    totalOrders: 215000,
    reviewCount: 18400,
    popular: true,
    address: '14 Pasteur, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    branchCount: '170+ cửa hàng trên toàn quốc',
    phone: '1900 6886',
    openHours: '09:00 - 22:30',
    storeId: 'pl',
    lat: 10.7741,
    lng: 106.7025,
    perks: [
      'Hoàn tiền lên tới 14% cho mọi đơn hàng tại quầy và giao tận nơi',
      'Giao hàng nhanh trong 30 phút giữ nguyên độ giòn',
      'Tặng thêm 1 miếng gà giòn cho đơn từ 150.000₫',
    ],
    terms: ['Áp dụng mọi chi nhánh trên toàn quốc', 'Ghi nhận hoàn tiền sau 15 phút'],
    vouchers: [
      {
        id: 'v_kfc_1',
        code: 'LUVIOKFC35',
        title: 'Giảm 35.000₫ Combo Gia Đình',
        desc: 'Áp dụng cho Combo từ 4 miếng gà trở lên',
        badge: 'COMBO HOT',
        badgeColor: 'bg-rose-600 text-white',
        expiry: '31/12/2026',
      },
    ],
  },

  'golden-gate': {
    id: 'rb_golden_gate',
    name: 'Golden Gate Restaurant Group',
    slug: 'golden-gate',
    type: 'restaurant',
    category: 'Tập đoàn Ẩm thực (Manwah, Gogi, Kichi-Kichi)',
    logo: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Hương vị gắn kết triệu gia đình Việt',
    description:
      'Hệ thống ẩm thực lớn nhất Việt Nam quản lý hơn 20 thương hiệu nổi tiếng: Lẩu băng chuyền Kichi-Kichi, Thịt nướng Hàn Quốc Gogi House, Lẩu Đài Loan Manwah, Isushi Buffet Nhật Bản.',
    maxCashbackRate: 15,
    displayCashback: 'Hoàn tiền đến 15%',
    rating: 4.88,
    totalOrders: 167000,
    reviewCount: 14200,
    popular: true,
    address: 'Tầng 4, Saigon Centre, 65 Lê Lợi, Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    branchCount: '450+ nhà hàng khắp Việt Nam',
    phone: '1900 6622',
    openHours: '10:30 - 22:00',
    storeId: 'pl',
    lat: 10.7736,
    lng: 106.7011,
    perks: [
      'Hoàn tiền 15% khi thanh toán quét mã Luvio QR tại quầy thu ngân',
      'Được tích lũy thẻ Golden Spoon song song với ví hoàn tiền Luvio',
      'Tặng voucher 100k cho bàn từ 4 khách',
    ],
    terms: ['Áp dụng tại Manwah, Gogi House, Kichi-Kichi, Isushi', 'Hoàn tất đối soát trong vòng 24h'],
    vouchers: [
      {
        id: 'v_gg_1',
        code: 'LUVIOGG100',
        title: 'Tặng 100.000₫ Buffet Manwah/Gogi',
        desc: 'Áp dụng cho bàn từ 4 người lớn',
        badge: 'BUFFET VOUCHER',
        badgeColor: 'bg-orange-600 text-white',
        expiry: '31/12/2026',
      },
    ],
  },

  shopee: {
    id: 'rb_shopee',
    name: 'Shopee Việt Nam',
    slug: 'shopee',
    type: 'ecom',
    category: 'Thương mại điện tử & Mua sắm',
    logo: 'https://cf.shopee.vn/file/d4bbea4570b93bfd5fc65a6f88d44ca1',
    bannerImage: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Sàn thương mại điện tử hàng đầu Đông Nam Á',
    description:
      'Trải nghiệm mua sắm không giới hạn với hàng triệu sản phẩm chính hãng Shopee Mall, giao hàng hỏa tốc và hoàn tiền cao nhất thị trường qua liên kết Luvio.',
    maxCashbackRate: 20,
    displayCashback: 'Hoàn tiền đến 20%',
    rating: 4.9,
    totalOrders: 280000,
    reviewCount: 24500,
    popular: true,
    address: 'Tòa nhà Capital Place, 29 Liễu Giai, Ba Đình, Hà Nội & Saigon Centre, Q.1, TP.HCM',
    branchCount: 'Toàn quốc',
    phone: '1900 1221',
    openHours: 'Trực tuyến 24/7',
    storeId: 'pl',
    perks: ['Hoàn tiền đến 20% cho đơn hàng thời trang, mỹ phẩm, công nghệ', 'Áp dụng chung mọi voucher freeship Shopee'],
    terms: ['Bấm kích hoạt từ Luvio trước khi thanh toán giỏ hàng'],
    vouchers: [
      {
        id: 'v_sp_1',
        code: 'LUVIOSHOP50K',
        title: 'Giảm 50.000₫ Shopee Mall',
        desc: 'Đơn hàng từ 300.000₫',
        badge: 'MALL EXCLUSIVE',
        badgeColor: 'bg-orange-600 text-white',
        expiry: '31/12/2026',
      },
    ],
  },

  lazada: {
    id: 'rb_lazada',
    name: 'Lazada Việt Nam',
    slug: 'lazada',
    type: 'ecom',
    category: 'Thương mại điện tử & Mua sắm',
    logo: 'https://lzd-img-global.slatic.net/g/tps/tfs/TB19yZ2XVP7gK0jSZFjXXc5aXXa-600-600.png',
    bannerImage: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Thêm vào giỏ hàng - Thêm ngàn niềm vui',
    description:
      'Hệ sinh thái mua sắm chính hãng LazMall cùng ngập tràn mã giảm giá tích lũy, giao hàng hỏa tốc và chính sách hoàn tiền uy tín qua Luvio.',
    maxCashbackRate: 15,
    displayCashback: 'Hoàn tiền đến 15%',
    rating: 4.8,
    totalOrders: 195000,
    reviewCount: 16800,
    popular: true,
    address: 'Tòa nhà Viettel Complex, 285 Cách Mạng Tháng 8, Quận 10, TP. Hồ Chí Minh',
    branchCount: 'Toàn quốc',
    phone: '1900 1007',
    openHours: 'Trực tuyến 24/7',
    storeId: 'pl',
    perks: ['Hoàn tiền 15% LazMall', 'Bảo hiểm đổi trả 30 ngày'],
    terms: ['Không áp dụng khi sử dụng trình duyệt ẩn danh'],
    vouchers: [
      {
        id: 'v_lzd_1',
        code: 'LUVIOLZD40K',
        title: 'Giảm 40.000₫ LazMall',
        desc: 'Đơn từ 250.000₫',
        badge: 'LAZMALL',
        badgeColor: 'bg-blue-600 text-white',
        expiry: '31/12/2026',
      },
    ],
  },

  tiki: {
    id: 'rb_tiki',
    name: 'Tiki',
    slug: 'tiki',
    type: 'ecom',
    category: 'Thương mại điện tử & Sách',
    logo: 'https://salt.tikicdn.com/ts/upload/e4/49/6c/270be9839aa7880f60771664c0977202.png',
    bannerImage: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1200&q=80',
    tagline: 'TikiNOW giao nhanh 2 giờ - Cam kết 100% hàng thật',
    description:
      'Nền tảng mua sắm uy tín số 1 về sách, điện máy và gia dụng với dịch vụ TikiNOW siêu tốc và bồi hoàn 111% nếu phát hiện hàng giả.',
    maxCashbackRate: 12,
    displayCashback: 'Hoàn tiền đến 12%',
    rating: 4.85,
    totalOrders: 142000,
    reviewCount: 13500,
    popular: true,
    address: '52 Út Tịch, Phường 4, Quận Tân Bình, TP. Hồ Chí Minh',
    branchCount: 'Toàn quốc',
    phone: '1900 6035',
    openHours: 'Trực tuyến 24/7',
    storeId: 'pl',
    perks: ['Giao hàng 2 giờ TikiNOW', 'Hoàn tiền 12% mọi đơn sách và công nghệ'],
    terms: ['Ghi nhận sau khi đối tác Tiki xác nhận giao hàng thành công'],
    vouchers: [
      {
        id: 'v_tk_1',
        code: 'LUVIOTIKI30',
        title: 'Giảm 30.000₫ Sách & Văn phòng phẩm',
        desc: 'Đơn từ 150.000₫',
        badge: 'TIKINOW',
        badgeColor: 'bg-blue-600 text-white',
        expiry: '31/12/2026',
      },
    ],
  },

  'annam-gourmet': {
    id: 'rb_annam',
    name: 'Annam Gourmet Market',
    slug: 'annam-gourmet',
    type: 'store',
    category: 'Siêu thị Thực phẩm Cao cấp & Rượu vang',
    logo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Tinh hoa ẩm thực châu Âu giữa lòng Việt Nam',
    description:
      'Chuỗi siêu thị cao cấp chuyên cung cấp thực phẩm nhập khẩu, phô mai châu Âu thượng hạng, thịt bò Angus, rượu vang hữu cơ và bánh ngọt tươi mới mỗi ngày.',
    maxCashbackRate: 10,
    displayCashback: 'Hoàn tiền 8% - 10%',
    rating: 4.9,
    totalOrders: 62000,
    reviewCount: 5400,
    popular: true,
    address: '16-18 Hai Bà Trưng, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    branchCount: '12 siêu thị tại TP.HCM & Hà Nội',
    phone: '028 3822 9332',
    openHours: '08:00 - 22:00',
    storeId: 'ag',
    lat: 10.7766,
    lng: 106.7038,
    perks: ['Tích điểm nhân đôi thứ 4 hàng tuần', 'Hoàn 10% trực tiếp ví Luvio'],
    terms: ['Áp dụng tại quầy thu ngân và mua online'],
    vouchers: [
      {
        id: 'v_ag_1',
        code: 'LUVIOAG50',
        title: 'Giảm 50.000₫ Thực phẩm nhập khẩu',
        desc: 'Đơn từ 500.000₫',
        badge: 'GOURMET',
        badgeColor: 'bg-amber-600 text-white',
        expiry: '31/12/2026',
      },
    ],
  },

  'circle-k': {
    id: 'rb_circle_k',
    name: 'Circle K Convenient',
    slug: 'circle-k',
    type: 'store',
    category: 'Cửa hàng tiện lợi 24/7',
    logo: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Phục vụ tận tâm 24 giờ mỗi ngày',
    description:
      'Chuỗi cửa hàng tiện lợi quốc tế mở cửa 24/7 với cà phê đá xay Froster, mỳ trộn xúc xích trứng, bánh bao nóng hổi và nhu yếu phẩm cần thiết bất cứ khi nào bạn cần.',
    maxCashbackRate: 8,
    displayCashback: 'Hoàn tiền 8% tức thì',
    rating: 4.7,
    totalOrders: 310000,
    reviewCount: 28000,
    popular: true,
    address: '92 Lê Thánh Tôn, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    branchCount: '450+ cửa hàng mở cửa 24/7 toàn quốc',
    phone: '1900 6368',
    openHours: 'Mở cửa 24/7 (Cả ngày lễ)',
    storeId: 'ck',
    lat: 10.7758,
    lng: 106.7005,
    perks: ['Mở cửa 24/7 không nghỉ', 'Hoàn tiền ngay 8% qua mã quét VietQR Luvio'],
    terms: ['Không áp dụng cho dịch vụ nạp thẻ cào điện thoại'],
    vouchers: [
      {
        id: 'v_ck_1',
        code: 'LUVIOCK10K',
        title: 'Giảm 10.000₫ Mỳ Trộn + Nước',
        desc: 'Áp dụng cho hóa đơn từ 45.000₫',
        badge: 'COMBO 24/7',
        badgeColor: 'bg-rose-600 text-white',
        expiry: '31/12/2026',
      },
    ],
  },

  guardian: {
    id: 'rb_guardian',
    name: 'Guardian Cosmetics',
    slug: 'guardian',
    type: 'store',
    category: 'Chăm sóc sức khỏe & Sắc đẹp',
    logo: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1512290900672-1f5be634df49?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Chuyên gia chăm sóc sức khỏe & sắc đẹp',
    description:
      'Hơn 500+ thương hiệu mỹ phẩm chính hãng hàng đầu thế giới (La Roche-Posay, L\'Oreal, Anessa, Maybelline, Innisfree) và dược phẩm chăm sóc cá nhân chuẩn quốc tế.',
    maxCashbackRate: 20,
    displayCashback: 'Hoàn tiền đến 20%',
    rating: 4.9,
    totalOrders: 135000,
    reviewCount: 11200,
    popular: true,
    address: '117 Đồng Khởi, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    branchCount: '110+ cửa hàng trên toàn quốc',
    phone: '028 3824 8888',
    openHours: '08:30 - 22:00',
    storeId: 'gd',
    lat: 10.7752,
    lng: 106.7029,
    perks: ['Hoàn 20% cho mỹ phẩm chăm sóc da', 'Tặng mẫu thử cao cấp cho đơn từ 200k'],
    terms: ['Áp dụng tại mọi cửa hàng Guardian và trên Luvio Mall'],
    vouchers: [
      {
        id: 'v_gd_1',
        code: 'LUVIOGD50K',
        title: 'Giảm 50.000₫ Mỹ Phẩm Da',
        desc: 'Đơn hàng từ 350.000₫',
        badge: 'BEAUTY DEAL',
        badgeColor: 'bg-blue-600 text-white',
        expiry: '31/12/2026',
      },
    ],
  },

  'lotte-mart': {
    id: 'rb_lotte_mart',
    name: 'LOTTE Mart',
    slug: 'lotte-mart',
    type: 'store',
    category: 'Siêu thị & Đại siêu thị',
    logo: 'https://lottemart.vn/media/wysiwyg/logo.png',
    bannerImage: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Chất lượng Hàn Quốc - Vì người tiêu dùng Việt',
    description:
      'Hệ thống đại siêu thị phong phú với thực phẩm tươi sống, nông sản an toàn, hàng tiêu dùng chuẩn Hàn Quốc Choice L cùng dịch vụ Speed L giao hàng siêu tốc.',
    maxCashbackRate: 10,
    displayCashback: 'Hoàn tiền đến 10%',
    rating: 4.8,
    totalOrders: 118000,
    reviewCount: 9800,
    popular: true,
    address: '469 Nguyễn Hữu Thọ, Phường Tân Hưng, Quận 7, TP. Hồ Chí Minh',
    branchCount: '16 trung tâm thương mại & đại siêu thị',
    phone: '028 3775 3232',
    openHours: '08:00 - 22:00',
    storeId: 'lotte-mart',
    lat: 10.7394,
    lng: 106.7009,
    perks: ['Miễn phí giao hàng trong ngày đơn từ 300k', 'Tích điểm L.Point song song ví Luvio'],
    terms: ['Áp dụng thanh toán tại quầy và ứng dụng Speed L'],
    vouchers: [
      {
        id: 'v_lm_1',
        code: 'LUVIOLOTTE50',
        title: 'Giảm 50.000₫ Bách hóa gia đình',
        desc: 'Đơn từ 400.000₫',
        badge: 'SIÊU THỊ',
        badgeColor: 'bg-rose-600 text-white',
        expiry: '31/12/2026',
      },
    ],
  },
};

/**
 * Fetch restaurant / brand details by slug with smart fallback
 */
export function getRestaurantOrBrand(slug?: string): RestaurantBrandInfo {
  if (!slug) {
    return RESTAURANT_BRANDS_DATABASE['phuc-long'];
  }
  const clean = slug.toLowerCase().trim();
  if (RESTAURANT_BRANDS_DATABASE[clean]) {
    return RESTAURANT_BRANDS_DATABASE[clean];
  }

  // Check partial key matches
  const foundKey = Object.keys(RESTAURANT_BRANDS_DATABASE).find(
    (k) => clean.includes(k) || k.includes(clean)
  );
  if (foundKey) {
    return RESTAURANT_BRANDS_DATABASE[foundKey];
  }

  // Dynamic fallback for any arbitrary brand name / slug
  const titleFormatted = clean
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return {
    id: `rb_${clean}`,
    name: titleFormatted,
    slug: clean,
    type: clean.includes('restaurant') || clean.includes('tea') || clean.includes('coffee') ? 'restaurant' : 'brand',
    category: 'Đối tác liên kết Luvio',
    logo: `https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=200&q=80`,
    bannerImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Ưu đãi & Hoàn tiền độc quyền trên Luvio',
    description: `Thương hiệu đối tác chính thức ${titleFormatted} mang đến trải nghiệm mua sắm thông minh và hoàn tiền thật cho khách hàng Luvio.`,
    maxCashbackRate: 15,
    displayCashback: 'Hoàn tiền đến 15%',
    rating: 4.8,
    totalOrders: 45000,
    reviewCount: 3200,
    popular: true,
    address: '63 Ngô Đức Kế, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    branchCount: 'Chi nhánh trên toàn quốc',
    phone: '1900 6868',
    openHours: '08:00 - 22:00',
    storeId: 'pl',
    lat: 10.7733,
    lng: 106.7042,
    perks: ['Hoàn tiền tự động vào ví Luvio sau mỗi giao dịch', 'Cam kết 100% sản phẩm và dịch vụ chính hãng'],
    terms: ['Áp dụng quy định hoàn tiền chuẩn của sàn đối tác'],
    vouchers: [
      {
        id: `v_${clean}_1`,
        code: `LUVIO${clean.substring(0, 4).toUpperCase()}30K`,
        title: 'Giảm 30.000₫ cho thành viên mới',
        desc: 'Áp dụng cho mọi đơn hàng đầu tiên',
        badge: 'ƯU ĐÃI',
        badgeColor: 'bg-primary text-white',
        expiry: '31/12/2026',
      },
    ],
  };
}

/**
 * Get all products/dishes belonging to a specific restaurant or brand
 */
export function getProductsByBrand(brandSlug: string): CategoryProduct[] {
  const clean = (brandSlug || '').toLowerCase().trim();
  const allProducts = Object.values(CATEGORY_PRODUCTS_DATABASE).flat();

  const matched = allProducts.filter((p) => {
    const slug = (p.brandSlug || '').toLowerCase().trim();
    const name = (p.brandName || '').toLowerCase().trim();
    return (
      slug === clean ||
      slug.includes(clean) ||
      clean.includes(slug) ||
      name.includes(clean)
    );
  });

  if (matched.length > 0) {
    return matched;
  }

  // If no direct match, return representative top picks from the matching category
  return allProducts.slice(0, 4);
}

export interface EquivalentBrandRecommendation {
  brand: RestaurantBrandInfo;
  reason: string;
  badge: string;
  cashbackDiff: number; // brand.maxCashbackRate - currentBrand.maxCashbackRate
  isHigherCashback: boolean;
  highlightPerk: string;
}

/**
 * Curated equivalent pairings for restaurants and brands
 */
const CURATED_EQUIVALENT_BRANDS: Record<
  string,
  {
    targetSlug: string;
    reason: string;
    badge: string;
  }
> = {
  'phuc-long': {
    targetSlug: 'highlands-coffee',
    reason: 'Cùng phân khúc Trà & Cà phê di sản Việt Nam với hơn 600 quán toàn quốc, ưu đãi hoàn tiền tới 15%!',
    badge: '☕ Quán Cà Phê Tương Đương',
  },
  'highlands-coffee': {
    targetSlug: 'phuc-long',
    reason: 'Cùng phân khúc Trà & Đồ uống đậm vị trà nổi tiếng, hoàn tiền tức thì 15% tại quầy thanh toán!',
    badge: '🍵 Quán Trà & Đồ Uống Tương Đương',
  },
  haidilao: {
    targetSlug: 'golden-gate',
    reason: 'Chuỗi ẩm thực lẩu nướng Gogi House, Kichi-Kichi, Manwah cùng phân khúc lẩu nướng cao cấp, hoàn 12%!',
    badge: '🍲 Nhà Hàng Lẩu Nướng Tương Đương',
  },
  'golden-gate': {
    targetSlug: 'haidilao',
    reason: 'Thương hiệu lẩu thượng hạng dịch vụ 5 sao, quầy tráng miệng miễn phí và hoàn tiền đến 12%!',
    badge: '🥢 Nhà Hàng Lẩu Nướng Tương Đương',
  },
  'pizza-4ps': {
    targetSlug: 'kfc',
    reason: 'Ẩm thực chuỗi phong cách quốc tế được yêu thích, đa dạng combo ngon miệng và hoàn tiền nhanh!',
    badge: '🍕 Ẩm Thực Chuỗi Tương Đương',
  },
  kfc: {
    targetSlug: 'pizza-4ps',
    reason: 'Chuỗi ẩm thực phong cách quốc tế, pizza phô mai thủ công hảo hạng và trải nghiệm ẩm thực ấm cúng!',
    badge: '🍗 Ẩm Thực Chuỗi Tương Đương',
  },
  shopee: {
    targetSlug: 'lazada',
    reason: 'Sàn thương mại điện tử LazMall 100% chính hãng, kết hợp voucher Luvio và hoàn tiền đến 10%!',
    badge: '🛒 Sàn TMĐT Đối Sánh',
  },
  lazada: {
    targetSlug: 'shopee',
    reason: 'Sàn thương mại điện tử hàng đầu Shopee Mall, đa dạng ngành hàng phong phú và hoàn tiền 10.5%!',
    badge: '🛍️ Sàn TMĐT Đối Sánh',
  },
  tiki: {
    targetSlug: 'shopee',
    reason: 'Sàn thương mại điện tử chính hãng, giao nhanh và tích lũy dòng tiền hoàn Luvio trọn đời!',
    badge: '📦 Sàn TMĐT Đối Sánh',
  },
  'annam-gourmet': {
    targetSlug: 'lotte-mart',
    reason: 'Chuỗi siêu thị thực phẩm tươi sống quy mô lớn chuẩn quốc tế, hoàn tiền tiện lợi tới 8%!',
    badge: '🥗 Siêu Thị Thực Phẩm Tương Đương',
  },
  'lotte-mart': {
    targetSlug: 'annam-gourmet',
    reason: 'Chuỗi thực phẩm hữu cơ organic và hàng nhập khẩu châu Âu cao cấp, hoàn tiền 8%!',
    badge: '🍎 Siêu Thị Nhập Khẩu Tương Đương',
  },
  'circle-k': {
    targetSlug: 'guardian',
    reason: 'Chuỗi bán lẻ tiện ích chăm sóc sức khỏe & sắc đẹp chính hãng, phủ rộng và hoàn tiền 10%!',
    badge: '🏪 Chuỗi Bán Lẻ Tiện Ích',
  },
  guardian: {
    targetSlug: 'circle-k',
    reason: 'Chuỗi cửa hàng tiện lợi mở cửa 24/7 phủ khắp các trục đường chính, hoàn tiền 10% tại quầy!',
    badge: '🏪 Cửa Hàng Tiện Lợi 24/7',
  },
};

/**
 * Get 1 equivalent restaurant or brand recommendation
 */
export function getEquivalentRestaurantOrBrand(
  brandSlug: string | null | undefined
): EquivalentBrandRecommendation | null {
  if (!brandSlug) return null;
  const currentSlug = brandSlug.toLowerCase().trim();
  const currentBrand = getRestaurantOrBrand(currentSlug);

  let targetBrand: RestaurantBrandInfo | null = null;
  let reason = 'Đối tác tương đương cùng lĩnh vực và chất lượng dịch vụ';
  let badge = currentBrand.type === 'restaurant' || currentBrand.type === 'cafe'
    ? '🍽️ Nhà Hàng Tương Đương Đề Xuất'
    : '🏪 Đối Tác Tương Đương Đề Xuất';

  // 1. Curated match
  if (CURATED_EQUIVALENT_BRANDS[currentSlug]) {
    const curated = CURATED_EQUIVALENT_BRANDS[currentSlug];
    targetBrand = getRestaurantOrBrand(curated.targetSlug);
    reason = curated.reason;
    badge = curated.badge;
  }

  // 2. Fallback: match by type or category
  if (!targetBrand || targetBrand.slug === currentSlug) {
    const all = Object.values(RESTAURANT_BRANDS_DATABASE).filter((b) => b.slug !== currentSlug);
    const sameType = all.filter((b) => b.type === currentBrand.type);
    const pool = sameType.length > 0 ? sameType : all;
    targetBrand = pool[0] || null;
  }

  if (!targetBrand) return null;

  const cashbackDiff = targetBrand.maxCashbackRate - currentBrand.maxCashbackRate;
  const isHigherCashback = cashbackDiff > 0;
  const highlightPerk = targetBrand.perks?.[0] || 'Hoàn tiền tự động vào Ví Luvio sau mỗi đơn';

  return {
    brand: targetBrand,
    reason,
    badge,
    cashbackDiff,
    isHigherCashback,
    highlightPerk,
  };
}
