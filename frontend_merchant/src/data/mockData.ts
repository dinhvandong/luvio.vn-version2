import { Order, OrderItem, StoreBranch, Campaign, CommissionPolicy, ReconciliationCycle, StorefrontProfile, StorefrontProduct } from '../types/merchant';

export const INITIAL_STOREFRONT_PROFILE: StorefrontProfile = {
  brandName: 'Highlands Coffee',
  displayName: 'Highlands Coffee — Tự Hào Cà Phê Đậm Đà Bản Sắc Việt',
  slug: 'highlands-coffee-vietnam',
  category: 'Ăn uống (F&B) & Cà phê chuỗi',
  tagline: 'Đậm vị Phin Việt, ngọt ngào kết nối từng câu chuyện hàng ngày',
  description: 'Highlands Coffee sinh ra từ niềm đam mê bất tận với hạt cà phê Việt Nam. Trải qua hơn 20 năm phát triển, chúng tôi tự hào mang đến những tách Phin Sữa Đá đậm đà, Trà Sen Vàng thanh mát và Freeze Trà Xanh chuẩn vị cho hàng triệu khách hàng tại hơn 600 quán trên toàn quốc.',
  hotline: '1900 1755',
  headquartersAddress: 'Tầng 7, Tòa nhà Central Plaza, 17 Lê Duẩn, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
  website: 'https://www.highlandscoffee.com.vn',
  cashbackRateMin: 10,
  cashbackRateMax: 15,
  cpaCommissionRate: 18,
  specialOfferBadge: '⚡ HOÀN TIỀN 10% - 15% TẠI QUẦY',
  promoHighlights: [
    'Hoàn tiền ngay 15% cho mọi hóa đơn đồ uống từ 80.000₫ qua quét mã Standee QR Luvio',
    'Khung giờ vàng (Happy Hour) 14:00 - 17:00 thứ 3, 4, 5 hoàn bùng nổ 18%',
    'Áp dụng đồng thời toàn bộ 600+ quán Highlands Coffee trên toàn quốc',
    'Tiền hoàn thực tế về thẳng ví Luvio trong vòng 3 giây, rút nhanh tài khoản ngân hàng'
  ],
  operatingHours: '07:00 - 23:00 (Thứ 2 - Chủ Nhật)',
  isPublishedOnWebTong: true,
  products: [
    {
      id: 'prod-01',
      sku: 'CF-SUA-DA-L',
      name: 'Phin Sữa Đá (Size L)',
      category: 'Cà Phê Phin Truyền Thống',
      price: 45000,
      originalPrice: 49000,
      cashbackRate: 15,
      description: 'Hạt cà phê Robusta & Arabica phối trộn theo bí quyết gia truyền, pha phin truyền thống hòa quyện cùng sữa đặc ngọt béo đặc trưng.',
      isBestSeller: true,
      inStock: true
    },
    {
      id: 'prod-02',
      sku: 'FREEZE-TRA-XANH',
      name: 'Freeze Trà Xanh (Size M)',
      category: 'Đá Xay Freeze',
      price: 65000,
      originalPrice: 69000,
      cashbackRate: 15,
      description: 'Bột trà xanh thượng hạng xay mịn cùng đá mát lạnh, topping thạch trà xanh giòn dai và lớp kem whip béo ngậy.',
      isBestSeller: true,
      inStock: true
    },
    {
      id: 'prod-03',
      sku: 'TRA-SEN-VANG',
      name: 'Trà Sen Vàng Củ Năng (Size L)',
      category: 'Trà Trái Cây & Trà Sen',
      price: 59000,
      originalPrice: 65000,
      cashbackRate: 12,
      description: 'Trà Ô long thượng hạng thơm mát kết hợp hạt sen bùi béo, thạch củ năng giòn ngọt và lớp kem béo thơm dịu.',
      isBestSeller: true,
      inStock: true
    },
    {
      id: 'prod-04',
      sku: 'BANH-MI-GA',
      name: 'Bánh Mì Gà Xé Nước Tương',
      category: 'Bánh Mì & Đồ Ăn Kèm',
      price: 35000,
      originalPrice: 39000,
      cashbackRate: 10,
      description: 'Bánh mì nướng giòn rụm kẹp thịt gà xé đậm đà sốt nước tương tỏi ớt, dưa leo ngò gai tươi mát.',
      isBestSeller: true,
      inStock: true
    },
    {
      id: 'prod-05',
      sku: 'FREEZE-CARAMEL',
      name: 'Caramel Phin Freeze (Size L)',
      category: 'Đá Xay Freeze',
      price: 69000,
      originalPrice: 75000,
      cashbackRate: 15,
      description: 'Cà phê phin thơm lừng kết hợp sốt caramel ngọt đượm, thạch cà phê giòn ngọt và kem bông tuyết.',
      isBestSeller: false,
      inStock: true
    },
    {
      id: 'prod-06',
      sku: 'BANH-SU-KEM',
      name: 'Bánh Mousse Cacao Phô Mai',
      category: 'Bánh Ngọt Tráng Miệng',
      price: 35000,
      originalPrice: 39000,
      cashbackRate: 10,
      description: 'Lớp mousse cacao đăng đắng quyện cùng phô mai kem béo mịn, ngọt thanh dịu nhẹ.',
      isBestSeller: false,
      inStock: true
    }
  ]
};

export const STORE_INFO = {
  id: 'partner_highlands_vn',
  brandName: 'Highlands Coffee',
  displayName: 'Highlands Coffee — Cổng Quản Trị Đối Tác',
  tier: 'ĐỐI TÁC THƯƠNG HIỆU KIM CƯƠNG F&B',
  category: 'Ăn uống (F&B) & Cà phê chuỗi',
  slug: 'highlands-coffee',
  logoUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=120&h=120&q=80',
  description: 'Thương hiệu cà phê hàng đầu Việt Nam, phục vụ đậm đà bản sắc Việt qua từng ly Phin Sữa Đá, Freeze Trà Xanh và Bánh mì truyền thống.',
  ownerName: 'Lê Hoàng Nam',
  hotline: '1900 1755',
  supportHotline: '1900-LUVIO-PARTNER (1900-588-467)',
  bankAccount: {
    bankName: 'Vietcombank - Ngân hàng TMCP Ngoại Thương VN',
    accountNumber: '0011004899999',
    accountHolder: 'CONG TY CP DICH VU CA PHE CAO NGUYEN (HIGHLANDS)',
    qrCodeString: '00020101021238580010A00000072701260006970436011300110048999990208QRIBFTTA53037045802VN6304E882'
  },
  kpiStats: {
    gmvTotal: 185400000,
    gmvGrowthPercent: 28.5,
    ordersCount: 642,
    completionRatePercent: 98.2,
    currentCashbackText: 'Hoàn tiền 10% - 15%',
    cashbackChannelNote: 'Áp dụng qua quét mã QR tại quầy & giao hàng',
    cpaTotalCost: 16686000,
    cpaCostNote: 'Chi trả phí trên đơn thành công 100%'
  }
};

export const INITIAL_BRANCHES: StoreBranch[] = [
  {
    id: 'STR-HL-001',
    code: 'HL-HAN-01',
    name: 'Highlands Coffee - Nhà Hát Lớn Hà Nội',
    address: '1 Tràng Tiền, Phường Tràng Tiền, Quận Hoàn Kiếm, Hà Nội',
    district: 'Hoàn Kiếm',
    city: 'Hà Nội',
    hotline: '024 3933 0169',
    managerName: 'Trần Minh Quang',
    lat: 21.0245,
    lng: 105.8576,
    geoRadiusKm: 3.0,
    operatingHours: '07:00 - 23:00 (Thứ 2 - CN)',
    status: 'OPEN',
    totalOrdersToday: 48,
    todayGmv: 4250000
  },
  {
    id: 'STR-HL-002',
    code: 'HL-HAN-02',
    name: 'Highlands Coffee - Bà Triệu Flagship',
    address: '191 Bà Triệu, Phường Lê Đại Hành, Quận Hai Bà Trưng, Hà Nội',
    district: 'Hai Bà Trưng',
    city: 'Hà Nội',
    hotline: '024 3974 8888',
    managerName: 'Nguyễn Thị Thu Hà',
    lat: 21.0118,
    lng: 105.8492,
    geoRadiusKm: 3.5,
    operatingHours: '06:30 - 22:30 (Thứ 2 - CN)',
    status: 'OPEN',
    totalOrdersToday: 62,
    todayGmv: 5890000
  },
  {
    id: 'STR-HL-003',
    code: 'HL-SGN-01',
    name: 'Highlands Coffee - Vincom Đồng Khởi',
    address: '72 Lê Thánh Tôn, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    district: 'Quận 1',
    city: 'TP. Hồ Chí Minh',
    hotline: '028 3827 5599',
    managerName: 'Lê Hoàng Phong',
    lat: 10.7779,
    lng: 106.7015,
    geoRadiusKm: 4.0,
    operatingHours: '07:30 - 22:30 (Thứ 2 - CN)',
    status: 'BUSY',
    totalOrdersToday: 75,
    todayGmv: 7120000
  },
  {
    id: 'STR-HL-004',
    code: 'HL-SGN-02',
    name: 'Highlands Coffee - Vạn Hạnh Mall',
    address: '11 Sư Vạn Hạnh, Phường 12, Quận 10, TP. Hồ Chí Minh',
    district: 'Quận 10',
    city: 'TP. Hồ Chí Minh',
    hotline: '028 3862 3345',
    managerName: 'Phạm Thuỳ Linh',
    lat: 10.7702,
    lng: 106.6698,
    geoRadiusKm: 3.0,
    operatingHours: '08:00 - 22:00 (Thứ 2 - CN)',
    status: 'OPEN',
    totalOrdersToday: 51,
    todayGmv: 4680000
  },
  {
    id: 'STR-HL-005',
    code: 'HL-SGN-03',
    name: 'Highlands Coffee - Landmark 81 Tower',
    address: '208 Nguyễn Hữu Cảnh, Phường 22, Quận Bình Thạnh, TP. Hồ Chí Minh',
    district: 'Bình Thạnh',
    city: 'TP. Hồ Chí Minh',
    hotline: '028 3620 9988',
    managerName: 'Vũ Đăng Khoa',
    lat: 10.7951,
    lng: 106.7219,
    geoRadiusKm: 3.5,
    operatingHours: '07:00 - 23:00 (Thứ 2 - CN)',
    status: 'OPEN',
    totalOrdersToday: 39,
    todayGmv: 3950000
  }
];

export const MENU_CATALOG: OrderItem[] = [
  { sku: 'CF-SUA-DA-L', name: 'Phin Sữa Đá (Size L)', quantity: 1, price: 45000 },
  { sku: 'CF-SUA-DA-M', name: 'Phin Sữa Đá (Size M)', quantity: 1, price: 39000 },
  { sku: 'FREEZE-TRA-XANH', name: 'Freeze Trà Xanh (Size M)', quantity: 1, price: 65000 },
  { sku: 'FREEZE-CARAMEL', name: 'Caramel Phin Freeze (Size L)', quantity: 1, price: 69000 },
  { sku: 'TRA-SEN-VANG', name: 'Trà Sen Vàng Củ Năng (Size L)', quantity: 1, price: 59000 },
  { sku: 'BANH-MI-GA', name: 'Bánh Mì Gà Xé Nước Tương', quantity: 1, price: 35000 },
  { sku: 'BANH-MI-THIT-NUONG', name: 'Bánh Mì Thịt Nướng Đặc Biệt', quantity: 1, price: 39000 },
  { sku: 'BANH-SU-KEM', name: 'Bánh Mousse Cacao Phô Mai', quantity: 1, price: 35000 }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-20261106-99812',
    customerName: 'Nguyễn Văn Hoàng',
    customerPhone: '0988***214',
    clickId: 'clk_pos_88293a1b',
    storeId: 'STR-HL-001',
    branchName: 'Highlands Coffee - Nhà Hát Lớn Hà Nội',
    cashierId: 'staff_thu_ngan_02',
    timestamp: '2026-11-06T13:20:00Z',
    gmv: 350000,
    netAmount: 350000,
    discountAmount: 0,
    cashbackRate: 15,
    cashbackAmount: 52500,
    cpaRate: 18,
    cpaFee: 63000,
    status: 'CONFIRMED',
    method: 'O2O_STANDEE',
    items: [
      { sku: 'CF-SUA-DA-L', name: 'Phin Sữa Đá Size L', quantity: 2, price: 45000 },
      { sku: 'FREEZE-TRA-XANH', name: 'Freeze Trà Xanh Size M', quantity: 3, price: 65000 },
      { sku: 'BANH-MI-GA', name: 'Bánh Mì Gà Xé Nước Tương', quantity: 1, price: 35000 }
    ],
    fraudCheck: {
      geoFencePassed: true,
      deviceFingerprintScore: 98,
      isSuspicious: false
    }
  },
  {
    id: 'ORD-20261106-99785',
    customerName: 'Trần Thị Mỹ Linh',
    customerPhone: '0912***679',
    clickId: 'clk_pos_74112c8e',
    storeId: 'STR-HL-002',
    branchName: 'Highlands Coffee - Bà Triệu Flagship',
    cashierId: 'staff_thu_ngan_01',
    timestamp: '2026-11-06T12:45:10Z',
    gmv: 218000,
    netAmount: 218000,
    discountAmount: 0,
    cashbackRate: 10,
    cashbackAmount: 21800,
    cpaRate: 12,
    cpaFee: 26160,
    status: 'CONFIRMED',
    method: 'POS_INTEGRATED',
    items: [
      { sku: 'TRA-SEN-VANG', name: 'Trà Sen Vàng Củ Năng Size L', quantity: 2, price: 59000 },
      { sku: 'BANH-MI-THIT-NUONG', name: 'Bánh Mì Thịt Nướng Đặc Biệt', quantity: 2, price: 39000 },
      { sku: 'CF-SUA-DA-M', name: 'Phin Sữa Đá Size M', quantity: 1, price: 39000 }
    ],
    fraudCheck: {
      geoFencePassed: true,
      deviceFingerprintScore: 95,
      isSuspicious: false
    }
  },
  {
    id: 'ORD-20261106-99640',
    customerName: 'Lê Quốc Bảo',
    customerPhone: '0903***552',
    clickId: 'clk_pos_33890f91',
    storeId: 'STR-HL-003',
    branchName: 'Highlands Coffee - Vincom Đồng Khởi',
    cashierId: 'staff_thu_ngan_04',
    timestamp: '2026-11-06T11:15:30Z',
    gmv: 149000,
    netAmount: 149000,
    discountAmount: 0,
    cashbackRate: 15,
    cashbackAmount: 22350,
    cpaRate: 18,
    cpaFee: 26820,
    status: 'PENDING',
    method: 'O2O_STANDEE',
    items: [
      { sku: 'FREEZE-CARAMEL', name: 'Caramel Phin Freeze Size L', quantity: 1, price: 69000 },
      { sku: 'CF-SUA-DA-L', name: 'Phin Sữa Đá Size L', quantity: 1, price: 45000 },
      { sku: 'BANH-SU-KEM', name: 'Bánh Mousse Cacao Phô Mai', quantity: 1, price: 35000 }
    ],
    fraudCheck: {
      geoFencePassed: true,
      deviceFingerprintScore: 89,
      isSuspicious: false
    }
  },
  {
    id: 'ORD-20261106-99512',
    customerName: 'Hoàng Minh Tuấn',
    customerPhone: '0975***881',
    clickId: 'clk_pos_55412b10',
    storeId: 'STR-HL-001',
    branchName: 'Highlands Coffee - Nhà Hát Lớn Hà Nội',
    cashierId: 'staff_thu_ngan_02',
    timestamp: '2026-11-06T10:05:40Z',
    gmv: 490000,
    netAmount: 490000,
    discountAmount: 0,
    cashbackRate: 15,
    cashbackAmount: 50000, // Capped at 50,000đ
    cpaRate: 18,
    cpaFee: 88200,
    status: 'CONFIRMED',
    method: 'WEBHOOK_API',
    items: [
      { sku: 'FREEZE-TRA-XANH', name: 'Freeze Trà Xanh Size M', quantity: 4, price: 65000 },
      { sku: 'TRA-SEN-VANG', name: 'Trà Sen Vàng Củ Năng Size L', quantity: 3, price: 59000 },
      { sku: 'BANH-MI-GA', name: 'Bánh Mì Gà Xé Nước Tương', quantity: 1, price: 35000 }
    ],
    fraudCheck: {
      geoFencePassed: true,
      deviceFingerprintScore: 92,
      isSuspicious: false
    }
  },
  {
    id: 'ORD-20261106-99304',
    customerName: 'Đỗ Hải Đăng',
    customerPhone: '0938***410',
    clickId: 'clk_pos_99814a77',
    storeId: 'STR-HL-004',
    branchName: 'Highlands Coffee - Vạn Hạnh Mall',
    cashierId: 'staff_thu_ngan_03',
    timestamp: '2026-11-06T09:22:15Z',
    gmv: 84000,
    netAmount: 84000,
    discountAmount: 0,
    cashbackRate: 10,
    cashbackAmount: 8400,
    cpaRate: 12,
    cpaFee: 10080,
    status: 'CONFIRMED',
    method: 'O2O_STANDEE',
    items: [
      { sku: 'CF-SUA-DA-L', name: 'Phin Sữa Đá Size L', quantity: 1, price: 45000 },
      { sku: 'CF-SUA-DA-M', name: 'Phin Sữa Đá Size M', quantity: 1, price: 39000 }
    ],
    fraudCheck: {
      geoFencePassed: true,
      deviceFingerprintScore: 97,
      isSuspicious: false
    }
  },
  {
    id: 'ORD-20261106-99118',
    customerName: 'Vũ Thanh Thảo',
    customerPhone: '0966***339',
    clickId: 'clk_pos_11209b55',
    storeId: 'STR-HL-005',
    branchName: 'Highlands Coffee - Landmark 81 Tower',
    cashierId: 'staff_thu_ngan_01',
    timestamp: '2026-11-06T08:45:00Z',
    gmv: 128000,
    netAmount: 128000,
    discountAmount: 0,
    cashbackRate: 10,
    cashbackAmount: 12800,
    cpaRate: 12,
    cpaFee: 15360,
    status: 'REVERSED',
    method: 'O2O_STANDEE',
    items: [
      { sku: 'TRA-SEN-VANG', name: 'Trà Sen Vàng Củ Năng Size L', quantity: 1, price: 59000 },
      { sku: 'FREEZE-CARAMEL', name: 'Caramel Phin Freeze Size L', quantity: 1, price: 69000 }
    ],
    fraudCheck: {
      geoFencePassed: true,
      deviceFingerprintScore: 91,
      isSuspicious: false,
      flags: ['Đổi trả hàng tại quầy: Khách hủy đơn sau khi in bill']
    }
  }
];

export const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: 'CMP-2026-001',
    title: 'Tuần Lễ Cà Phê Mới - Hoàn Tiền Đỉnh 15% Tại Quầy',
    badge: 'HOT DEAL',
    type: 'BASE_CASHBACK',
    cashbackRate: 15,
    commissionRate: 18,
    startDate: '2026-11-01',
    endDate: '2026-11-30',
    minOrderValue: 80000,
    maxCashbackPerOrder: 50000,
    totalBudgetCap: 25000000,
    currentSpent: 12450000,
    frequencyCapPerUser: 'Tối đa 1 lần / ngày',
    targetBranches: ['ALL'],
    status: 'ACTIVE'
  },
  {
    id: 'CMP-2026-002',
    title: 'Khung Giờ Vàng (Happy Hour) 14h - 17h Siêu Hoàn Tiền',
    badge: '⚡ GIỜ VÀNG',
    type: 'HAPPY_HOUR',
    cashbackRate: 18,
    commissionRate: 21,
    startDate: '2026-11-01',
    endDate: '2026-11-20',
    minOrderValue: 50000,
    maxCashbackPerOrder: 60000,
    totalBudgetCap: 15000000,
    currentSpent: 6200000,
    frequencyCapPerUser: 'Tối đa 1 lần / ca giờ vàng',
    targetBranches: ['STR-HL-001', 'STR-HL-002', 'STR-HL-003'],
    status: 'ACTIVE',
    happyHourConfig: {
      startTime: '14:00',
      endTime: '17:00',
      daysOfWeek: [2, 3, 4], // Tue, Wed, Thu
      boostedRate: 18
    }
  },
  {
    id: 'CMP-2026-003',
    title: 'Chào Mừng Bạn Mới Luvio — Nhân Đôi Hoàn Tiền Đơn Đầu',
    badge: 'WELCOME X2',
    type: 'WELCOME_DEAL',
    cashbackRate: 20,
    commissionRate: 23,
    startDate: '2026-10-15',
    endDate: '2026-11-15',
    minOrderValue: 60000,
    maxCashbackPerOrder: 40000,
    totalBudgetCap: 10000000,
    currentSpent: 8750000,
    frequencyCapPerUser: 'Chỉ áp dụng cho đơn đầu tiên',
    targetBranches: ['ALL'],
    status: 'ACTIVE'
  }
];

export const INITIAL_POLICIES: CommissionPolicy[] = [
  {
    versionId: 'POL-HL-v2.1',
    type: 'CATEGORY',
    categoryRates: [
      { category: 'Đồ uống cà phê & Freeze', rate: 15 },
      { category: 'Trà hoa quả & Đá xay đặc biệt', rate: 12 },
      { category: 'Bánh mì & Đồ ăn nhẹ', rate: 10 },
      { category: 'Hàng đóng gói & Quà tặng', rate: 6 }
    ],
    effectiveDate: '2026-11-01',
    noticePeriodDays: 7,
    status: 'ACTIVE'
  },
  {
    versionId: 'POL-HL-v2.0',
    type: 'FLAT',
    flatRate: 12,
    effectiveDate: '2026-08-01',
    noticePeriodDays: 7,
    status: 'HISTORICAL'
  }
];

export const INITIAL_RECONCILIATION_CYCLES: ReconciliationCycle[] = [
  {
    id: 'REC-202611-P1',
    cycleName: 'Kỳ 1 Tháng 11/2026 (01/11 - 15/11/2026)',
    periodType: 'T+15',
    startDate: '2026-11-01',
    endDate: '2026-11-15',
    totalGmv: 185400000,
    totalOrdersCount: 642,
    confirmedOrdersCount: 630,
    reversedOrdersCount: 12,
    grossCommission: 17100000,
    adjustmentsDeduction: 414000, // Refund deduction
    netPayableCommission: 16686000,
    vatRate: 8,
    vatAmount: 1334880,
    totalPaymentWithVat: 18020880,
    status: 'PENDING_MERCHANT_CONFIRMATION',
    vietQrUrl: 'https://api.vietqr.io/image/970422-0011004899999-compact.png?amount=18020880&addInfo=LUVIO%20HIGHLANDS%20REC202611P1'
  },
  {
    id: 'REC-202610-P2',
    cycleName: 'Kỳ 2 Tháng 10/2026 (16/10 - 31/10/2026)',
    periodType: 'T+15',
    startDate: '2026-10-16',
    endDate: '2026-10-31',
    totalGmv: 144200000,
    totalOrdersCount: 498,
    confirmedOrdersCount: 492,
    reversedOrdersCount: 6,
    grossCommission: 13450000,
    adjustmentsDeduction: 210000,
    netPayableCommission: 13240000,
    vatRate: 8,
    vatAmount: 1059200,
    totalPaymentWithVat: 14299200,
    status: 'PAID',
    invoiceNumber: 'VAT-LUVIO-2026-10-0982'
  }
];

export const SOP_CHAPTERS = [
  {
    id: 'sec-1',
    number: '01',
    title: 'Tổng quan hợp tác với Luvio',
    summary: 'Mô hình tiếp thị hiệu suất thuần túy (CPA). Không phí duy trì cố định, chỉ chi trả khi đơn hàng hoàn tất. Công thức phân bổ CPA = Cashback (60-80%) + Referral + Phí nền tảng.'
  },
  {
    id: 'sec-2',
    number: '02',
    title: 'Nghiệp vụ 1: Đăng ký, thẩm định & Khởi tạo quầy / Gian hàng',
    summary: 'Hồ sơ KYB 4 bước (CCCD/GPKD, mặt tiền quầy, menu niêm yết). Khởi tạo Storefront POS, tọa độ GPS bản đồ, xuất bộ ấn phẩm Standee O2O QR A5/A6 và phân quyền 4 vai trò RBAC.'
  },
  {
    id: 'sec-3',
    number: '03',
    title: 'Nghiệp vụ 2: Quản lý & Chỉnh sửa thông tin cửa hàng',
    summary: 'Cập nhật logo (512x512) & banner (1200x600). Thiết lập bán kính gợi ý Geo-fence (1km - 10km). Trạng thái quầy OPEN/BUSY/TEMP_CLOSED. Bảo mật thẩm định 4h khi đổi STK VietQR.'
  },
  {
    id: 'sec-4',
    number: '04',
    title: 'Nghiệp vụ 3: Tạo, quản lý & Đăng chương trình khuyến mãi',
    summary: 'Quy trình 5 bước tạo chiến dịch: Cashback cơ bản, Happy Hour boost 14h-17h, Cap limit trần tối đa/đơn & ngân sách tổng. Duyệt nội dung trong 2-4h, tạm dừng tức thì trong 60s.'
  },
  {
    id: 'sec-5',
    number: '05',
    title: 'Nghiệp vụ 4: Cấu hình & Thay đổi tỷ lệ chiết khấu đối tác',
    summary: 'Chiết khấu phẳng vs phân tầng vs bậc thang GMV. Quy tắc Notice Period 07 ngày làm việc khi GIẢM chiết khấu. Nguyên tắc bất hồi tố (Non-retroactive) và phiên bản Policy Versioning.'
  },
  {
    id: 'sec-6',
    number: '06',
    title: 'Nghiệp vụ 5: Vận hành bán hàng tại quầy & Đồng bộ đơn hàng',
    summary: 'SOP 3 bước của thu ngân quầy. Tích hợp Standee QR độc lập, phần mềm POS (KiotViet, Sapo, Haravan) hoặc Webhook API. Vòng đời đơn PENDING ➔ CONFIRMED ➔ REJECTED ➔ REVERSED.'
  },
  {
    id: 'sec-7',
    number: '07',
    title: 'Nghiệp vụ 6: Đối soát doanh thu & Thanh toán công nợ',
    summary: 'Chu kỳ T+15 (ngày 15 & cuối tháng) hoặc T+30. Bảng kê 3 bên, 05 ngày khiếu nại sai lệch, xuất hóa đơn VAT điện tử và quyết toán công nợ qua quét mã VietQR tự động.'
  },
  {
    id: 'sec-8',
    number: '08',
    title: 'Nghiệp vụ 7: Phòng chống gian lận & An toàn doanh thu',
    summary: 'Nhận diện kịch bản thu ngân trục lợi bill hoặc khách fake GPS. Hệ thống AI Fraud Shield: Geo-fencing, Device Fingerprinting và Hold Period giữ an toàn tuyệt đối cho chủ quán.'
  },
  {
    id: 'sec-9',
    number: '09',
    title: 'Phụ lục & Biểu mẫu chuẩn',
    summary: 'Checklist 24h mở quầy thần tốc. Đặc tả cấu trúc Webhook Order Postback API JSON chuẩn HMAC-SHA256. Hotline khẩn cấp 24/7 1900-LUVIO-PARTNER tiếp nhận sự cố trong 15 phút.'
  }
];
