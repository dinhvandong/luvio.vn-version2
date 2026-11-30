# TÀI LIỆU QUY TRÌNH NGHIỆP VỤ ĐỐI TÁC DOANH NGHIỆP & CHỦ CỬA HÀNG (MERCHANT PARTNER SOP)
**Nền tảng Mua sắm Hoàn tiền & Tiếp thị Hiệu suất Luvio**

---

* **Phiên bản:** 2.0 - Doanh nghiệp & Chuỗi bán lẻ
* **Mã tài liệu:** `LUVIO-SOP-MERCHANT-2026`
* **Đối tượng áp dụng:** Chủ cửa hàng, Chủ doanh nghiệp, Cửa hàng trưởng, Kế toán đối soát, Nhân viên thu ngân và Đội ngũ vận hành Luvio Partner.
* **Phạm vi:** Nghiệp vụ từ khởi tạo quầy/chi nhánh, quản lý thông tin thương hiệu, đăng chiến dịch khuyến mãi, cấu hình tỷ lệ chiết khấu, đến vận hành quét mã tại quầy (O2O), đối soát đơn hàng và phòng chống gian lận.

---

## MỤC LỤC CHI TIẾT

1. [TỔNG QUAN HỢP TÁC VỚI LUVIO](#1-tổng-quan-hợp-tác-với-luvio)
   * 1.1. Định vị và nguyên tắc hợp tác Win-Win
   * 1.2. Các mô hình đối tác kinh doanh (O2O, Online CPA, E-Voucher, Co-branding)
   * 1.3. Mô hình dòng tiền và cơ chế chia sẻ giá trị
2. [NGHIỆP VỤ 1: ĐĂNG KÝ, THẨM ĐỊNH & KHỞI TẠO QUẦY / GIAN HÀNG](#2-nghiệp-vụ-1-đăng-ký-thẩm-định--khởi-tạo-quầy--gian-hàng)
   * 2.1. Đăng ký tài khoản Đối tác & Hồ sơ thẩm định (KYB)
   * 2.2. Khởi tạo Thông tin Doanh nghiệp & Thương hiệu
   * 2.3. Khởi tạo Điểm bán / Quầy thanh toán (Point of Sale - POS Storefront)
   * 2.4. Xuất và bàn giao Mã Standee QR O2O chuẩn hóa
   * 2.5. Phân quyền nhân sự nội bộ cửa hàng (RBAC)
3. [NGHIỆP VỤ 2: QUẢN LÝ & CHỈNH SỬA THÔNG TIN CỬA HÀNG](#3-nghiệp-vụ-2-quản-lý--chỉnh-sửa-thông-tin-cửa-hàng)
   * 3.1. Cập nhật nhận diện thương hiệu (Logo, Banner, Mô tả)
   * 3.2. Cấu hình vị trí địa lý (Geo-Location GPS & Bán kính hiển thị)
   * 3.3. Quản lý thời gian hoạt động & Trạng thái mở/đóng quầy
   * 3.4. Quản lý tài khoản ngân hàng thụ hưởng (VietQR Đối soát)
   * 3.5. Quy trình thẩm định khi thay đổi thông tin pháp lý nhạy cảm
4. [NGHIỆP VỤ 3: TẠO, QUẢN LÝ & ĐĂNG CHƯƠNG TRÌNH KHUYẾN MÃI](#4-nghiệp-vụ-3-tạo-quản-lý--đăng-chương-trình-khuyến-mãi)
   * 4.1. Phân loại các hình thức khuyến mãi trên Luvio
   * 4.2. Quy trình 5 bước tạo chiến dịch ưu đãi mới
   * 4.3. Thiết lập hạn mức ngân sách và trần hoàn tiền (Cap limit)
   * 4.4. Cấu hình chương trình Khung giờ vàng (Happy Hour Boost)
   * 4.5. Duyệt nội dung, kiểm duyệt hình ảnh và kích hoạt chiến dịch
   * 4.6. Tạm dừng, chỉnh sửa hoặc kết thúc chiến dịch trước hạn
5. [NGHIỆP VỤ 4: CẤU HÌNH & THAY ĐỔI TỶ LỆ CHIẾT KHẤU ĐỐI TÁC](#5-nghiệp-vụ-4-cấu-hình--thay-đổi-tỷ-lệ-chiết-khấu-đối-tác)
   * 5.1. Định nghĩa Tỷ lệ Chiết khấu (Partner Commission Rate) & Tỷ lệ Hoàn tiền (Cashback Rate)
   * 5.2. Các phương thức áp dụng chiết khấu (Phẳng, Bậc thang, Theo danh mục)
   * 5.3. Quy trình thay đổi mức chiết khấu & Thời gian báo trước (Notice Period)
   * 5.4. Nguyên tắc bất hồi tố và phiên bản chính sách (Policy Versioning)
   * 5.5. Bảng ma trận phê duyệt điều chỉnh chiết khấu
6. [NGHIỆP VỤ 5: VẬN HÀNH BÁN HÀNG TẠI QUẦY & ĐỒNG BỘ ĐƠN HÀNG](#6-nghiệp-vụ-5-vận-hành-bán-hàng-tại-quầy--đồng-bộ-đơn-hàng)
   * 6.1. Quy trình thanh toán quét mã QR Luvio tại quầy thu ngân
   * 6.2. Các phương thức tích hợp ghi nhận đơn (Standee độc lập, POS API, Webhook)
   * 6.3. Vòng đời trạng thái đơn hàng (PENDING, CONFIRMED, REJECTED, REVERSED)
   * 6.4. Xử lý khiếu nại, hủy hóa đơn và đổi trả hàng tại cửa hàng
7. [NGHIỆP VỤ 6: ĐỐI SOÁT DOANH THU & THANH TOÁN CÔNG NỢ](#7-nghiệp-vụ-6-đối-soát-doanh-thu--thanh-toán-công-nợ)
   * 7.1. Chu kỳ đối soát định kỳ (Chu kỳ T+15 / T+30)
   * 7.2. Quy trình kiểm tra bảng kê đối soát 3 bên
   * 7.3. Xuất hóa đơn dịch vụ tiếp thị và quyết toán công nợ qua VietQR
8. [NGHIỆP VỤ 7: PHÒNG CHỐNG GIAN LẬN & AN TOÀN DOANH THU](#8-nghiệp-vụ-7-phòng-chống-gian-lận--an-toàn-doanh-thu)
   * 8.1. Các kịch bản gian lận phổ biến tại quầy và trực tuyến
   * 8.2. Hệ thống phòng vệ AI Fraud Shield & Geo-fencing
   * 8.3. Quy trình xử lý vi phạm và chế tài xử lý tài khoản
9. [PHỤ LỤC & BIỂU MẪU CHUẨN](#9-phụ-lục--biểu-mẫu-chuẩn)
   * 9.1. Checklist mở quầy thần tốc trong 24 giờ
   * 9.2. Cấu trúc dữ liệu Webhook đơn hàng mẫu (Order Postback API)
   * 9.3. Bảng phân quyền chi tiết (RBAC Matrix)

---

## 1. TỔNG QUAN HỢP TÁC VỚI LUVIO

### 1.1. Định vị và nguyên tắc hợp tác Win-Win
Luvio là nền tảng mua sắm thông minh kết hợp hoàn tiền (Cashback), ưu đãi thương mại điện tử, dịch vụ O2O (Online-to-Offline) và mạng lưới giới thiệu chia sẻ dòng tiền trọn đời (Lifetime Referral).

Đối với Chủ cửa hàng / Doanh nghiệp (gọi chung là **Merchant Partner**):
* **Mô hình tiếp thị thuần hiệu suất (Pure Performance-based):** Không thu phí khởi tạo ban đầu, không thu phí duy trì cố định hàng tháng, không phát sinh chi phí hiển thị vô ích (Zero CPM Waste).
* **Chỉ chi trả khi có doanh thu thực tế:** Chủ cửa hàng chỉ thanh toán khoản phí chiết khấu tiếp thị (CPA - Cost Per Action) khi khách hàng mua sắm thành công, đơn hàng hoàn tất và không bị hủy hay hoàn trả.
* **Tăng trưởng khách hàng mới & Tỷ lệ quay lại (Retention):** Tận dụng tệp 1.000.000+ thành viên có sức mua cao của Luvio cùng cơ chế cộng hưởng giới thiệu tự nhiên.

### 1.2. Các mô hình đối tác kinh doanh

```
               ┌───────────────────────────────────────────────┐
               │         CÁC MÔ HÌNH HỢP TÁC LUVIO             │
               └──────────────────────┬────────────────────────┘
                                      │
     ┌──────────────────┬─────────────┴─────────────┬──────────────────┐
     ▼                  ▼                           ▼                  ▼
1. O2O IN-STORE     2. ONLINE CPA/CPS         3. E-VOUCHER       4. CO-BRANDING
  (Quét QR tại quầy)  (Website / App D2C)     (Thẻ quà tặng)     (Mega Sale / Push)
```

1. **O2O In-Store (Khuyên dùng cho F&B, Bán lẻ, Dịch vụ):**
   * Khách hàng tới trực tiếp cửa hàng, quét mã Standee QR Luvio đặt tại quầy thu ngân để kích hoạt mức hoàn tiền.
   * Cửa hàng không cần thay đổi máy POS, phần mềm thu ngân hiện có.
2. **Online CPA/CPS (Dành cho Sàn TMĐT & Website D2C):**
   * Tích hợp qua Deep-link, Affiliate Pixel hoặc Webhook Server-to-Server.
   * Ghi nhận đơn hàng tự động với thời gian lưu cookie tracking từ 7 đến 30 ngày.
3. **E-Voucher & Thẻ quà tặng kỹ thuật số:**
   * Phát hành mã voucher điện tử độc quyền trên kho quà Luvio Rewards.
   * Khách đổi điểm hoặc mua trước dịch vụ, giúp cửa hàng thu trước dòng tiền (Advance Cash-in).
4. **Co-Branding Mega Campaign:**
   * Đặt banner vị trí Top 1 Hero Banner trên ứng dụng, đẩy thông báo Push Notification theo định vị địa lý (Geo-targeting) khi có bộ sưu tập mới hoặc ngày hội giảm giá.

### 1.3. Mô hình dòng tiền và cơ chế chia sẻ giá trị
Khoản chiết khấu mà Chủ cửa hàng trích ra trên mỗi đơn hàng được Luvio phân bổ minh bạch theo công thức:

$$\text{Chiết khấu Đối tác (CPA)} = \text{Hoàn tiền cho Khách (Cashback)} + \text{Hoa hồng Giới thiệu (Referral)} + \text{Phí nền tảng & Vận hành (Platform Fee)}$$

*Ví dụ thực tế tại Highlands Coffee:*
* Khách mua hóa đơn: **300.000₫**
* Mức chiết khấu Highlands thỏa thuận với Luvio: **9%** (= 27.000₫)
* Khách hàng Luvio nhận hoàn tiền: **6%** (= 18.000₫)
* Quỹ chi trả người giới thiệu Luvio: **1.5%** (= 4.500₫)
* Phí vận hành hệ thống & công nghệ Luvio: **1.5%** (= 4.500₫)
* Cửa hàng giữ lại: **91%** doanh thu ròng (= 273.000₫) cùng 1 khách hàng thân thiết mới.

---

## 2. NGHIỆP VỤ 1: ĐĂNG KÝ, THẨM ĐỊNH & KHỞI TẠO QUẦY / GIAN HÀNG

### 2.1. Đăng ký tài khoản Đối tác & Hồ sơ thẩm định (KYB)

Quy trình thẩm định định danh đối tác (Know Your Business - KYB) được thực hiện gồm các bước:

```
[BƯỚC 1]                   [BƯỚC 2]                   [BƯỚC 3]                   [BƯỚC 4]
Đăng ký Portal    ───►    Nộp hồ sơ pháp lý   ───►    Thẩm định Luvio    ───►    Ký điện tử &
qua Merchant Form         & tài khoản nhận            (Tối đa 24 giờ)            Bàn giao Quầy
```

**Yêu cầu hồ sơ theo loại hình:**
* **Hộ kinh doanh cá thể / Cửa hàng đơn lẻ:**
  * Ảnh chụp 2 mặt Căn cước công dân (CCCD) của chủ hộ.
  * Giấy chứng nhận đăng ký hộ kinh doanh (nếu có).
  * Ảnh chụp thực tế mặt tiền quầy hàng (rõ biển hiệu, địa chỉ).
  * Ảnh chụp quầy thu ngân / menu niêm yết giá.
* **Doanh nghiệp / Chuỗi thương hiệu (Công ty TNHH/CP):**
  * Bản scan Giấy phép đăng ký kinh doanh (GPKD).
  * Giấy chứng nhận vệ sinh an toàn thực phẩm (đối với F&B).
  * Hợp đồng mở tài khoản ngân hàng doanh nghiệp.
  * Giấy ủy quyền ký kết (nếu người ký không phải Đại diện pháp luật).

### 2.2. Khởi tạo Thông tin Doanh nghiệp & Thương hiệu
Sau khi hồ sơ được duyệt, Chủ cửa hàng truy cập **Luvio Merchant Portal** để thiết lập:
* **Tên thương hiệu kinh doanh:** Tên hiển thị công khai trên ứng dụng Luvio (Ví dụ: `Phúc Long Coffee & Tea - Chi nhánh Bà Triệu`).
* **Slug thương hiệu:** Đường dẫn URL thân thiện, ví dụ: `luvio.vn/thuong-hieu/phuc-long-ba-trieu`.
* **Ngành hàng chính:** Chọn từ danh mục chuẩn: *Ăn uống (F&B), Thời trang & Phụ kiện, Làm đẹp & Mỹ phẩm, Điện tử & Công nghệ, Mẹ & Bé, Thể thao, Du lịch & Khách sạn*.
* **Mô tả ngắn gọn:** Đoạn giới thiệu từ 100 - 300 từ làm nổi bật thế mạnh, các món "best-seller" hoặc dịch vụ đặc trưng.

### 2.3. Khởi tạo Điểm bán / Quầy thanh toán (Point of Sale - POS Storefront)
Một thương hiệu có thể sở hữu từ 1 điểm bán đến hàng trăm chi nhánh. Chủ cửa hàng thực hiện:
1. Vào mục **Cửa hàng & Chi nhánh (Stores Management)** ➔ Nhấn **+ Thêm chi nhánh mới**.
2. Điền thông tin quầy:
   * **Tên quầy/chi nhánh:** Đặt kèm tên đường/quận để người dùng nhận diện (Ví dụ: `Highlands Coffee - Nhà Hát Lớn Hà Nội`).
   * **Địa chỉ vật lý chuẩn xác:** Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố.
   * **Tọa độ Google Maps (Latitude, Longitude):** Bắt buộc nhập chính xác để kích hoạt tính năng *"Cửa hàng gần bạn"* (Nearby Stores) dẫn đường cho người dùng.
   * **Số điện thoại hotline quầy:** Dành cho khách hàng liên hệ đặt bàn hoặc hỗ trợ.
   * **Người quản lý quầy:** Họ tên, số điện thoại người phụ trách trực tiếp.

### 2.4. Xuất và bàn giao Mã Standee QR O2O chuẩn hóa
Mỗi quầy sau khi tạo thành công sẽ được hệ thống sinh tự động:
* **Mã định danh duy nhất (Store ID / Terminal ID):** Dạng `STR-HL-001`.
* **Dynamic Deep-link QR:** Đường link chứa mã quầy để khi khách hàng quét bằng camera điện thoại hoặc app Luvio, hệ thống lập tức mở trang ưu đãi của đúng chi nhánh đó.
* **Tải bộ ấn phẩm quầy (POS Kit):**
  * Tải file in Standee để bàn khổ A5 (dọc), A6 (ngang).
  * Tải Sticker dán quầy thu ngân khổ 10x10 cm.
  * Tải Poster treo tường khổ A3/A4.
* **Quy chuẩn đặt Standee:** Standee phải được đặt ngay cạnh màn hình POS hoặc nơi thanh toán tiền mặt/chuyển khoản, cách tầm mắt thu ngân và khách hàng không quá 50 cm.

### 2.5. Phân quyền nhân sự nội bộ cửa hàng (RBAC)
Chủ cửa hàng phân chia tài khoản cho nhân viên để đảm bảo an toàn số liệu tài chính:

| Vai trò (Role) | Chức năng cho phép | Hạn chế bảo mật |
| :--- | :--- | :--- |
| **Owner (Chủ sở hữu)** | Xem toàn bộ báo cáo GMV, chỉnh sửa chiết khấu, đổi tài khoản ngân hàng, rút tiền, tạo chi nhánh. | Toàn quyền, yêu cầu xác thực OTP 2 lớp. |
| **Store Manager (Cửa hàng trưởng)** | Quản lý thông tin chi nhánh phụ trách, kích hoạt khuyến mãi giờ vàng, xem đơn hàng của chi nhánh. | Không xem được tài khoản ngân hàng nhận tiền của toàn chuỗi. |
| **Cashier (Thu ngân quầy)** | Hướng dẫn khách quét QR, xác nhận đơn hàng thành công, tra cứu mã đơn vừa quét. | Chỉ thao tác trên màn hình thu ngân, không xem số liệu kinh doanh. |
| **Accountant (Kế toán đối soát)** | Tải bảng kê đối soát, xác nhận số liệu kỳ, xuất hóa đơn VAT. | Không được thay đổi tỷ lệ hoàn tiền hoặc xóa quầy. |

---

## 3. NGHIỆP VỤ 2: QUẢN LÝ & CHỈNH SỬA THÔNG TIN CỬA HÀNG

### 3.1. Cập nhật nhận diện thương hiệu
Chủ cửa hàng có thể tự do làm mới hình ảnh để tăng lượt nhấp (Click-Through Rate):
* **Logo cửa hàng:**
  * Kích thước khuyến nghị: `512 x 512 px` (Hình vuông, nền trong suốt PNG hoặc nền trắng).
  * Dung lượng: Dưới 2MB.
  * Không chứa chữ số điện thoại hoặc watermark mờ.
* **Ảnh bìa / Cover Banner:**
  * Kích thước chuẩn: `1200 x 600 px` (Tỷ lệ 2:1).
  * Thể hiện không gian thực tế, quầy bar hoặc sản phẩm nổi bật nhất.
* **Album ảnh quầy & Menu:**
  * Cho phép tải lên tối đa 15 hình ảnh sắc nét về bảng giá, không gian chỗ ngồi, bãi đỗ xe.

### 3.2. Cấu hình vị trí địa lý & Bán kính gợi ý (Geo-Location)
* **Bán kính phát sóng thông báo (Geo-fence radius):**
  * Mặc định: `3.0 km` xung quanh tọa độ quầy.
  * Khi người dùng mở app Luvio ở trong phạm vi này, cửa hàng sẽ được đẩy lên mục **"Ưu đãi gần bạn hôm nay"**.
  * Chủ cửa hàng có thể tùy chỉnh bán kính từ `1 km` đến `10 km` tùy quy mô giao hàng.
* **Tích hợp bản đồ chỉ đường:** Cung cấp nút "Chỉ đường" kết nối trực tiếp với Google Maps, Apple Maps giúp khách tìm đường đến quầy thuận tiện.

### 3.3. Quản lý thời gian hoạt động & Trạng thái quầy
Chủ quầy cần cập nhật chính xác để tránh tình trạng khách hàng đến khi đóng cửa:
* **Khung giờ mở cửa hàng ngày:** Thiết lập riêng cho từng ngày trong tuần (Ví dụ: Thứ 2 - Thứ 6: 07:00 - 22:30; Thứ 7 - CN: 07:00 - 23:00).
* **Trạng thái quầy linh hoạt:**
  * `OPEN` (Đang hoạt động): Hiển thị bình thường trên app.
  * `BUSY` (Quá tải): Ẩn bớt các thông báo đẩy tạm thời trong 1-2 tiếng.
  * `TEMP_CLOSED` (Tạm ngưng phục vụ): Dành cho ngày lễ tết, nâng cấp sửa chữa quầy. Hệ thống tự động ghi chú "Quay lại vào ngày..." trên thẻ thương hiệu.

### 3.4. Quản lý tài khoản ngân hàng thụ hưởng (VietQR Đối soát)
* Doanh nghiệp nhập: Tên ngân hàng (theo danh sách Napas247), Số tài khoản, Tên chủ tài khoản viết hoa không dấu.
* Hệ thống Luvio tự động truy vấn tên người thụ hưởng qua hệ thống liên ngân hàng để chống nhập sai.
* Mã **VietQR chuẩn thanh toán** được sinh tự động để phục vụ việc chuyển khoản tiền thanh toán đối soát hàng tháng.

### 3.5. Quy trình thẩm định khi thay đổi thông tin nhạy cảm
Để ngăn ngừa hành vi chiếm đoạt tài khoản đối tác:
* Khi thay đổi: **Tên đại diện pháp luật, Mã số thuế, Số tài khoản ngân hàng nhận tiền**.
* Hệ thống sẽ kích hoạt trạng thái `PENDING_SECURITY_REVIEW`.
* Luvio Partner Operations sẽ gọi điện xác minh video call hoặc gửi mã OTP bảo mật cao đến số điện thoại đã ký hợp đồng gốc trước khi kích hoạt thay đổi trong vòng 4 giờ làm việc.

---

## 4. NGHIỆP VỤ 3: TẠO, QUẢN LÝ & ĐĂNG CHƯƠNG TRÌNH KHUYẾN MÃI

### 4.1. Phân loại các hình thức khuyến mãi trên Luvio

```
┌────────────────────────────────────────────────────────────────────────┐
│                    DANH MỤC KHUYẾN MÃI TẠI CỬA HÀNG                    │
├──────────────────────┬──────────────────────┬──────────────────────────┤
│ Loại khuyến mãi      │ Đặc điểm chính       │ Mục đích kinh doanh      │
├──────────────────────┼──────────────────────┼──────────────────────────┤
│ 1. Hoàn tiền cơ bản  │ Áp dụng liên tục     │ Giữ chân khách hàng thân │
│    (Base Cashback)   │ mọi đơn hàng         │ thiết, tạo thói quen     │
├──────────────────────┼──────────────────────┼──────────────────────────┤
│ 2. Khung giờ vàng    │ Đẩy % hoàn tiền cao  │ Kéo khách vào giờ vắng   │
│    (Happy Hour)      │ khung 14h - 17h      │ (tối ưu mặt bằng & nhân) │
├──────────────────────┼──────────────────────┼──────────────────────────┤
│ 3. Chào mừng bạn mới │ Thưởng x2 hoàn tiền  │ Thu hút khách hàng lần   │
│    (Welcome Deal)    │ cho đơn đầu tiên     │ đầu trải nghiệm dịch vụ  │
├──────────────────────┼──────────────────────┼──────────────────────────┤
│ 4. Hóa đơn lớn       │ Tặng thêm % khi hóa  │ Gia tăng giá trị đơn hàng│
│    (Tiered Spending) │ đơn trên 500k, 1000k │ trung bình (AOV)         │
├──────────────────────┼──────────────────────┼──────────────────────────┤
│ 5. Voucher Điện tử   │ Giảm trừ trực tiếp   │ Bán gói sản phẩm hoặc    │
│    (E-Coupon)        │ hoặc đổi bằng điểm   │ quà tặng khách hàng      │
└──────────────────────┴──────────────────────┴──────────────────────────┘
```

### 4.2. Quy trình 5 bước tạo chiến dịch ưu đãi mới
Trên thanh điều hướng Merchant Portal, chọn **Chiến dịch & Khuyến mãi (Campaigns)** ➔ Chọn **+ Tạo chiến dịch mới**:

1. **Bước 1: Thiết lập thông tin chung**
   * Tên chương trình (Ví dụ: *"Tuần Lễ Cà Phê Mới - Hoàn Tiền Đỉnh 15% Tại Quầy"*).
   * Thông điệp quảng bá (Badge text ngắn: *"HOT DEAL"*, *"GIỜ VÀNG"*, *"MUA 1 TẶNG 1"*).
   * Thời gian áp dụng: Ngày & giờ bắt đầu ➔ Ngày & giờ kết thúc.
2. **Bước 2: Cấu hình mức hoàn tiền & chiết khấu**
   * Nhập tỷ lệ hoàn tiền cho khách (Ví dụ: `15%`).
   * Chọn đối tượng áp dụng: Tất cả khách hàng Luvio, hay Chỉ khách hàng mới.
3. **Bước 3: Thiết lập điều kiện & hạn chế (Terms & Conditions)**
   * Giá trị đơn hàng tối thiểu (Ví dụ: `Áp dụng từ 80.000₫`).
   * Danh mục hàng hóa áp dụng: Toàn bộ menu, hoặc Loại trừ một số món đặc thù (rượu bia cao cấp, hàng thanh lý).
4. **Bước 4: Phạm vi áp dụng chi nhánh**
   * Áp dụng toàn chuỗi, hoặc chỉ chọn các chi nhánh đang cần đẩy doanh số.
5. **Bước 5: Tải hình ảnh Banner chiến dịch**
   * Tải banner hiển thị trên Carousel trang chủ (Kích thước: `1200 x 500 px`).
   * Nhấn **Gửi phê duyệt chiến dịch**.

### 4.3. Thiết lập hạn mức ngân sách và trần hoàn tiền (Cap Limit)
Để bảo vệ an toàn dòng tiền của Chủ cửa hàng, Luvio cung cấp 3 lớp khóa giới hạn:
* **Hạn mức hoàn tối đa trên một đơn (Max Cashback Cap / Order):**
  * *Ví dụ:* Hoàn 20%, nhưng tối đa **50.000₫** cho mỗi hóa đơn. Tránh trường hợp khách mua đơn 10 triệu đồng làm thâm hụt ngân sách khuyến mãi dự kiến.
* **Hạn mức lượt áp dụng trên một khách (Frequency Cap):**
  * Thiết lập: Tối đa 1 lần/ngày/khách hàng hoặc 3 lần/tuần/khách hàng.
* **Tổng ngân sách chiến dịch (Total Campaign Budget Cap):**
  * Khi tổng số tiền hoàn tích lũy đạt ngưỡng cài đặt (Ví dụ: `10.000.000₫`), hệ thống sẽ tự động tắt chương trình hoặc chuyển về mức hoàn tiền thông thường và gửi email cảnh báo về cho Chủ cửa hàng.

### 4.4. Cấu hình chương trình Khung giờ vàng (Happy Hour Boost)
Khung giờ từ 14:00 đến 17:00 các ngày thứ Ba đến thứ Năm thường là thời điểm vắng khách nhất của ngành F&B và dịch vụ. Chủ cửa hàng cấu hình:
* Bật công tắc **"Kích hoạt Happy Hour"**.
* Chọn khung giờ: Bắt đầu `14:00` - Kết thúc `17:00`.
* Chọn ngày áp dụng: Thứ Ba, Thứ Tư, Thứ Năm.
* Mức hoàn tiền tăng cường: Tăng từ mức thường `8%` lên `18%`.
* Hệ thống Luvio sẽ tự động bật huy hiệu màu cam rực rỡ "⚡ KHUNG GIỜ VÀNG ĐANG DIỄN RA" trên app trong đúng khung giờ này.

### 4.5. Duyệt nội dung, kiểm duyệt và kích hoạt chiến dịch
* **Thời gian duyệt:** Đội ngũ kiểm duyệt Luvio tiếp nhận và duyệt trong vòng 2 - 4 giờ làm việc.
* **Tiêu chuẩn kiểm duyệt:**
  * Banner rõ nét, không chứa nội dung phản cảm hoặc sai lệch giá trị.
  * Thể lệ ghi rõ ràng, không mập mờ điều kiện loại trừ.
  * Mức chiết khấu không vi phạm quy định chống phá giá hoặc vi phạm thỏa thuận hợp tác chung.
* Sau khi duyệt thành công, trạng thái chuyển sang `ACTIVE` và tự động hiển thị trên ứng dụng của người dùng.

### 4.6. Tạm dừng hoặc kết thúc chiến dịch trước hạn
* Nếu cửa hàng hết hàng hoặc xảy ra sự cố đột xuất, Chủ cửa hàng có thể bấm nút **TẠM DỪNG (PAUSE)** bất kỳ lúc nào trên Dashboard.
* Thao tác tạm dừng có hiệu lực ngay lập tức trong vòng **60 giây** trên toàn bộ hệ thống app người dùng.

---

## 5. NGHIỆP VỤ 4: CẤU HÌNH & THAY ĐỔI TỶ LỆ CHIẾT KHẤU ĐỐI TÁC

### 5.1. Định nghĩa Tỷ lệ Chiết khấu & Tỷ lệ Hoàn tiền
Chủ cửa hàng cần phân biệt rõ hai khái niệm tài chính:
1. **Tỷ lệ Chiết khấu Đối tác (Partner Commission Rate - $r$):**
   * Là tỷ lệ % trên tổng doanh thu đơn hàng (GMV) mà cửa hàng trả cho Luvio khi đơn hàng thành công.
   * Đây là chi phí tiếp thị tổng của cửa hàng.
2. **Tỷ lệ Hoàn tiền cho Khách (Consumer Cashback Rate - $b$):**
   * Là số tiền người tiêu dùng thực tế nhận về ví Luvio.
   * Thông thường $b$ chiếm từ 60% đến 80% của $r$. Phần còn lại được dùng để trả thưởng cho Người giới thiệu và vận hành máy chủ.

### 5.2. Các phương thức áp dụng chiết khấu

```
┌────────────────────────────────────────────────────────────────────────┐
│                   3 PHƯƠNG THỨC CHIẾT KHẤU ĐỐI TÁC                     │
├─────────────────────┬──────────────────────────────────────────────────┤
│ Phương thức         │ Cách thức tính toán                              │
├─────────────────────┼──────────────────────────────────────────────────┤
│ 1. Chiết khấu phẳng │ Cố định một tỷ lệ (Ví dụ: luôn là 10% GMV trên   │
│    (Flat Rate)      │ mọi món ăn và đồ uống). Dễ quản lý, minh bạch.   │
├─────────────────────┼──────────────────────────────────────────────────┤
│ 2. Phân tầng theo   │ Đồ uống: Chiết khấu 12% GMV                      │
│    danh mục         │ Thức ăn nhanh: Chiết khấu 8% GMV                 │
│    (Category-based) │ Bánh đóng hộp thương mại: Chiết khấu 5% GMV      │
├─────────────────────┼──────────────────────────────────────────────────┤
│ 3. Bậc thang theo   │ Dưới 100 triệu GMV/tháng: Chiết khấu 10%         │
│    doanh số         │ Từ 100 - 300 triệu GMV/tháng: Chiết khấu 8.5%    │
│    (Volume Rebate)  │ Trên 300 triệu GMV/tháng: Chiết khấu 7.5%        │
└─────────────────────┴──────────────────────────────────────────────────┘
```

### 5.3. Quy trình thay đổi mức chiết khấu & Thời gian báo trước (Notice Period)
Để đảm bảo trải nghiệm của khách hàng và uy tín thương hiệu, việc tăng/giảm chiết khấu tuân theo quy tắc nghiêm ngặt:

```
[BƯỚC 1]                   [BƯỚC 2]                   [BƯỚC 3]                   [BƯỚC 4]
Chủ cửa hàng gửi ───►  Luvio xét duyệt &  ───►  Gửi thông báo trước ───►  Chính sách mới
yêu cầu thay đổi       ký phụ lục điện tử       cho khách hàng (7 ngày)   chính thức có hiệu lực
```

* **Trường hợp TĂNG chiết khấu / TĂNG hoàn tiền (Ưu đãi hơn cho khách):**
  * *Thời gian áp dụng:* Có thể kích hoạt **ngay lập tức** hoặc trong vòng 24 giờ sau khi Luvio Partner Manager xác nhận.
* **Trường hợp GIẢM chiết khấu / GIẢM hoàn tiền:**
  * *Thời gian báo trước (Notice Period):* Bắt buộc tối thiểu **07 ngày làm việc**.
  * *Lý do:* Khách hàng có thể đã nhận mã ưu đãi hoặc lên kế hoạch mua sắm dựa trên tỷ lệ cũ. Hệ thống cần hiển thị thông báo "Tỷ lệ hoàn tiền sẽ điều chỉnh từ ngày..." để đảm bảo tính minh bạch.

### 5.4. Nguyên tắc bất hồi tố và phiên bản chính sách (Policy Versioning)
Hệ thống tài chính Luvio tuân thủ nguyên tắc kế toán bất di bất dịch:
* **Không hồi tố (Non-retroactive Rule):** Mọi đơn hàng phát sinh trước thời điểm tỷ lệ mới có hiệu lực ($t < T_{\text{effective}}$) bắt buộc phải được tính theo tỷ lệ chiết khấu cũ đã ký.
* **Lưu vết phiên bản chính sách:** Mỗi lần thay đổi chiết khấu sẽ sinh ra một `Policy_Version_ID` mới (Ví dụ: `POL-HL-v1.0` ➔ `POL-HL-v2.0`). Bảng giao dịch lưu kèm ID chính sách tương ứng để kiểm toán tài chính không bị sai lệch.

### 5.5. Bảng ma trận phê duyệt điều chỉnh chiết khấu

| Mức độ điều chỉnh | Thẩm quyền duyệt phía Cửa hàng | Thẩm quyền duyệt phía Luvio | Ký phụ lục hợp đồng |
| :--- | :--- | :--- | :--- |
| Tăng chiết khấu tạm thời theo sự kiện (< 14 ngày) | Quản lý thương hiệu (Brand Manager) | Partner Manager Luvio | Không cần (Xác nhận qua email/portal) |
| Thay đổi chiết khấu vĩnh viễn (± 1% - 3%) | Giám đốc kinh doanh / Chủ hộ | Trưởng bộ phận Đối tác | Ký phụ lục trực tuyến qua OTP |
| Thay đổi chiết khấu lớn (> 5%) hoặc đổi cơ chế | Đại diện pháp luật Doanh nghiệp | Ban Giám đốc Luvio | Ký phụ lục hợp đồng bằng văn bản / chữ ký số |

---

## 6. NGHIỆP VỤ 5: VẬN HÀNH BÁN HÀNG TẠI QUẦY & ĐỒNG BỘ ĐƠN HÀNG

### 6.1. Quy trình thanh toán quét mã QR Luvio tại quầy thu ngân

```
                 QUY TRÌNH QUÉT MÃ TẠI QUẦY (O2O FLOW)
                 
[KHÁCH HÀNG]                           [THU NGÂN QUẦY]                         [HỆ THỐNG LUVIO]
     │                                        │                                        │
     ├──── Chọn món & Yêu cầu thanh toán ────►│                                        │
     │                                        ├──── In hóa đơn & Chỉ Standee QR ───────┤
     │                                        │                                        │
     ├──── Mở camera/App quét mã Standee ────►│                                        │
     │     (Hệ thống Luvio nhận Click ID)     │                                        │
     │                                        │                                        │
     ├──── Thanh toán tiền mặt/chuyển khoản ─►│                                        │
     │                                        ├──── Nhập mã đơn/Quẹt POS/Gửi Webhook ─►│
     │                                        │                                        ├─ Khớp đơn & Click ID
     │                                        │                                        ├─ Bắn thông báo Hoàn tiền
     │◄─── Nhận tiền hoàn về Ví trong 3s ─────┴────────────────────────────────────────┤
```

**Thao tác chuẩn của Thu ngân (SOP 3 bước):**
1. **Bước 1 (Mời quét mã):** Khi khách gọi món, thu ngân vui vẻ giới thiệu: *"Dạ quán em đang có ưu đãi hoàn tiền tới 15% qua Luvio, anh/chị mở camera quét nhanh mã QR trên Standee này để nhận lại tiền nhé ạ!"*
2. **Bước 2 (Ghi nhận hóa đơn):** Thu ngân thanh toán hóa đơn như bình thường (khách trả tiền mặt, thẻ ngân hàng hoặc VietQR đều được).
3. **Bước 3 (Đồng bộ):**
   * Nếu đã tích hợp POS Haravan/Sapo/KiotViet: Đơn hàng tự động đồng bộ sang Luvio.
   * Nếu dùng Standee thủ công: Khách bấm xác nhận hóa đơn trên điện thoại, màn hình hiển thị tích xanh thành công đưa cho thu ngân đối chiếu trong 2 giây.

### 6.2. Các phương thức tích hợp ghi nhận đơn

1. **Phương thức 1: Standee QR O2O độc lập (Dành cho quán vừa và nhỏ):**
   * Không can thiệp vào máy POS.
   * Khách quét mã Standee, nhập số tiền hóa đơn hoặc chụp ảnh hóa đơn gửi lên app.
   * Thu ngân có thể dùng app **Luvio Merchant Staff** để nhấn xác nhận "Đã thanh toán".
2. **Phương thức 2: Tích hợp phần mềm bán hàng POS (Sapo, Haravan, KiotViet, Pos365):**
   * Cài đặt plugin Luvio từ chợ ứng dụng của phần mềm bán hàng.
   * Mỗi khi máy in bill in hóa đơn thành công, hệ thống POS tự động gửi tín hiệu Webhook về Luvio mà thu ngân không cần bấm thêm thao tác nào.
3. **Phương thức 3: Tích hợp Webhook API chuyên sâu (Dành cho chuỗi lớn có đội IT):**
   * Kết nối cổng API `POST /api/v1/partners/webhooks/transactions`.
   * Gửi dữ liệu đơn hàng kèm chữ ký bảo mật HMAC-SHA256.

### 6.3. Vòng đời trạng thái đơn hàng (Order Lifecycle)

* `PENDING` (Chờ đối soát): Đơn hàng vừa phát sinh tại quầy, tiền hoàn đã tạm ghi nhận cho khách nhưng chưa thể rút.
* `CONFIRMED` (Đã xác nhận): Sau khi hết hạn đổi trả hoặc sau khi ca bán hàng kết thúc và được quản lý quầy xác nhận không có gian lận.
* `REJECTED` (Bị từ chối): Đơn hàng bị hủy, khách đổi ý không mua nữa, hoặc bị phát hiện quét gian lận.
* `REVERSED` (Đảo hoàn tiền): Trường hợp khách hàng trả lại hàng vào ngày hôm sau và nhận lại 100% tiền mặt tại quầy. Luvio sẽ thực hiện bút toán đảo để thu hồi lại số tiền hoàn đã cấp cho khách, bảo vệ tiền của chủ quầy.

### 6.4. Xử lý khiếu nại và đổi trả hàng tại cửa hàng
* Khi khách hàng đổi món có giá trị tương đương: Không cần điều chỉnh đơn Luvio.
* Khi khách hàng trả hàng hoàn tiền một phần: Thu ngân vào cổng Merchant Portal ➔ Tìm mã hóa đơn ➔ Chọn **Điều chỉnh giá trị đơn** ➔ Nhập giá trị thực thu mới.

---

## 7. NGHIỆP VỤ 6: ĐỐI SOÁT DOANH THU & THANH TOÁN CÔNG NỢ

### 7.1. Chu kỳ đối soát định kỳ
Luvio áp dụng hai kỳ đối soát linh hoạt tùy theo quy mô đối tác:
* **Chu kỳ 1: Ngày 15 hàng tháng** (Đối soát đơn phát sinh từ ngày 01 đến hết ngày 14).
* **Chu kỳ 2: Ngày cuối tháng** (Đối soát đơn phát sinh từ ngày 15 đến hết ngày cuối tháng).
* Với các thương hiệu lớn có thể chọn chu kỳ **T+30** (Đối soát 1 lần vào ngày 10 của tháng kế tiếp).

### 7.2. Quy trình kiểm tra bảng kê đối soát 3 bên
Vào ngày chốt kỳ, Luvio Merchant Portal tự động xuất **Bảng kê quyết toán đối soát (Reconciliation Sheet)** gồm các trường dữ liệu:

$$\text{Tổng hoa hồng phải trả} = \sum (\text{GMV đơn hợp lệ} \times \text{Tỷ lệ chiết khấu}) - \text{Các khoản giảm trừ hủy/hoàn trả}$$

* **Thời gian đối soát:** Cửa hàng có **05 ngày làm việc** để kiểm tra và đối chiếu với dữ liệu nội bộ của phần mềm thu ngân.
* **Xử lý sai lệch:** Nếu có đơn hàng bị lệch (Ví dụ: Đơn bị hủy trên POS nhưng vẫn tính trên Luvio), kế toán cửa hàng nhấn nút **"Yêu cầu rà soát đơn #ID"** kèm lý do. Đội ngũ đối soát Luvio sẽ kiểm tra log và cập nhật bảng kê trong vòng 24 giờ.

### 7.3. Quyết toán công nợ và xuất hóa đơn điện tử
1. **Xác nhận số liệu:** Sau khi thống nhất số liệu, Chủ quầy hoặc Kế toán nhấn **"Xác nhận bảng kê đối soát"**.
2. **Xuất hóa đơn VAT:** Luvio xuất hóa đơn điện tử giá trị gia tăng (VAT 8% - 10%) cho dịch vụ tiếp thị và gửi vào email kế toán của Doanh nghiệp đối tác.
3. **Thanh toán:** Cửa hàng quét mã VietQR có sẵn trên Merchant Portal để thanh toán khoản chiết khấu cho Luvio trong vòng 07 ngày kể từ khi chốt bảng kê.

---

## 8. NGHIỆP VỤ 7: PHÒNG CHỐNG GIAN LẬN & AN TOÀN DOANH THU

### 8.1. Các kịch bản gian lận phổ biến tại quầy và trực tuyến
Chủ cửa hàng cần nhận biết các hành vi tiêu cực để phối hợp ngăn chặn:
1. **Thu ngân tự ý quét mã của mình khi khách không dùng Luvio:** Khách trả tiền mặt không lấy bill, thu ngân dùng điện thoại cá nhân quét mã Standee để "hưởng trọn" tiền hoàn.
2. **Khách hàng giả mạo vị trí GPS:** Dùng phần mềm giả lập vị trí để nhận ưu đãi quầy dù không có mặt tại cửa hàng.
3. **Hủy đơn sau khi quét:** Khách quét nhận hoàn tiền xong liền yêu cầu thu ngân hủy món và trả lại tiền mặt.

### 8.2. Hệ thống phòng vệ AI Fraud Shield & Geo-fencing của Luvio
Nền tảng Luvio tích hợp sẵn các thuật toán bảo vệ đối tác:
* **Geo-fencing & Wifi SSID Verification:** Bắt buộc thiết bị của khách hàng phải trùng khớp định vị GPS với chi nhánh quầy trong bán kính cho phép.
* **Device Fingerprinting:** Phát hiện nếu một thiết bị điện thoại quét mã liên tục cho hàng chục hóa đơn khác nhau trong một ca làm việc (Cảnh báo thu ngân trục lợi).
* **Khóa thời gian giữ chỗ (Hold Period):** Tiền hoàn chỉ chuyển sang trạng thái "Khả dụng" (rút được tiền) sau khi thời hạn khiếu nại của hóa đơn kết thúc.

### 8.3. Quy trình xử lý vi phạm
* Nếu phát hiện tài khoản người dùng hoặc nhân viên thu ngân gian lận:
  * Hệ thống tự động đóng băng tài khoản người dùng vi phạm.
  * Hủy toàn bộ quyền lợi hoàn tiền của các hóa đơn gian lận.
  * Không tính khoản chiết khấu đó vào công nợ của Chủ cửa hàng.

---

## 9. PHỤ LỤC & BIỂU MẪU CHUẨN

### 9.1. Checklist mở quầy thần tốc trong 24 giờ

```
[ ] BƯỚC 1: Đăng ký thông tin và tải lên GPKD / CCCD trên portal.
[ ] BƯỚC 2: Nhập địa chỉ chi nhánh và ghim tọa độ Google Maps chuẩn xác.
[ ] BƯỚC 3: Chọn mức chiết khấu & tỷ lệ hoàn tiền cho khách.
[ ] BƯỚC 4: Tải file in Standee A5 và gửi xưởng in ấn hoặc nhận POS Kit từ Luvio.
[ ] BƯỚC 5: Đặt Standee tại quầy thu ngân, hướng dẫn thu ngân cách mời khách quét mã.
[ ] BƯỚC 6: Thực hiện 1 đơn hàng quét thử nghiệm 10.000₫ để kiểm tra đồng bộ.
```

### 9.2. Cấu trúc dữ liệu Webhook đơn hàng mẫu (Order Postback API)

Dành cho bộ phận kỹ thuật của chuỗi cửa hàng muốn kết nối tự động:

```json
{
  "event": "order.completed",
  "partner_id": "partner_highlands_vn",
  "store_id": "STR-HL-001",
  "order_id": "ORD-20261106-99812",
  "currency": "VND",
  "gmv": 350000,
  "net_amount": 350000,
  "discount_amount": 0,
  "click_id": "clk_pos_88293a1b",
  "timestamp": "2026-11-06T13:20:00Z",
  "branch_name": "Highlands Coffee - Nhà Hát Lớn Hà Nội",
  "cashier_id": "staff_thu_ngan_02",
  "items": [
    {
      "sku": "CF-SUA-DA-L",
      "name": "Phin Sữa Đá Size L",
      "quantity": 2,
      "price": 45000
    },
    {
      "sku": "FREEZE-TRA-XANH",
      "name": "Freeze Trà Xanh Size M",
      "quantity": 3,
      "price": 65000
    },
    {
      "sku": "BANH-MI-GA",
      "name": "Bánh Mì Gà Xé Nước Tương",
      "quantity": 1,
      "price": 35000
    }
  ],
  "signature": "e5c2b6f3a71b...hmac_sha256_hash..."
}
```

### 9.3. Kênh hỗ trợ ưu tiên dành riêng cho Chủ cửa hàng (Merchant Care)

* **Hotline hỗ trợ kỹ thuật quầy (24/7):** `1900-LUVIO-PARTNER` (1900-588-467)
* **Email Tiếp nhận yêu cầu & Đối soát:** `merchant-support@luvio.vn` / `accounting@luvio.vn`
* **Cổng Quản trị trực tuyến:** `https://merchant.luvio.vn` hoặc truy cập trực tiếp menu **"Dành cho Đối tác"** trên ứng dụng Luvio.
* **Thời gian xử lý yêu cầu thay đổi chiết khấu:** Tối đa 24 giờ làm việc.
* **Thời gian tiếp nhận sự cố quầy thanh toán:** Tối đa 15 phút.

---
*Tài liệu được ban hành chính thức bởi Ban Quản Trị Đối Tác Chiến Lược Luvio Việt Nam. Mọi quyền được bảo lưu.*
