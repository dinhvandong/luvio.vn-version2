export interface CategoryProduct {
  id: string;
  name: string;
  slug: string;
  category: string;
  subCategory: string;
  brandName: string;
  brandSlug: string;
  brandLogoText?: string;
  image: string;
  originalPrice: number;
  salePrice: number;
  cashbackRate: number; // e.g. 15 (%)
  cashbackAmount: number; // e.g. 9750
  effectivePrice: number; // salePrice - cashbackAmount
  rating: number;
  reviewCount: number;
  soldCount: string;
  tags: string[];
  description: string;
  features: string[];
  inStock: boolean;
  location: string;
  channel: 'delivery' | 'instore' | 'voucher' | 'ecom';
  channelBadge: string;
  channelIcon: string;
  options?: {
    name: string;
    values: string[];
  }[];
}

export const CATEGORY_PRODUCTS_DATABASE: Record<string, CategoryProduct[]> = {
  // 1. ẨM THỰC & NHÀ HÀNG
  food: [
    {
      id: 'prd_food_1',
      name: 'Trà Đào Cam Sả Phúc Long (Size L) - Tươi Mát Thơm Ngon',
      slug: 'tra-dao-cam-sa-phuc-long',
      category: 'food',
      subCategory: 'cafe_tea',
      brandName: 'Phúc Long Coffee & Tea',
      brandSlug: 'phuc-long',
      brandLogoText: 'PL',
      image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=80',
      originalPrice: 70000,
      salePrice: 58000,
      cashbackRate: 15,
      cashbackAmount: 8700,
      effectivePrice: 49300,
      rating: 4.9,
      reviewCount: 3420,
      soldCount: '12.4k',
      tags: ['Bán chạy #1', 'Quét QR quầy', 'Hoàn 24h'],
      description: 'Hương vị trà đen thượng hạng hòa quyện đào tươi vàng ươm, cam sành mọng nước và sả thơm dịu mát đặc trưng Phúc Long.',
      features: ['Trà ủ lạnh tiêu chuẩn Phúc Long', '3 miếng đào giòn tươi giòn sần sật', 'Có thể tùy chỉnh 30% - 50% - 70% đường/đá'],
      inStock: true,
      location: 'Hồ Chí Minh & Hà Nội',
      channel: 'instore',
      channelBadge: 'Quét QR tại quầy',
      channelIcon: 'qr_code_scanner',
      options: [
        { name: 'Kích cỡ', values: ['Size M', 'Size L (+10.000₫)'] },
        { name: 'Lượng đường', values: ['Ít đường (50%)', 'Bình thường (100%)', 'Không đường'] },
      ],
    },
    {
      id: 'prd_food_2',
      name: 'Combo Phin Sữa Đá Đậm Đà + Bánh Mì Thịt Nướng Highlands',
      slug: 'combo-phin-sua-da-banh-mi-highlands',
      category: 'food',
      subCategory: 'cafe_tea',
      brandName: 'Highlands Coffee',
      brandSlug: 'highlands-coffee',
      brandLogoText: 'HL',
      image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
      originalPrice: 75000,
      salePrice: 59000,
      cashbackRate: 12,
      cashbackAmount: 7080,
      effectivePrice: 51920,
      rating: 4.8,
      reviewCount: 2850,
      soldCount: '9.8k',
      tags: ['Bữa sáng chuẩn vị', 'Deal sốc', 'Hoàn tức thì'],
      description: 'Khởi đầu ngày mới tỉnh táo với cà phê Robusta tuyển chọn pha phin truyền thống và bánh mì nướng giòn rụm nhân thịt nướng đậm đà.',
      features: ['Cà phê Robusta Buôn Ma Thuột 100%', 'Bánh mì nướng nóng hổi tại quầy', 'Tích điểm Luvio song song Highlands Rewards'],
      inStock: true,
      location: 'Toàn quốc (300+ chi nhánh)',
      channel: 'instore',
      channelBadge: 'In-store QR',
      channelIcon: 'storefront',
      options: [
        { name: 'Loại cà phê', values: ['Phin Sữa Đá', 'Phin Đen Đá', 'Bạc Xỉu Đá'] },
        { name: 'Loại bánh mì', values: ['Thịt Nướng', 'Xíu Mại', 'Gà Xé Nước Tương'] },
      ],
    },
    {
      id: 'prd_food_3',
      name: 'Set Buffet Lẩu Nấm & Bò Mỹ Thượng Hạng Haidilao 2 Ngăn',
      slug: 'set-lau-haidilao-bo-my-thuong-hang',
      category: 'food',
      subCategory: 'hotpot',
      brandName: 'Haidilao Hotpot',
      brandSlug: 'haidilao',
      brandLogoText: 'HDL',
      image: 'https://images.unsplash.com/photo-1547928576-a4a33237cbc3?auto=format&fit=crop&w=600&q=80',
      originalPrice: 450000,
      salePrice: 389000,
      cashbackRate: 10,
      cashbackAmount: 38900,
      effectivePrice: 350100,
      rating: 4.95,
      reviewCount: 1980,
      soldCount: '4.2k',
      tags: ['Dịch vụ 5 sao', 'Múa mì miễn phí', 'Hoàn 38k+'],
      description: 'Trải nghiệm lẩu nổi tiếng thế giới với nước lẩu nấm dưỡng sinh hoặc cà chua đậm đà kèm thịt bò Mỹ lát mỏng, hải sản và dịch vụ chuẩn 5 sao.',
      features: ['Tùy chọn 2 - 4 ngăn nước lẩu', 'Được phục vụ quầy tráng miệng, kem, nước ngọt không giới hạn', 'Hoàn tiền thẳng vào ví Luvio sau khi thanh toán'],
      inStock: true,
      location: 'Hà Nội, TP.HCM, Nha Trang',
      channel: 'instore',
      channelBadge: 'Dùng bữa tại bàn',
      channelIcon: 'dinner_dining',
      options: [
        { name: 'Vị nước lẩu', values: ['Lẩu Cà Chua + Lẩu Nấm', 'Lẩu Thái Chua Cay + Lẩu Nấm', 'Lẩu Tứ Xuyên Cay Nồng'] },
      ],
    },
    {
      id: 'prd_food_4',
      name: 'Pizza 4 Cheese Mật Ong Nướng Củi Thượng Hạng Pizza 4P\'s',
      slug: 'pizza-4-cheese-mat-ong-pizza-4ps',
      category: 'food',
      subCategory: 'hotpot',
      brandName: 'Pizza 4P\'s',
      brandSlug: 'pizza-4ps',
      brandLogoText: '4P',
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
      originalPrice: 280000,
      salePrice: 245000,
      cashbackRate: 12,
      cashbackAmount: 29400,
      effectivePrice: 215600,
      rating: 4.9,
      reviewCount: 1650,
      soldCount: '3.6k',
      tags: ['Phô mai tươi tự làm', 'Nướng lò củi', 'Top Michelin'],
      description: 'Món ăn biểu tượng của 4P\'s với 4 loại phô mai thủ công tự sản xuất tại Đơn Dương Đà Lạt, rưới mật ong hoa nhãn nguyên chất béo ngậy ngọt dịu.',
      features: ['Phô mai Camembert, Mozzarella, Gorgonzola, Raclette tự làm', 'Đế bánh bột mì ủ chậm 48h nướng củi giòn xốp', 'Thực phẩm hữu cơ trang trại sạch'],
      inStock: true,
      location: 'TP.HCM, Hà Nội, Đà Nẵng, Hải Phòng',
      channel: 'instore',
      channelBadge: 'Dùng bữa tại nhà hàng',
      channelIcon: 'restaurant',
    },
    {
      id: 'prd_food_5',
      name: 'Combo Gà Rán Giòn Cay 4 Miếng + Khoai Tây Lắc + 2 Ly Pepsi KFC',
      slug: 'combo-ga-ran-gion-cay-kfc',
      category: 'food',
      subCategory: 'fastfood',
      brandName: 'KFC Vietnam',
      brandSlug: 'kfc',
      brandLogoText: 'KFC',
      image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80',
      originalPrice: 179000,
      salePrice: 139000,
      cashbackRate: 14,
      cashbackAmount: 19460,
      effectivePrice: 119540,
      rating: 4.7,
      reviewCount: 4210,
      soldCount: '15.2k',
      tags: ['Siêu tiệc gà rán', 'Giao 30 phút', 'Hoàn đến 14%'],
      description: '4 miếng gà rán giòn rụm cay nồng công thức 11 loại thảo mộc đại tá Sanders, kèm khoai tây chiên vàng và nước ngọt giải khát.',
      features: ['Thịt gà tươi nuôi kiểm dịch an toàn', 'Vỏ ngoài giòn rụm bên trong mọng nước', 'Giao nhanh nóng hổi'],
      inStock: true,
      location: 'Toàn quốc',
      channel: 'delivery',
      channelBadge: 'Giao hàng tận nơi',
      channelIcon: 'two_wheeler',
      options: [
        { name: 'Vị gà', values: ['Gà Giòn Cay', 'Gà Truyền Thống Không Cay', 'Nửa Cay Nửa Không'] },
      ],
    },
    {
      id: 'prd_food_6',
      name: 'Cơm Tấm Sườn Bì Chả Đặc Biệt Sài Gòn Nướng Than Hoa',
      slug: 'com-tam-suon-bi-cha-sai-gon',
      category: 'food',
      subCategory: 'delivery',
      brandName: 'ShopeeFood Quán Ăn Ngon',
      brandSlug: 'shopeefood',
      brandLogoText: 'SF',
      image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80',
      originalPrice: 65000,
      salePrice: 48000,
      cashbackRate: 18,
      cashbackAmount: 8640,
      effectivePrice: 39360,
      rating: 4.85,
      reviewCount: 5200,
      soldCount: '21.5k',
      tags: ['Chuẩn vị Sài Gòn', 'Freeship đơn 0đ', 'Hoàn 18%'],
      description: 'Cơm tấm dẻo thơm hạt gạo gãy, miếng sườn cốt lết dày ướp mật ong nướng than hoa thơm lừng, chả trứng hấp béo bùi và bì giòn sần sật.',
      features: ['Sườn ướp đậm vị nướng vừa tới', 'Kèm nước mắm kẹo ớt tỏi và canh chua giải ngấy', 'Áp dụng mã hoàn tiền ShopeeFood liên kết Luvio'],
      inStock: true,
      location: 'Hồ Chí Minh',
      channel: 'delivery',
      channelBadge: 'Đặt qua ShopeeFood',
      channelIcon: 'delivery_dining',
    },
    {
      id: 'prd_food_7',
      name: 'Trà Sữa Trân Châu Hoàng Kim (Size L) Thơm Ngon Đậm Vị KOI Thé',
      slug: 'tra-sua-tran-chau-hoang-kim-koi-the',
      category: 'food',
      subCategory: 'cafe_tea',
      brandName: 'KOI Thé',
      brandSlug: 'the-coffee-house',
      brandLogoText: 'KOI',
      image: 'https://images.unsplash.com/photo-1558857563-b37cfb8f2d57?auto=format&fit=crop&w=600&q=80',
      originalPrice: 68000,
      salePrice: 55000,
      cashbackRate: 15,
      cashbackAmount: 8250,
      effectivePrice: 46750,
      rating: 4.88,
      reviewCount: 3120,
      soldCount: '11.8k',
      tags: ['Trân châu hoàng kim', 'Chuẩn vị Đài Loan', 'Hoàn 15%'],
      description: 'Lớp sữa béo mịn kết hợp trà đen thơm lừng và trân châu hoàng kim dai giòn óng ánh nấu theo chuẩn thời gian bí truyền KOI Thé.',
      features: ['Trân châu hoàng kim tươi mới mỗi 2 giờ', 'Tự chọn độ ngọt đá linh hoạt', 'Quét mã tích lũy hoàn tiền ngay tại quầy'],
      inStock: true,
      location: 'Hồ Chí Minh, Bình Dương, Hà Nội',
      channel: 'instore',
      channelBadge: 'Quét QR tại quầy',
      channelIcon: 'qr_code_scanner',
    },
    {
      id: 'prd_food_8',
      name: 'Set Nướng Dẻ Sườn Bò Black Angus Sốt Galbi Hàn Quốc Gogi House',
      slug: 'set-nuong-de-suon-bo-angus-gogi-house',
      category: 'food',
      subCategory: 'hotpot',
      brandName: 'Gogi House (Golden Gate)',
      brandSlug: 'golden-gate',
      brandLogoText: 'GG',
      image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80',
      originalPrice: 389000,
      salePrice: 329000,
      cashbackRate: 10,
      cashbackAmount: 32900,
      effectivePrice: 296100,
      rating: 4.8,
      reviewCount: 1420,
      soldCount: '3.1k',
      tags: ['Thịt bò Mỹ mềm thơm', 'Ăn kèm panchan vô tận', 'Hoàn 32.900₫'],
      description: 'Dẻ sườn bò Black Angus vân mỡ đều đẹp tẩm ướp sốt Galbi truyền thống nướng xèo xèo trên bếp than hồng, cuộn xà lách kim chi chuẩn vị.',
      features: ['Thịt bò nhập khẩu đạt chuẩn USDA Choice', 'Hơn 10 món panchan ăn kèm đổi mới liên tục', 'E-Voucher hoàn tiền trực tiếp ví Luvio'],
      inStock: true,
      location: 'Toàn quốc',
      channel: 'instore',
      channelBadge: 'E-Voucher nhà hàng',
      channelIcon: 'receipt_long',
    },
  ],

  // 2. SÀN TMĐT & MUA SẮM ONLINE
  ecom: [
    {
      id: 'prd_ecom_1',
      name: 'Nồi Chiên Không Dầu Điện Tử Dung Tích 6.5L Lock&Lock EJF357BLK',
      slug: 'noi-chien-khong-dau-locknlock-6-5l',
      category: 'ecom',
      subCategory: 'lazada',
      brandName: 'Lock&Lock Official Store',
      brandSlug: 'lazada',
      brandLogoText: 'LK',
      image: 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=600&q=80',
      originalPrice: 2850000,
      salePrice: 1590000,
      cashbackRate: 12,
      cashbackAmount: 190800,
      effectivePrice: 1399200,
      rating: 4.9,
      reviewCount: 4200,
      soldCount: '7.8k',
      tags: ['Chính hãng 100%', 'Bảo hành 2 năm', 'Hoàn 190k'],
      description: 'Công nghệ đốt nóng chân không đối lưu Rapid Air giảm 85% lượng dầu mỡ thừa, bảng điều khiển cảm ứng LED 8 chế độ nấu tự động.',
      features: ['Lòng nồi phủ chống dính Ceramic cao cấp', 'Tự động ngắt khi kéo lòng nồi ra', 'Bảo hành điện tử 24 tháng chính hãng'],
      inStock: true,
      location: 'Kho Hà Nội & TP.HCM',
      channel: 'ecom',
      channelBadge: 'Mua qua Lazada',
      channelIcon: 'shopping_bag',
    },
    {
      id: 'prd_ecom_2',
      name: 'Bộ Nồi Inox 3 Đáy Nắp Thủy Tinh Cao Cấp Sunhouse Mama SHG503',
      slug: 'bo-noi-inox-3-day-sunhouse-mama',
      category: 'ecom',
      subCategory: 'shopee',
      brandName: 'Sunhouse Mall',
      brandSlug: 'shopee',
      brandLogoText: 'SH',
      image: 'https://images.unsplash.com/photo-1584990347449-a686617ba871?auto=format&fit=crop&w=600&q=80',
      originalPrice: 1100000,
      salePrice: 749000,
      cashbackRate: 15,
      cashbackAmount: 112350,
      effectivePrice: 636650,
      rating: 4.86,
      reviewCount: 2310,
      soldCount: '5.4k',
      tags: ['Inox 304 sáng bóng', 'Dùng mọi loại bếp', 'Hoàn 112k'],
      description: 'Bộ 3 nồi kích thước 16cm, 20cm, 24cm inox cao cấp chống ăn mòn, cấu tạo 3 đáy truyền nhiệt nhanh tỏa nhiệt đều bắt từ cực nhạy.',
      features: ['Đáy từ 3 lớp bắt nhiệt cực nhanh tiết kiệm điện', 'Quai inox tán đinh chắc chắn cách nhiệt tốt', 'Dùng được trên bếp từ, bếp ga, hồng ngoại'],
      inStock: true,
      location: 'Toàn quốc',
      channel: 'ecom',
      channelBadge: 'Mua qua Shopee Mall',
      channelIcon: 'store',
    },
    {
      id: 'prd_ecom_3',
      name: 'Đèn Bàn Học Chống Cận Thị Thông Minh LED Xiaomi Mijia Desk Lamp 1S',
      slug: 'den-ban-hoc-led-xiaomi-mijia-1s',
      category: 'ecom',
      subCategory: 'tiki',
      brandName: 'Xiaomi Official',
      brandSlug: 'tiki',
      brandLogoText: 'MI',
      image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80',
      originalPrice: 850000,
      salePrice: 649000,
      cashbackRate: 10,
      cashbackAmount: 64900,
      effectivePrice: 584100,
      rating: 4.92,
      reviewCount: 1890,
      soldCount: '6.3k',
      tags: ['Chống ánh sáng xanh', 'Chỉ số hoàn màu Ra90', 'Hoàn 64k'],
      description: 'Đèn bàn học thế hệ mới bảo vệ mắt tối đa, quang thông 520lm, điều khiển nhiệt độ màu từ 2600K - 5000K qua núm vặn hoặc ứng dụng Mi Home.',
      features: ['Đạt chuẩn chiếu sáng cấp độ A quốc tế', 'Không nhấp nháy ở mọi độ sáng', 'Kết nối thông minh Apple HomeKit & Mi Home'],
      inStock: true,
      location: 'Kho TikiNOW giao 2h',
      channel: 'ecom',
      channelBadge: 'TikiNOW Giao 2h',
      channelIcon: 'bolt',
    },
    {
      id: 'prd_ecom_4',
      name: 'Máy Xay Sinh Tố Cầm Tay Mini Tiện Lợi Tefal Mix & Drink 300W',
      slug: 'may-xay-sinh-to-tefal-mini-300w',
      category: 'ecom',
      subCategory: 'tiktok',
      brandName: 'Tefal Mall',
      brandSlug: 'tiktok-shop',
      brandLogoText: 'TF',
      image: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=600&q=80',
      originalPrice: 890000,
      salePrice: 529000,
      cashbackRate: 18,
      cashbackAmount: 95220,
      effectivePrice: 433780,
      rating: 4.88,
      reviewCount: 3410,
      soldCount: '10.2k',
      tags: ['Deal TikTok Live', 'Bình xay di động 600ml', 'Hoàn 18%'],
      description: 'Xay nhanh trái cây tươi chỉ trong 30 giây với lưỡi dao thép 4 cánh Powelix, bình xay có nắp đậy mang đi tập gym hay đi làm cực tiện.',
      features: ['Lưỡi dao tháo rời vệ sinh dễ dàng', 'Bình chứa nhựa Tritan không chứa BPA', 'Công suất 300W xay đá nhỏ mịn màng'],
      inStock: true,
      location: 'Toàn quốc',
      channel: 'ecom',
      channelBadge: 'TikTok Shop Mall',
      channelIcon: 'live_tv',
    },
  ],

  // 3. ĐIỆN THOẠI & THIẾT BỊ CÔNG NGHỆ
  tech: [
    {
      id: 'prd_tech_1',
      name: 'Apple iPhone 16 Pro Max 256GB Titan Sa Mạc (Chính Hãng VN/A)',
      slug: 'apple-iphone-16-pro-max-256gb-vna',
      category: 'tech',
      subCategory: 'apple',
      brandName: 'Apple Store VN / CellphoneS',
      brandSlug: 'apple-store-vn',
      brandLogoText: 'AP',
      image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=600&q=80',
      originalPrice: 34990000,
      salePrice: 32490000,
      cashbackRate: 4.5,
      cashbackAmount: 1462050,
      effectivePrice: 31027950,
      rating: 4.98,
      reviewCount: 5120,
      soldCount: '4.8k',
      tags: ['Siêu phẩm 2024', 'Camera Control mới', 'Hoàn tiền 1.46M₫'],
      description: 'Trang bị chip A18 Pro tiến trình 3nm, khung viền Titan Cấp 5 bền bỉ, màn hình Super Retina XDR 6.9 inch và camera tele 5x thu phóng quang học.',
      features: ['Apple Intelligence hỗ trợ tiếng Việt', 'Thời lượng pin xem video lên đến 33 giờ', 'Bảo hành 1 đổi 1 trong 30 ngày tại CellphoneS'],
      inStock: true,
      location: 'Toàn quốc',
      channel: 'instore',
      channelBadge: 'Nhận tại 120 cửa hàng',
      channelIcon: 'store',
      options: [
        { name: 'Màu sắc', values: ['Titan Sa Mạc', 'Titan Tự Nhiên', 'Titan Trắng', 'Titan Đen'] },
        { name: 'Dung lượng', values: ['256GB', '512GB (+6.000.000₫)', '1TB (+12.000.000₫)'] },
      ],
    },
    {
      id: 'prd_tech_2',
      name: 'Tai Nghe Không Dây Apple AirPods Pro 2 MagSafe (Cổng USB-C)',
      slug: 'apple-airpods-pro-2-usb-c',
      category: 'tech',
      subCategory: 'apple',
      brandName: 'Apple Store VN',
      brandSlug: 'apple-store-vn',
      brandLogoText: 'AP',
      image: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=600&q=80',
      originalPrice: 6190000,
      salePrice: 5290000,
      cashbackRate: 6.0,
      cashbackAmount: 317400,
      effectivePrice: 4972600,
      rating: 4.94,
      reviewCount: 2980,
      soldCount: '6.7k',
      tags: ['Chống ồn chủ động gấp 2x', 'Âm thanh vòm cá nhân hóa', 'Hoàn 317k'],
      description: 'Chip H2 mạnh mẽ mang lại khả năng khử tiếng ồn vượt bậc, chế độ Xuyên Âm thích ứng và tính năng theo dõi sức khỏe thính giác.',
      features: ['Hộp sạc MagSafe có loa tìm kiếm Precision Finding', 'Kháng nước & bụi chuẩn IP54', 'Thời lượng pin 30 giờ kèm hộp sạc'],
      inStock: true,
      location: 'Toàn quốc',
      channel: 'ecom',
      channelBadge: 'Chính hãng Apple',
      channelIcon: 'verified',
    },
    {
      id: 'prd_tech_3',
      name: 'Samsung Galaxy S24 Ultra 512GB AI Titanium Gray Chính Hãng',
      slug: 'samsung-galaxy-s24-ultra-512gb',
      category: 'tech',
      subCategory: 'samsung',
      brandName: 'Samsung Official',
      brandSlug: 'samsung-official',
      brandLogoText: 'SS',
      image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=600&q=80',
      originalPrice: 37490000,
      salePrice: 28990000,
      cashbackRate: 5.0,
      cashbackAmount: 1449500,
      effectivePrice: 27540500,
      rating: 4.91,
      reviewCount: 3100,
      soldCount: '3.9k',
      tags: ['Galaxy AI tiếng Việt', 'Bút S-Pen tích hợp', 'Hoàn tiền 1.45M₫'],
      description: 'Mở ra kỷ nguyên AI di động với khoanh vùng tìm kiếm Circle to Search, dịch cuộc gọi trực tiếp, camera 200MP và màn hình chống lóa đỉnh cao.',
      features: ['Snapdragon 8 Gen 3 for Galaxy', 'Kính cường lực Corning Gorilla Armor chống phản chiếu', 'Hỗ trợ cập nhật hệ điều hành 7 năm'],
      inStock: true,
      location: 'Toàn quốc',
      channel: 'instore',
      channelBadge: 'Samsung Experience Store',
      channelIcon: 'smartphone',
    },
    {
      id: 'prd_tech_4',
      name: 'Chuột Không Dây Công Thái Học Cao Cấp Logitech MX Master 3S',
      slug: 'chuot-logitech-mx-master-3s',
      category: 'tech',
      subCategory: 'accessories',
      brandName: 'CellphoneS',
      brandSlug: 'cellphones',
      brandLogoText: 'CPS',
      image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=600&q=80',
      originalPrice: 2690000,
      salePrice: 2190000,
      cashbackRate: 8.0,
      cashbackAmount: 175200,
      effectivePrice: 2014800,
      rating: 4.95,
      reviewCount: 2200,
      soldCount: '5.1k',
      tags: ['Click êm giảm 90% ồn', 'Cuộn siêu tốc MagSpeed', 'Hoàn 175k'],
      description: 'Chuột làm việc số 1 cho lập trình viên và nhà sáng tạo, cảm biến Darkfield 8.000 DPI di chuột mượt mà trên mọi bề mặt kể cả mặt kính.',
      features: ['Bánh xe cuộn điện từ MagSpeed 1.000 dòng/giây', 'Kết nối 3 thiết bị cùng lúc (Mac/Windows)', 'Pin sạc 70 ngày qua USB-C'],
      inStock: true,
      location: 'Hà Nội & TP.HCM',
      channel: 'instore',
      channelBadge: 'Trải nghiệm tại shop',
      channelIcon: 'mouse',
      options: [
        { name: 'Màu sắc', values: ['Xám Graphite', 'Trắng Pale Gray'] },
      ],
    },
    {
      id: 'prd_tech_5',
      name: 'Loa Bluetooth Di Động Chống Nước Marshall Emberton II 20W',
      slug: 'loa-bluetooth-marshall-emberton-ii',
      category: 'tech',
      subCategory: 'audio',
      brandName: 'FPT Shop',
      brandSlug: 'fpt-shop',
      brandLogoText: 'FPT',
      image: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=600&q=80',
      originalPrice: 4290000,
      salePrice: 3490000,
      cashbackRate: 7.5,
      cashbackAmount: 261750,
      effectivePrice: 3228250,
      rating: 4.88,
      reviewCount: 1450,
      soldCount: '2.8k',
      tags: ['Âm thanh đa hướng 360°', 'Pin 30 giờ chơi liên tục', 'Hoàn 261k'],
      description: 'Chất âm Marshall mộc mạc đặc trưng, công nghệ True Stereophonic tạo không gian âm thanh stereo 360 độ sống động và chuẩn chống nước IP67.',
      features: ['Thời lượng pin vượt trội 30+ giờ', 'Chống nước và kháng bụi IP67', 'Chế độ Stack Mode ghép nhiều loa cùng lúc'],
      inStock: true,
      location: 'Toàn quốc',
      channel: 'instore',
      channelBadge: 'FPT Shop 100% Chính Hãng',
      channelIcon: 'speaker',
      options: [
        { name: 'Phiên bản màu', values: ['Black & Brass (Đen vàng)', 'Cream (Trắng kem)'] },
      ],
    },
  ],

  // 4. THỜI TRANG & PHỤ KIỆN
  fashion: [
    {
      id: 'prd_fas_1',
      name: 'Áo Polo Nam Café Siêu Nhẹ Kháng Khuẩn Khử Mùi Coolmate',
      slug: 'ao-polo-cafe-coolmate',
      category: 'fashion',
      subCategory: 'coolmate',
      brandName: 'Coolmate Official',
      brandSlug: 'coolmate',
      brandLogoText: 'CM',
      image: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=600&q=80',
      originalPrice: 349000,
      salePrice: 249000,
      cashbackRate: 20,
      cashbackAmount: 49800,
      effectivePrice: 199200,
      rating: 4.93,
      reviewCount: 8900,
      soldCount: '34.2k',
      tags: ['Chất liệu bã cà phê', 'Chống tia UV 50+', 'Hoàn 20%'],
      description: 'Dệt từ sợi bã cà phê tái chế thân thiện môi trường, thấm hút mồ hôi siêu tốc và kiểm soát mùi cơ thể hiệu quả suốt ngày dài năng động.',
      features: ['Khử mùi tự nhiên từ hạt cà phê', 'Chống tia cực tím UPF 50+', 'Chính sách đổi trả 60 ngày miễn phí của Coolmate'],
      inStock: true,
      location: 'Giao toàn quốc',
      channel: 'ecom',
      channelBadge: 'Đặt online Coolmate',
      channelIcon: 'checkroom',
      options: [
        { name: 'Kích cỡ', values: ['Size S', 'Size M', 'Size L', 'Size XL', 'Size 2XL'] },
        { name: 'Màu sắc', values: ['Đen Onyx', 'Xanh Navy', 'Trắng Sữa', 'Xám Tiêu'] },
      ],
    },
    {
      id: 'prd_fas_2',
      name: 'Đầm Hoa Nhí Cổ Vuông Dáng Xòe Vintage Nữ Tính Routine',
      slug: 'dam-hoa-nhi-vintage-routine',
      category: 'fashion',
      subCategory: 'routine',
      brandName: 'Routine Vietnam',
      brandSlug: 'routine',
      brandLogoText: 'RT',
      image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=600&q=80',
      originalPrice: 650000,
      salePrice: 489000,
      cashbackRate: 15,
      cashbackAmount: 73350,
      effectivePrice: 415650,
      rating: 4.87,
      reviewCount: 1650,
      soldCount: '4.8k',
      tags: ['Tôn dáng thanh lịch', 'Vải voan Hàn Quốc', 'Hoàn 73k'],
      description: 'Thiết kế cổ vuông tôn bờ vai thon gọn, họa tiết hoa nhí nền nã trên chất liệu voan mềm mại có lớp lót lụa cao cấp thoáng khí.',
      features: ['Dáng váy chữ A che khuyết điểm vòng 2', 'Khóa kéo ẩn sau lưng mượt mà', 'Thích hợp đi làm, dạo phố và cà phê cuối tuần'],
      inStock: true,
      location: 'Toàn quốc (40 showroom)',
      channel: 'instore',
      channelBadge: 'Thử đồ tại cửa hàng',
      channelIcon: 'styler',
      options: [
        { name: 'Size', values: ['Size S (42-48kg)', 'Size M (49-54kg)', 'Size L (55-60kg)'] },
        { name: 'Màu', values: ['Hoa Vàng Nắng', 'Hoa Xanh Pastel', 'Hoa Đỏ Rượu'] },
      ],
    },
    {
      id: 'prd_fas_3',
      name: 'Giày Sneaker Thể Thao Nam Nữ Biti\'s Hunter Street x Vietmax',
      slug: 'giay-sneaker-bitis-hunter-street',
      category: 'fashion',
      subCategory: 'shoes',
      brandName: 'Biti\'s Official',
      brandSlug: 'juno',
      brandLogoText: 'BT',
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
      originalPrice: 999000,
      salePrice: 799000,
      cashbackRate: 16,
      cashbackAmount: 127840,
      effectivePrice: 671160,
      rating: 4.9,
      reviewCount: 3800,
      soldCount: '15.9k',
      tags: ['Đế LiteTraction siêu bám', 'Streetwear cá tính', 'Hoàn 127k'],
      description: 'Dòng Hunter đường phố trứ danh với đế cao su đúc nguyên khối chống trơn trượt, thân giày dệt canvas kháng nước nhẹ và đệm lót êm ái.',
      features: ['Đế giày cao su ma sát cao bền bỉ', 'Lót giày kháng khuẩn công nghệ 6 điểm massage', 'Trọng lượng nhẹ di chuyển cả ngày không mỏi'],
      inStock: true,
      location: 'Hồ Chí Minh & Hà Nội',
      channel: 'instore',
      channelBadge: 'Biti\'s Station QR',
      channelIcon: 'hiking',
      options: [
        { name: 'Cỡ giày', values: ['38', '39', '40', '41', '42', '43'] },
        { name: 'Màu', values: ['Đỏ Đen Street', 'Trắng Tinh Khôi', 'All Black Cực Ngầu'] },
      ],
    },
    {
      id: 'prd_fas_4',
      name: 'Áo Khoác Gió Gấp Gọn Chống Nước & Tia UV Uniqlo Pocketable Parka',
      slug: 'ao-khoac-gio-uniqlo-pocketable',
      category: 'fashion',
      subCategory: 'uniqlo',
      brandName: 'Uniqlo VN',
      brandSlug: 'uniqlo-vn',
      brandLogoText: 'UQ',
      image: 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=600&q=80',
      originalPrice: 999000,
      salePrice: 789000,
      cashbackRate: 12,
      cashbackAmount: 94680,
      effectivePrice: 694320,
      rating: 4.92,
      reviewCount: 4100,
      soldCount: '18.3k',
      tags: ['Gấp gọn bỏ túi', 'Chống mưa phùn', 'Hoàn 94k'],
      description: 'Chiếc áo khoác tiện lợi bất ly thân trong mọi chuyến đi, khả năng trượt nước bền bỉ, cản gió tốt và gấp nhỏ gọn gàng chỉ bằng nắm tay.',
      features: ['Lớp phủ trượt nước bền vững không lo mưa bất chợt', 'Chống tia UV UPF40 bảo vệ làn da', 'Có túi đựng nhỏ đi kèm'],
      inStock: true,
      location: 'Hà Nội & TP.HCM',
      channel: 'instore',
      channelBadge: 'Quét QR thanh toán',
      channelIcon: 'qr_code',
      options: [
        { name: 'Size', values: ['S', 'M', 'L', 'XL'] },
        { name: 'Màu', values: ['Xanh Olive', 'Xanh Biển Nhạt', 'Đen Tuyển', 'Cam Đất'] },
      ],
    },
  ],

  // 5. MỸ PHẨM & LÀM ĐẸP
  beauty: [
    {
      id: 'prd_bt_1',
      name: 'Sữa Chống Nắng Dưỡng Da Kiềm Dầu Anessa Perfect UV Sunscreen Milk 60ml',
      slug: 'kem-chong-nang-anessa-milk-60ml',
      category: 'beauty',
      subCategory: 'skincare',
      brandName: 'Hasaki Beauty & Clinic',
      brandSlug: 'hasaki',
      brandLogoText: 'HSK',
      image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
      originalPrice: 715000,
      salePrice: 489000,
      cashbackRate: 18,
      cashbackAmount: 88020,
      effectivePrice: 400980,
      rating: 4.96,
      reviewCount: 9200,
      soldCount: '45.1k',
      tags: ['Top 1 Nhật Bản 21 năm', 'Công nghệ Auto Booster', 'Hoàn 88k'],
      description: 'Khả năng chống trôi khi tiếp xúc nước, mồ hôi và ma sát vượt trội với chỉ số SPF50+ PA++++, kết cấu sữa mỏng nhẹ thẩm thấu tức thì không để vệt trắng.',
      features: ['50% thành phần dưỡng da chiết xuất trà xanh Uji và rễ hoa hồng', 'Chống bụi mịn PM2.5 bảo vệ toàn diện', 'Dễ dàng làm sạch bằng sữa rửa mặt thông thường'],
      inStock: true,
      location: 'Toàn quốc (150 cửa hàng Hasaki)',
      channel: 'instore',
      channelBadge: 'Hasaki In-store & Online',
      channelIcon: 'spa',
    },
    {
      id: 'prd_bt_2',
      name: 'Nước Tẩy Trang Làm Sạch Dịu Nhẹ Bioderma Sensibio H2O Nắp Hồng 500ml',
      slug: 'nuoc-tay-trang-bioderma-hong-500ml',
      category: 'beauty',
      subCategory: 'skincare',
      brandName: 'Watsons VN',
      brandSlug: 'watsons-vn',
      brandLogoText: 'WT',
      image: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=600&q=80',
      originalPrice: 520000,
      salePrice: 389000,
      cashbackRate: 15,
      cashbackAmount: 58350,
      effectivePrice: 330650,
      rating: 4.94,
      reviewCount: 7800,
      soldCount: '38.4k',
      tags: ['Dành cho da nhạy cảm', 'Công nghệ Micellar Water', 'Hoàn 58k'],
      description: 'Làm sạch 99% lớp trang điểm và hạt bụi mịn mà không làm mất cân bằng màng ẩm tự nhiên của da, độ pH 5.5 an toàn lành tính tuyệt đối.',
      features: ['Không cồn, không hương liệu, không paraben', 'Làm dịu da mẩn đỏ và kích ứng tức thì', 'Dùng được cho cả vùng mắt và môi'],
      inStock: true,
      location: 'Toàn quốc',
      channel: 'ecom',
      channelBadge: 'Watsons Chính Hãng',
      channelIcon: 'verified',
    },
    {
      id: 'prd_bt_3',
      name: 'Tinh Chất Serum Phục Hồi Chống Lão Hóa Estee Lauder ANR Multi-Recovery 50ml',
      slug: 'serum-estee-lauder-anr-50ml',
      category: 'beauty',
      subCategory: 'skincare',
      brandName: 'Hasaki Clinic & Spa',
      brandSlug: 'hasaki',
      brandLogoText: 'EL',
      image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
      originalPrice: 3700000,
      salePrice: 2450000,
      cashbackRate: 14,
      cashbackAmount: 343000,
      effectivePrice: 2107000,
      rating: 4.97,
      reviewCount: 3100,
      soldCount: '8.2k',
      tags: ['Nữ hoàng serum', 'Công nghệ Chronolux', 'Hoàn 343.000₫'],
      description: 'Serum phục hồi ban đêm huyền thoại giúp da săn chắc, đàn hồi và rạng rỡ trông thấy chỉ sau 3 tuần sử dụng với công nghệ tín hiệu phục hồi độc quyền.',
      features: ['Cấp ẩm sâu suốt 72 giờ với Hyaluronic Acid', 'Chống oxy hóa toàn diện suốt 8 giờ ban ngày', 'Giảm rõ rệt các nếp nhăn và cải thiện lỗ chân lông'],
      inStock: true,
      location: 'Hà Nội & TP.HCM',
      channel: 'instore',
      channelBadge: 'Cam kết chính hãng 100%',
      channelIcon: 'workspace_premium',
    },
    {
      id: 'prd_bt_4',
      name: 'Mặt Nạ Đất Sét Thu Nhỏ Lỗ Chân Lông Innisfree Super Volcanic Pore Clay 100ml',
      slug: 'mat-na-dat-set-innisfree-tro-nui-lua',
      category: 'beauty',
      subCategory: 'innisfree',
      brandName: 'Innisfree VN Official',
      brandSlug: 'innisfree-vn',
      brandLogoText: 'IF',
      image: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=600&q=80',
      originalPrice: 390000,
      salePrice: 279000,
      cashbackRate: 16,
      cashbackAmount: 44640,
      effectivePrice: 234360,
      rating: 4.88,
      reviewCount: 5400,
      soldCount: '22.1k',
      tags: ['Tro núi lửa Jeju', 'Hút sạch bã nhờn', 'Hoàn 44k'],
      description: 'Chứa cụm tro núi lửa đảo Jeju kết hợp bột vỏ quả óc chó và AHA nhẹ nhàng lấy đi tế bào chết, làm sạch sâu lỗ chân lông và làm mát da tức thì.',
      features: ['Hấp thụ bã nhờn gấp 2 lần bình thường', 'Làm mát dịu nhiệt độ bề mặt da 3 độ C', 'Cải thiện mụn đầu đen sau 2 tuần'],
      inStock: true,
      location: 'Toàn quốc',
      channel: 'instore',
      channelBadge: 'Innisfree Store QR',
      channelIcon: 'eco',
    },
  ],

  // 6. DU LỊCH & VÉ MÁY BAY
  travel: [
    {
      id: 'prd_trv_1',
      name: 'Combo Vé Máy Bay Khứ Hồi + 3N2Đ Khách Sạn Vinpearl Resort Nha Trang 5*',
      slug: 'combo-vinpearl-nha-trang-3n2d',
      category: 'travel',
      subCategory: 'tour',
      brandName: 'Traveloka Vietnam',
      brandSlug: 'traveloka',
      brandLogoText: 'TVL',
      image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80',
      originalPrice: 6500000,
      salePrice: 4890000,
      cashbackRate: 8.0,
      cashbackAmount: 391200,
      effectivePrice: 4498800,
      rating: 4.95,
      reviewCount: 1240,
      soldCount: '2.5k',
      tags: ['Đã gồm vé máy bay', 'Buffet sáng 5 sao', 'Hoàn tiền 391k'],
      description: 'Kỳ nghỉ thiên đường tại đảo Hòn Tre Nha Trang, phòng Deluxe hướng biển thơ mộng, kèm vé cáp treo vượt biển và buffet sáng quốc tế chuẩn 5 sao.',
      features: ['Miễn phí vé vui chơi VinWonders 1 ngày không giới hạn', 'Tàu cao tốc đưa đón ra đảo 24/7 hoàn toàn miễn phí', 'Hỗ trợ đổi ngày bay linh hoạt theo quy định'],
      inStock: true,
      location: 'Nha Trang, Khánh Hòa',
      channel: 'ecom',
      channelBadge: 'Đặt trực tuyến Traveloka',
      channelIcon: 'flight_takeoff',
    },
    {
      id: 'prd_trv_2',
      name: 'Vé Cáp Treo Sun World Ba Na Hills Đà Nẵng + Buffet Trưa 4 Mùa 80 Món',
      slug: 've-ba-na-hills-da-nang-buffet',
      category: 'travel',
      subCategory: 'klook',
      brandName: 'Klook Vietnam',
      brandSlug: 'klook-vn',
      brandLogoText: 'KL',
      image: 'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=600&q=80',
      originalPrice: 1250000,
      salePrice: 990000,
      cashbackRate: 10,
      cashbackAmount: 99000,
      effectivePrice: 891000,
      rating: 4.92,
      reviewCount: 4800,
      soldCount: '19.4k',
      tags: ['Check-in Cầu Vàng', 'Xác nhận tức thì qua QR', 'Hoàn 99.000₫'],
      description: 'Chinh phục Cầu Vàng huyền thoại giữa mây ngàn, vi vu Làng Pháp cổ kính và thỏa sức trải nghiệm hơn 105 trò chơi tại Fantasy Park cùng đại tiệc buffet trưa.',
      features: ['Vé điện tử quét mã QR trực tiếp qua cổng không cần xếp hàng đổi vé', 'Buffet quốc tế hơn 80 món Á - Âu phong phú', 'Áp dụng cho mọi ngày trong tuần'],
      inStock: true,
      location: 'Đà Nẵng',
      channel: 'voucher',
      channelBadge: 'E-Voucher Klook tức thì',
      channelIcon: 'qr_code_2',
    },
    {
      id: 'prd_trv_3',
      name: 'Voucher Nghỉ Dưỡng 2N1Đ InterContinental Grand Ho Tram Vũng Tàu',
      slug: 'voucher-intercontinental-grand-ho-tram',
      category: 'travel',
      subCategory: 'hotel',
      brandName: 'Agoda Official',
      brandSlug: 'agoda',
      brandLogoText: 'AGD',
      image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=600&q=80',
      originalPrice: 3800000,
      salePrice: 2750000,
      cashbackRate: 9.0,
      cashbackAmount: 247500,
      effectivePrice: 2502500,
      rating: 4.91,
      reviewCount: 950,
      soldCount: '1.9k',
      tags: ['Resort biển đẳng cấp', 'Hồ bơi vô cực nhìn biển', 'Hoàn 247k'],
      description: 'Khu nghỉ dưỡng phức hợp 5 sao quốc tế cách TP.HCM chỉ 2 giờ lái xe, sở hữu bãi biển riêng hoang sơ, sân golf The Bluffs và hệ thống ẩm thực cao cấp.',
      features: ['Đã gồm bữa sáng tự chọn cho 2 người lớn & 1 trẻ em dưới 6 tuổi', 'Xe buýt đưa đón miễn phí từ trung tâm Sài Gòn', 'Ưu đãi 20% các dịch vụ Spa & Golf'],
      inStock: true,
      location: 'Hồ Tràm, Bà Rịa - Vũng Tàu',
      channel: 'ecom',
      channelBadge: 'Xác nhận phòng trên Agoda',
      channelIcon: 'hotel',
    },
  ],

  // 7. SIÊU THỊ & TIÊU DÙNG GIA ĐÌNH
  supermarket: [
    {
      id: 'prd_spm_1',
      name: 'Gạo ST25 Ông Cua Chính Hãng Bao 5kg Chuẩn Xuất Khẩu Thơm Dẻo',
      slug: 'gao-st25-ong-cua-5kg-chinh-hang',
      category: 'supermarket',
      subCategory: 'staple',
      brandName: 'WinMart Supermarket',
      brandSlug: 'winmart',
      brandLogoText: 'WM',
      image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
      originalPrice: 235000,
      salePrice: 195000,
      cashbackRate: 12,
      cashbackAmount: 23400,
      effectivePrice: 171600,
      rating: 4.95,
      reviewCount: 5600,
      soldCount: '28.5k',
      tags: ['Gạo ngon nhất thế giới', 'Tem chống hàng giả', 'Hoàn 23.4k'],
      description: 'Gạo đặc sản Sóc Trăng hạt dài đều, khi nấu tỏa hương lá dứa thơm ngát, hạt cơm mềm dẻo đậm đà ngay cả khi để nguội.',
      features: ['Đóng gói túi hút chân không 5kg bảo quản tự nhiên', 'Không chất bảo quản, không hương liệu nhân tạo', 'Tích lũy hoàn tiền ngay tại quầy thanh toán WinMart'],
      inStock: true,
      location: 'Toàn quốc (3.000 cửa hàng WinMart/WinMart+)',
      channel: 'instore',
      channelBadge: 'Quét mã tại WinMart',
      channelIcon: 'shopping_cart',
    },
    {
      id: 'prd_spm_2',
      name: 'Nước Giặt Xả OMO Matic Chuyên Dụng Cửa Trước Túi Khổng Lồ 3.6kg',
      slug: 'nuoc-giat-omo-matic-cua-truoc-3-6kg',
      category: 'supermarket',
      subCategory: 'household',
      brandName: 'Co.opmart Official',
      brandSlug: 'coopmart',
      brandLogoText: 'CM',
      image: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=600&q=80',
      originalPrice: 245000,
      salePrice: 189000,
      cashbackRate: 14,
      cashbackAmount: 26460,
      effectivePrice: 162540,
      rating: 4.91,
      reviewCount: 4300,
      soldCount: '19.8k',
      tags: ['Bảo vệ sợi vải', 'Hương hoa anh đào thơm mát', 'Hoàn 26k'],
      description: 'Công thức màn chắn kháng bẩn Polyshield đánh bay vết bẩn cứng đầu mà không làm phai màu quần áo, ít bọt chuyên dụng bảo vệ máy giặt cửa trước.',
      features: ['Khử mùi ẩm mốc khi phơi trong nhà', 'Được 11 hãng máy giặt hàng đầu thế giới khuyên dùng', 'Dung tích 3.6kg tiết kiệm cho cả gia đình'],
      inStock: true,
      location: 'Toàn quốc',
      channel: 'instore',
      channelBadge: 'Thanh toán tại Co.opmart',
      channelIcon: 'local_laundry_service',
    },
    {
      id: 'prd_spm_3',
      name: 'Thịt Bò Úc Nhập Khẩu Tươi Cắt Lát Nhúng Lẩu Khay 500g Kingfoodmart',
      slug: 'thit-bo-uc-nhap-khau-500g',
      category: 'supermarket',
      subCategory: 'fresh',
      brandName: 'Kingfoodmart',
      brandSlug: 'kingfoodmart',
      brandLogoText: 'KFM',
      image: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&w=600&q=80',
      originalPrice: 195000,
      salePrice: 155000,
      cashbackRate: 15,
      cashbackAmount: 23250,
      effectivePrice: 131750,
      rating: 4.93,
      reviewCount: 2100,
      soldCount: '8.4k',
      tags: ['Thịt bò mát 100%', 'Vân mỡ mềm thơm', 'Hoàn 15%'],
      description: 'Thịt ba chỉ bò Úc tươi nhập khẩu đường hàng không, thái lát mỏng 2mm chuẩn đều tăm tắp, béo mềm tan ngay trong miệng.',
      features: ['Đầy đủ chứng nhận kiểm dịch và an toàn thực phẩm', 'Thích hợp ăn lẩu, nướng hoặc xào rau củ', 'Giao lạnh bảo quản nhiệt độ chuẩn trong 1 giờ'],
      inStock: true,
      location: 'Hồ Chí Minh',
      channel: 'instore',
      channelBadge: 'Kingfoodmart Store QR',
      channelIcon: 'store',
    },
  ],

  // 8. MẸ & BÉ CAO CẤP
  mom: [
    {
      id: 'prd_mom_1',
      name: 'Tã Quần Bobby Mega Jumbo Siêu Thấm Hút Gói Lớn L68 (Cho Bé 9-14kg)',
      slug: 'ta-quan-bobby-mega-jumbo-l68',
      category: 'mom',
      subCategory: 'diaper',
      brandName: 'Con Cưng Official',
      brandSlug: 'con-cung',
      brandLogoText: 'CC',
      image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80',
      originalPrice: 395000,
      salePrice: 319000,
      cashbackRate: 16,
      cashbackAmount: 51040,
      effectivePrice: 267960,
      rating: 4.94,
      reviewCount: 6800,
      soldCount: '32.1k',
      tags: ['Lõi nén thần kỳ 3mm', 'Đệm lưng êm ái thoáng khí', 'Hoàn 51k'],
      description: 'Công nghệ lõi nén mỏng nhẹ chỉ 3mm giúp bé vận động thoải mái, thấm hút vượt trội chống tràn ban đêm tới 12 giờ.',
      features: ['Hàng triệu lỗ thoáng khí giải nhiệt mông bé', 'Dải băng dính cuộn tã tiện lợi hợp vệ sinh', 'Được bác sĩ nhi khoa khuyên dùng'],
      inStock: true,
      location: 'Toàn quốc (700 cửa hàng Con Cưng)',
      channel: 'instore',
      channelBadge: 'Thanh toán tại Con Cưng',
      channelIcon: 'child_friendly',
    },
    {
      id: 'prd_mom_2',
      name: 'Sữa Bột Meiji Số 0 Hàng Nội Địa Nhật Bản Lon 800g (Cho Bé 0-12 Tháng)',
      slug: 'sua-bot-meiji-so-0-noi-dia-nhat',
      category: 'mom',
      subCategory: 'milk',
      brandName: 'KidsPlaza',
      brandSlug: 'kidsplaza',
      brandLogoText: 'KP',
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80',
      originalPrice: 590000,
      salePrice: 519000,
      cashbackRate: 10,
      cashbackAmount: 51900,
      effectivePrice: 467100,
      rating: 4.96,
      reviewCount: 4200,
      soldCount: '17.5k',
      tags: ['Sữa mát vị nhạt', 'Bổ sung DHA & ARA phát triển trí não', 'Hoàn 51.9k'],
      description: 'Vị sữa thanh nhạt tự nhiên tựa sữa mẹ, hỗ trợ tiêu hóa hấp thu tốt không lo táo bón, tăng cường hệ miễn dịch và phát triển chiều cao trí não.',
      features: ['Nhập khẩu nguyên lon từ Nhật Bản', 'Đầy đủ vi chất sắt, kẽm, canxi, vitamin D', 'Hòa tan nhanh chóng không bị vón cục'],
      inStock: true,
      location: 'Toàn quốc',
      channel: 'instore',
      channelBadge: 'KidsPlaza Store QR',
      channelIcon: 'local_drink',
    },
    {
      id: 'prd_mom_3',
      name: 'Bình Sữa Cổ Rộng Thần Thánh Pigeon PPSU Plus 240ml Hàng Nội Địa Nhật',
      slug: 'binh-sua-pigeon-ppsu-240ml',
      category: 'mom',
      subCategory: 'bottle',
      brandName: 'Con Cưng',
      brandSlug: 'con-cung',
      brandLogoText: 'CC',
      image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=600&q=80',
      originalPrice: 420000,
      salePrice: 349000,
      cashbackRate: 15,
      cashbackAmount: 52350,
      effectivePrice: 296650,
      rating: 4.97,
      reviewCount: 3800,
      soldCount: '14.2k',
      tags: ['Nhựa PPSU chịu nhiệt 180°C', 'Núm ti mềm khớp ngậm tự nhiên', 'Hoàn 52k'],
      description: 'Thân bình nhựa PPSU màu vàng mật ong siêu bền chống va đập, núm ti silicon siêu mềm mô phỏng bầu ngực mẹ có van thông khí chống sặc và đầy hơi.',
      features: ['Không chứa chất độc hại BPA/BPS an toàn tuyệt đối', 'Cổ rộng dễ dàng pha sữa và vệ sinh tiệt trùng', 'Thích hợp cho bé từ 3 tháng tuổi trở lên'],
      inStock: true,
      location: 'Toàn quốc',
      channel: 'instore',
      channelBadge: 'Con Cưng In-store',
      channelIcon: 'verified',
    },
  ],

  // 9. NHÀ CỬA & ĐỜI SỐNG
  home: [
    {
      id: 'prd_home_1',
      name: 'Robot Hút Bụi Lau Nhà Tự Giặt Giẻ Sấy Khô Roborock Q Revo MaxV',
      slug: 'robot-hut-bui-roborock-q-revo',
      category: 'home',
      subCategory: 'cleaning',
      brandName: 'Roborock Official Store',
      brandSlug: 'shopee',
      brandLogoText: 'RR',
      image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
      originalPrice: 19990000,
      salePrice: 15490000,
      cashbackRate: 8,
      cashbackAmount: 1239200,
      effectivePrice: 14250800,
      rating: 4.97,
      reviewCount: 1420,
      soldCount: '2.4k',
      tags: ['Lực hút 7.000Pa', 'Cánh tay FlexiArm sát tường', 'Hoàn 1.23M₫'],
      description: 'Trạm sạc đa năng tự động đổ rác, tự động giặt giẻ bằng nước nóng 60°C và sấy khô bằng khí ấm, tránh mùi ẩm mốc tuyệt đối.',
      features: ['Lực hút HyperForce 7000Pa cuốn sạch mọi bụi bẩn', 'Camera AI nhận diện vật cản thông minh né dây sạc, đồ chơi', 'Bảo hành chính hãng 24 tháng'],
      inStock: true,
      location: 'Toàn quốc',
      channel: 'ecom',
      channelBadge: 'Chính hãng Roborock',
      channelIcon: 'smart_toy',
    },
    {
      id: 'prd_home_2',
      name: 'Nồi Chiên Không Dầu Điện Tử Philips XXL Dung Tích 7.2L HD9285/90',
      slug: 'noi-chien-khong-dau-philips-xxl-7-2l',
      category: 'home',
      subCategory: 'kitchen',
      brandName: 'Philips Home Mall',
      brandSlug: 'lazada',
      brandLogoText: 'PH',
      image: 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=600&q=80',
      originalPrice: 5490000,
      salePrice: 3890000,
      cashbackRate: 12,
      cashbackAmount: 466800,
      effectivePrice: 3423200,
      rating: 4.92,
      reviewCount: 3100,
      soldCount: '6.7k',
      tags: ['Công nghệ Rapid CombiAir', 'Nấu cả con gà 1.6kg', 'Hoàn 466k'],
      description: 'Dung tích siêu lớn chuẩn tiệc gia đình, kết nối ứng dụng NutriU hướng dẫn hơn 500 món ngon tự động điều chỉnh nhiệt độ và thời gian hoàn hảo.',
      features: ['Giảm đến 90% lượng chất béo', '16 chức năng nấu nướng đa dạng trong 1 thiết bị', 'Các bộ phận tháo rời rửa an toàn trong máy rửa chén'],
      inStock: true,
      location: 'Hà Nội & TP.HCM',
      channel: 'ecom',
      channelBadge: 'Philips LazMall',
      channelIcon: 'kitchen',
    },
  ],

  // 10. THỂ THAO & DÃ NGOẠI
  sport: [
    {
      id: 'prd_spt_1',
      name: 'Giày Chạy Bộ Nam Nữ Nike Air Zoom Pegasus 41 Êm Ái Nhẹ Bền',
      slug: 'giay-chay-bo-nike-air-zoom-pegasus-41',
      category: 'sport',
      subCategory: 'running',
      brandName: 'Nike Official Store',
      brandSlug: 'shopee',
      brandLogoText: 'NK',
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
      originalPrice: 3829000,
      salePrice: 2890000,
      cashbackRate: 10,
      cashbackAmount: 289000,
      effectivePrice: 2601000,
      rating: 4.95,
      reviewCount: 2900,
      soldCount: '5.2k',
      tags: ['Đệm bọt ReactX mới', 'Hoàn trả năng lượng 13%', 'Hoàn 289k'],
      description: 'Biểu tượng giày chạy bộ êm ái đàn hồi hàng đầu thế giới với hai túi đệm Air Zoom ở mũi và gót, lớp vải lưới mesh cải tiến thoáng khí tối đa.',
      features: ['Bọt ReactX mới nhẹ hơn và phản hồi lực tốt hơn', 'Đế ngoài cao su Waffle chống trượt đa hướng', 'Phù hợp chạy bộ hàng ngày từ 5km đến marathon'],
      inStock: true,
      location: 'Toàn quốc',
      channel: 'ecom',
      channelBadge: 'Nike Chính Hãng',
      channelIcon: 'directions_run',
    },
  ],

  // 11. SÁCH & KHÓA HỌC
  edu: [
    {
      id: 'prd_edu_1',
      name: 'Sách Tâm Lý Học Về Tiền (The Psychology of Money) - Morgan Housel',
      slug: 'sach-tam-ly-hoc-ve-tien-morgan-housel',
      category: 'edu',
      subCategory: 'books',
      brandName: 'Fahasa Official',
      brandSlug: 'tiki',
      brandLogoText: 'FH',
      image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
      originalPrice: 190000,
      salePrice: 139000,
      cashbackRate: 20,
      cashbackAmount: 27800,
      effectivePrice: 111200,
      rating: 4.98,
      reviewCount: 9500,
      soldCount: '48.2k',
      tags: ['Best-seller New York Times', 'Bìa gập cao cấp', 'Hoàn 20%'],
      description: '19 câu chuyện ngắn khám phá những cách kỳ lạ mà mọi người suy nghĩ về tiền bạc và hướng dẫn bạn cách hiểu rõ hơn về các quyết định tài chính quan trọng.',
      features: ['Dịch giả chuẩn xác văn phong mượt mà', 'Tặng kèm bookmark độc quyền Luvio x Fahasa', 'Giao sách bọc cẩn thận chống móp góc'],
      inStock: true,
      location: 'Toàn quốc',
      channel: 'ecom',
      channelBadge: 'Fahasa x TikiNOW 2h',
      channelIcon: 'auto_stories',
    },
  ],
};

/**
 * Helper to fetch products by category slug
 */
export function getProductsByCategory(categorySlug: string): CategoryProduct[] {
  const normalized = categorySlug.toLowerCase().trim();
  if (normalized === 'all') {
    return Object.values(CATEGORY_PRODUCTS_DATABASE).flat();
  }
  if (CATEGORY_PRODUCTS_DATABASE[normalized]) {
    return CATEGORY_PRODUCTS_DATABASE[normalized];
  }
  // Fallback to food if unknown
  return CATEGORY_PRODUCTS_DATABASE.food;
}

/**
 * Helper to find a product by ID or Slug
 */
export function getProductById(idOrSlug: string): CategoryProduct | null {
  if (!idOrSlug) return null;
  const target = idOrSlug.toLowerCase().trim();
  const all = Object.values(CATEGORY_PRODUCTS_DATABASE).flat();
  return all.find((p) => p.id.toLowerCase() === target || p.slug.toLowerCase() === target) || null;
}

export function getAllProducts(): CategoryProduct[] {
  return Object.values(CATEGORY_PRODUCTS_DATABASE).flat();
}

export interface EquivalentProductRecommendation {
  product: CategoryProduct;
  reason: string;
  badge: string;
  priceDiffVND: number;
  cashbackDiffPercent: number;
  isCheaper: boolean;
  isHigherCashback: boolean;
}

/**
 * Curated equivalent pairings for high-profile items
 */
const CURATED_EQUIVALENT_PAIRS: Record<string, string> = {
  // Food & Cafe
  prd_food_1: 'prd_food_2', // Trà Đào Phúc Long <-> Combo Highlands
  prd_food_2: 'prd_food_1', // Combo Highlands <-> Trà Đào Phúc Long
  prd_food_3: 'prd_food_8', // Buffet Haidilao <-> Nướng Dẻ Sườn Gogi House
  prd_food_8: 'prd_food_3', // Gogi House <-> Haidilao
  prd_food_4: 'prd_food_5', // Pizza 4P's <-> Combo Gà Rán KFC
  prd_food_5: 'prd_food_4', // KFC <-> Pizza 4P's
  prd_food_6: 'prd_food_2', // Cơm Tấm Sài Gòn <-> Combo Highlands
  prd_food_7: 'prd_food_1', // Trà Sữa KOI Thé <-> Trà Đào Phúc Long

  // Tech & Electronics
  prd_tech_1: 'prd_tech_3', // iPhone 16 Pro Max <-> Samsung S24 Ultra
  prd_tech_3: 'prd_tech_1', // Samsung S24 Ultra <-> iPhone 16 Pro Max
  prd_tech_2: 'prd_tech_5', // AirPods Pro 2 <-> Loa Marshall Emberton II
  prd_tech_4: 'prd_tech_2', // Chuột Logitech MX Master 3S <-> AirPods Pro 2
  prd_tech_5: 'prd_tech_2', // Loa Marshall <-> AirPods Pro 2

  // E-commerce & Household
  prd_ecom_1: 'prd_ecom_2', // Nồi chiên Lock&Lock <-> Bộ nồi Sunhouse
  prd_ecom_2: 'prd_ecom_1', // Bộ nồi Sunhouse <-> Nồi chiên Lock&Lock
  prd_ecom_3: 'prd_ecom_4', // Đèn bàn Xiaomi <-> Máy xay Tefal
  prd_ecom_4: 'prd_ecom_3', // Máy xay Tefal <-> Đèn bàn Xiaomi

  // Fashion & Beauty
  prd_fas_1: 'prd_fas_4', // Áo Polo Coolmate <-> Áo Khoác Uniqlo
  prd_fas_4: 'prd_fas_1', // Áo Khoác Uniqlo <-> Áo Polo Coolmate
  prd_fas_2: 'prd_fas_3', // Đầm Routine <-> Sneaker Biti's
  prd_fas_3: 'prd_spt_1', // Sneaker Biti's <-> Giày Nike Pegasus 41
  prd_bt_1: 'prd_bt_2', // Chống nắng Anessa <-> Tẩy trang Bioderma
  prd_bt_2: 'prd_bt_1', // Bioderma <-> Anessa
  prd_bt_3: 'prd_bt_4', // Serum Estee Lauder <-> Mặt nạ Innisfree
  prd_bt_4: 'prd_bt_3', // Mặt nạ Innisfree <-> Serum Estee Lauder

  // Travel, Mom, Supermarket, Home, Sport
  prd_trv_1: 'prd_trv_3', // Vinpearl Nha Trang <-> InterContinental Vũng Tàu
  prd_trv_3: 'prd_trv_1', // InterContinental <-> Vinpearl
  prd_trv_2: 'prd_trv_1', // Ba Na Hills <-> Vinpearl Nha Trang
  prd_spm_1: 'prd_spm_3', // Gạo ST25 <-> Thịt Bò Úc
  prd_spm_2: 'prd_spm_1', // OMO Matic <-> Gạo ST25
  prd_spm_3: 'prd_spm_1', // Thịt Bò Úc <-> Gạo ST25
  prd_mom_1: 'prd_mom_2', // Tã Bobby <-> Sữa Meiji
  prd_mom_2: 'prd_mom_1', // Sữa Meiji <-> Tã Bobby
  prd_mom_3: 'prd_mom_1', // Bình Pigeon <-> Tã Bobby
  prd_home_1: 'prd_home_2', // Robot Roborock <-> Nồi chiên Philips
  prd_home_2: 'prd_home_1', // Nồi chiên Philips <-> Robot Roborock
  prd_spt_1: 'prd_fas_3', // Giày Nike <-> Sneaker Biti's
  prd_edu_1: 'prd_food_1', // Sách Tâm lý học về tiền <-> Trà Phúc Long
};

/**
 * Given a product or product ID, find 1 smart equivalent product recommendation
 */
export function getEquivalentProduct(
  productOrId: CategoryProduct | string | null | undefined
): EquivalentProductRecommendation | null {
  if (!productOrId) return null;

  const currentProduct =
    typeof productOrId === 'string' ? getProductById(productOrId) : productOrId;
  if (!currentProduct) return null;

  const allProducts = getAllProducts();
  let candidate: CategoryProduct | null = null;

  // 1. Check curated mapping
  const curatedId = CURATED_EQUIVALENT_PAIRS[currentProduct.id];
  if (curatedId) {
    candidate = allProducts.find((p) => p.id === curatedId) || null;
  }

  // 2. Fallback: match within same category, excluding current product
  if (!candidate) {
    const peers = allProducts.filter((p) => p.id !== currentProduct.id);
    const sameCategory = peers.filter((p) => p.category === currentProduct.category);
    const pool = sameCategory.length > 0 ? sameCategory : peers;

    // Prefer different brand if available
    const differentBrand = pool.filter((p) => p.brandSlug !== currentProduct.brandSlug);
    const targetPool = differentBrand.length > 0 ? differentBrand : pool;

    // Sort by closest price ratio
    candidate = [...targetPool].sort((a, b) => {
      const diffA = Math.abs(a.salePrice - currentProduct.salePrice);
      const diffB = Math.abs(b.salePrice - currentProduct.salePrice);
      return diffA - diffB;
    })[0] || null;
  }

  if (!candidate) return null;

  const priceDiffVND = currentProduct.salePrice - candidate.salePrice;
  const cashbackDiffPercent = candidate.cashbackRate - currentProduct.cashbackRate;
  const isCheaper = priceDiffVND > 0;
  const isHigherCashback = cashbackDiffPercent > 0;

  let reason = 'Lựa chọn tương đương cùng phân khúc được ưa chuộng';
  let badge = '✨ Gợi ý tương đương';

  if (isCheaper && isHigherCashback) {
    reason = `Tiết kiệm hơn ${new Intl.NumberFormat('vi-VN').format(priceDiffVND)}₫ & hoàn tiền cao hơn (+${cashbackDiffPercent}%)`;
    badge = '🔥 Đề cử số 1: Tối ưu chi tiêu';
  } else if (isCheaper) {
    reason = `Giá bán tiết kiệm hơn ${new Intl.NumberFormat('vi-VN').format(priceDiffVND)}₫ cùng nhóm sản phẩm`;
    badge = '💰 Lựa chọn kinh tế hơn';
  } else if (isHigherCashback) {
    reason = `Tỷ lệ hoàn tiền Luvio cao hơn (+${cashbackDiffPercent}%) tích lũy ví`;
    badge = '⚡ Hoàn tiền cao hơn';
  } else if (candidate.rating > currentProduct.rating) {
    reason = `Điểm đánh giá trải nghiệm cao (${candidate.rating}★ từ ${candidate.reviewCount} lượt mua)`;
    badge = '⭐ Đánh giá vượt trội';
  }

  return {
    product: candidate,
    reason,
    badge,
    priceDiffVND,
    cashbackDiffPercent,
    isCheaper,
    isHigherCashback,
  };
}
