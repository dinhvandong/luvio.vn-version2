# Luvio -- Đặc tả chức năng trang Admin tổng (Super Admin)

**Phiên bản:** 1.0\
**Ngày:** 06/11/2026\
**Trạng thái:** Đề xuất phạm vi và cấu trúc chức năng cho Admin tổng\
**Đối tượng:** Chủ nền tảng, Super Admin và đội ngũ vận hành Luvio

------------------------------------------------------------------------

## 1. Mục đích của trang Admin tổng

Trang Admin tổng là trung tâm quản trị toàn bộ nền tảng Luvio. Đây là
khu vực nội bộ, tách biệt với:

1.  **Website người tiêu dùng:** nơi khách hàng tìm cửa hàng, xem ưu
    đãi, mua sắm, theo dõi cashback và giới thiệu bạn bè.
2.  **Portal cửa hàng/doanh nghiệp:** nơi đối tác quản lý hồ sơ, cửa
    hàng, chiến dịch, ưu đãi, giao dịch và báo cáo của chính họ.
3.  **Admin tổng:** nơi đội ngũ Luvio giám sát và vận hành toàn hệ
    thống, quản lý người dùng/đối tác, kiểm duyệt, đối soát, tài chính,
    thanh toán, rủi ro và cấu hình nền tảng.

Admin tổng phải có quyền xem bức tranh tổng thể và thực hiện các thao
tác quản trị theo quyền được cấp. Không nên để một tài khoản nhân viên
có toàn bộ quyền mặc định.

## 2. Nguyên tắc thiết kế và nghiệp vụ

-   **Một nguồn dữ liệu thống nhất:** các số liệu dashboard phải lấy từ
    dữ liệu nghiệp vụ và sổ cái, không tự tính từ các con số hiển thị
    rời rạc.
-   **Minh bạch dòng tiền:** phân biệt tiền đang chờ, đã xác nhận, khả
    dụng và đã thanh toán.
-   **Không sửa/xóa lịch sử tài chính:** điều chỉnh bằng bút toán đảo
    hoặc bút toán điều chỉnh có liên kết giao dịch gốc.
-   **Phân quyền tối thiểu:** nhân viên chỉ nhìn thấy và thao tác đúng
    phạm vi công việc.
-   **Tách người lập và người duyệt:** thao tác tài chính nhạy cảm cần
    cơ chế phê duyệt độc lập theo hạn mức/chính sách.
-   **Có thể truy vết:** mọi hành động quan trọng phải lưu người thao
    tác, thời điểm, dữ liệu trước/sau, lý do và mã tham chiếu.
-   **Không coi giao dịch PENDING là tiền đã thu:** chỉ phân bổ quyền
    lợi khi nguồn tài trợ/hoa hồng đã đáp ứng điều kiện ghi nhận.
-   **Ưu tiên desktop nhưng responsive:** bảng dữ liệu lớn cần tối ưu
    cho màn hình máy tính; các thao tác xem nhanh vẫn dùng được trên
    tablet/mobile.

## 3. Cấu trúc điều hướng đề xuất

Thanh điều hướng bên trái:

1.  Tổng quan
2.  Người dùng
3.  Đối tác / Cửa hàng
4.  Chiến dịch & Ưu đãi
5.  Giao dịch & Đối soát
6.  Tài chính & Sổ cái
7.  Yêu cầu thanh toán
8.  Referral & Hoa hồng
9.  Kiểm soát rủi ro
10. Hỗ trợ & Khiếu nại
11. Đánh giá & Nội dung
12. Báo cáo
13. Nhân viên & Phân quyền
14. Nhật ký hoạt động
15. Cấu hình hệ thống

Thanh trên cùng nên có: tìm kiếm nhanh, bộ lọc thời gian/toàn hệ thống,
thông báo, trạng thái hệ thống, hồ sơ nhân viên và nút đăng xuất.

------------------------------------------------------------------------

## 4. Các phân hệ chức năng

### 4.1. Tổng quan -- Admin Dashboard

Mục tiêu: giúp Super Admin nắm được tình hình kinh doanh, nghĩa vụ tài
chính và các việc cần xử lý ngay.

**Bộ lọc chung** - Hôm nay, 7 ngày, 30 ngày, tháng này, tháng trước, tùy
chỉnh. - Lọc theo đối tác, chiến dịch, nguồn giao dịch và trạng thái. -
Hiển thị thời điểm cập nhật dữ liệu.

**Nhóm KPI kinh doanh** - Tổng GMV ghi nhận. - GMV đủ điều kiện. - Số
đơn hàng và số giao dịch hợp lệ. - Tổng click/tracking và tỷ lệ chuyển
đổi. - Số người dùng đăng ký mới, người dùng hoạt động. - Số đối tác
đang hoạt động. - Tỷ lệ khách hàng quay lại (nếu có dữ liệu).

**Nhóm KPI tài chính** - Hoa hồng đối tác gộp (C). - Khoản điều
chỉnh/khấu trừ (D). - Hoa hồng ròng thực nhận (N). - Cashback phải trả
(B). - Hoa hồng referral (R). - Chi phí biến đổi và dự phòng (V). -
Nguồn tài trợ cashback riêng (F), nếu có. - Phần còn lại trước chi phí
cố định và thuế (P). - Nghĩa vụ cashback/referral đang PENDING,
CONFIRMED, AVAILABLE và PAID. - Tổng tiền đã thu, tổng tiền đã chi và số
dư nghĩa vụ cần thanh toán.

Công thức tham chiếu: - `C = G × r` - `N = C − D` - `R = N × q` -
`P = N + F − B − R − V`

Các tỷ lệ trong tài liệu tài chính hiện là giả định minh họa; giao diện
cần ghi rõ nguồn và phiên bản chính sách, không mặc định coi đó là tỷ lệ
vận hành chính thức.

**Khu vực cảnh báo và công việc** - Giao dịch cần kiểm tra. - Đợt đối
soát có sai lệch. - Yêu cầu rút tiền chờ duyệt. - Payout thất bại. -
Risk case có mức độ nghiêm trọng cao. - Khiếu nại quá hạn. - Chiến dịch
sắp hết hạn/hết ngân sách. - Webhook hoặc import dữ liệu lỗi.

**Biểu đồ** - GMV, hoa hồng, cashback và referral theo thời gian. - Phân
bổ trạng thái giao dịch. - Top đối tác/chiến dịch theo GMV hoặc hoa
hồng. - Tỷ lệ hủy/hoàn và tỷ lệ chuyển đổi.

### 4.2. Quản lý người dùng

**Danh sách người dùng** - ID, họ tên, email, số điện thoại. - Ngày đăng
ký, lần hoạt động gần nhất. - Trạng thái xác minh. - Trạng thái tài
khoản: hoạt động, tạm khóa, khóa. - Số giao dịch, tổng GMV, cashback và
referral. - Nguồn giới thiệu (nếu có).

**Tìm kiếm và bộ lọc** - Tìm theo ID, tên, email, số điện thoại. - Lọc
theo ngày đăng ký, trạng thái, xác minh, hoạt động và dấu hiệu rủi ro.

**Chi tiết người dùng** - Thông tin hồ sơ và lịch sử xác minh. - Lịch sử
đơn hàng/giao dịch. - Cashback và referral theo từng trạng thái. - Lịch
sử yêu cầu thanh toán. - Mã/link giới thiệu và danh sách người được giới
thiệu trực tiếp. - Ticket/khiếu nại. - Lịch sử đăng nhập/phiên ở mức cần
thiết cho vận hành.

**Thao tác** - Xem, cập nhật thông tin được phép. - Khóa/mở khóa tài
khoản, bắt buộc nhập lý do. - Đánh dấu cần xác minh bổ sung. - Gắn cờ
rủi ro hoặc chuyển Risk team. - Không được tùy tiện sửa số dư trực tiếp.

### 4.3. Quản lý đối tác / cửa hàng

**Danh sách đối tác** - Mã đối tác, tên doanh nghiệp, người đại
diện/liên hệ. - Loại đối tác và thông tin hợp đồng. - Số cửa hàng, chiến
dịch đang chạy. - Tổng click, đơn hàng, GMV, hoa hồng. - Trạng thái: chờ
duyệt, hoạt động, tạm dừng, chấm dứt.

**Chi tiết đối tác** - Hồ sơ doanh nghiệp và tài liệu liên quan. - Danh
sách cửa hàng/chi nhánh. - Nhân viên và vai trò trong portal đối tác. -
Hợp đồng, mức hoa hồng, thời hạn và điều khoản. - Chiến dịch/ưu đãi đang
chạy và lịch sử. - Giao dịch, đợt đối soát, khoản phải thu/phải trả. -
API key/webhook và tình trạng tích hợp (chỉ hiển thị bí mật theo nguyên
tắc an toàn). - Ticket và lịch sử làm việc.

**Thao tác** - Duyệt/từ chối hồ sơ đối tác. - Kích hoạt/tạm dừng đối
tác. - Quản lý cửa hàng và quyền truy cập. - Ghi nhận điều khoản/hợp
đồng theo phiên bản. - Không tự ý thay đổi điều khoản đã áp dụng cho
giao dịch cũ.

### 4.4. Quản lý chiến dịch và ưu đãi

-   Danh sách chiến dịch, đối tác sở hữu, thời gian chạy.
-   Tỷ lệ cashback, cơ sở tính (GMV hay ngân sách/hoa hồng tài trợ).
-   Tỷ lệ hoa hồng đối tác và tỷ lệ referral áp dụng.
-   Ngân sách tổng, ngân sách đã sử dụng, ngân sách còn lại.
-   Giới hạn theo đơn hàng/người dùng/ngành hàng.
-   Điều kiện hợp lệ, ngoại lệ, thời gian chờ xác nhận.
-   Trạng thái nháp, chờ duyệt, đang chạy, tạm dừng, hết hạn, kết thúc.
-   Duyệt nội dung, hình ảnh, logo và quyền sử dụng thương hiệu.
-   Lưu lịch sử thay đổi và phiên bản chính sách.

**Kiểm soát bắt buộc:** trước khi bật chiến dịch phải kiểm tra nguồn tài
trợ và ngân sách. Hệ thống cảnh báo nếu tổng nghĩa vụ dự kiến vượt ngân
sách hoặc nguồn tiền hợp lệ.

### 4.5. Giao dịch & Đối soát

Đây là phân hệ vận hành quan trọng, quản lý giao dịch từ lúc tracking
đến khi xác nhận hoặc đảo.

**Danh sách giao dịch** - Mã giao dịch Luvio, mã đơn đối tác,
click/tracking ID. - Người mua, đối tác, chiến dịch. - GMV, hoa hồng
gộp, khoản điều chỉnh, hoa hồng ròng. - Cashback, referral dự kiến. -
Ngày phát sinh, ngày đối tác cập nhật. - Trạng thái và nguồn dữ liệu.

**Bộ lọc** - PENDING, CONFIRMED, REJECTED, CANCELLED, RETURNED,
REVERSED, NEEDS_REVIEW, DISPUTED. - Đối tác, chiến dịch, khoảng thời
gian, giá trị và nguồn tracking.

**Chi tiết giao dịch** - Dữ liệu tracking ban đầu. - Payload hoặc file
đối tác gửi về. - Lịch sử trạng thái và lý do thay đổi. - Công thức tính
cashback/referral đã áp dụng. - Các bút toán ledger liên quan. - Kết quả
kiểm tra trùng lặp/rủi ro. - Chứng từ và trao đổi khiếu nại (nếu có).

**Thao tác** - Xác nhận, từ chối hoặc chuyển kiểm tra thủ công. - Đánh
dấu hủy/hoàn/chargeback. - Tạo bút toán đảo liên kết giao dịch gốc. -
Import file đối soát. - Xem các bản ghi không khớp và xử lý theo hàng
đợi. - Xuất dữ liệu theo bộ lọc.

**Đối soát ba bên** 1. Dữ liệu đơn hàng từ đối tác/mạng affiliate. 2. Sổ
cái giao dịch và nghĩa vụ nội bộ Luvio. 3. Sao kê/chứng từ thanh toán
thực tế.

Cần hiển thị số bản ghi khớp, thiếu, trùng, sai giá trị và chênh lệch
tổng tiền. Không xóa giao dịch đã ghi nhận để xử lý sai lệch.

### 4.6. Tài chính & Sổ cái

**Dashboard tài chính** - Tiền hoa hồng đối tác đã phát sinh, đã xác
nhận và đã thu. - Cashback/referral đang chờ, đã xác nhận, khả dụng và
đã trả. - Khoản dự phòng và chi phí biến đổi. - Phần còn lại của nền
tảng theo kỳ. - Nghĩa vụ phải trả và tình hình thanh khoản.

**Sổ cái (Ledger)** - Danh sách bút toán bất biến. - Mỗi bút toán có
transaction_id, order_id, user_id, beneficiary_id, source_type, amount,
currency, status, created_at, confirmed_at, payout_id, reversal_of và
idempotency_key. - Bộ lọc theo loại tiền, nguồn, trạng thái, người
hưởng, giao dịch và thời gian. - Xem bút toán gốc, bút toán đảo và bút
toán điều chỉnh. - Xuất báo cáo và đối chiếu tổng.

**Nguyên tắc** - Không chỉnh sửa trực tiếp số dư. - Không xóa bút toán
đã ghi sổ. - Mọi điều chỉnh cần lý do, người tạo, người duyệt và audit
log. - Tiền PENDING không được tính là tiền khả dụng để rút. - Phân biệt
doanh thu Luvio, tiền tài trợ cashback và tiền thuộc người dùng.

### 4.7. Yêu cầu thanh toán / Payout

**Danh sách yêu cầu** - Mã yêu cầu, người nhận, số tiền, phương thức. -
Thông tin tài khoản nhận đã che bớt. - Số dư khả dụng tại thời điểm yêu
cầu. - Phí, thuế/khấu trừ nếu áp dụng. - Trạng thái: chờ duyệt, đang xử
lý, thành công, thất bại, từ chối, hủy. - Mã tham chiếu nhà cung cấp và
thời gian xử lý.

**Quy trình** 1. Kiểm tra số dư AVAILABLE và ngưỡng tối thiểu. 2. Kiểm
tra xác minh danh tính/tài khoản nhận theo chính sách. 3. Kiểm tra trùng
lặp, dấu hiệu gian lận và yêu cầu đang xử lý. 4. Nhân viên có quyền
lập/đề xuất. 5. Người có quyền độc lập phê duyệt. 6. Gửi lệnh qua phương
thức/nhà cung cấp được hỗ trợ. 7. Nhận kết quả, cập nhật trạng thái và
đối chiếu mã tham chiếu. 8. Ghi ledger và audit log.

**Thao tác** - Duyệt/từ chối có lý do. - Đánh dấu cần bổ sung thông
tin. - Thử lại giao dịch lỗi theo cơ chế chống thanh toán trùng. - Xem
lịch sử payout của người nhận. - Xuất danh sách chi trả.

Không triển khai chức năng ví điện tử hoặc trung gian thanh toán nếu
chưa đáp ứng yêu cầu pháp lý/giấy phép tương ứng.

### 4.8. Referral & Hoa hồng giới thiệu

-   Danh sách mã/link giới thiệu và người giới thiệu.
-   Người được giới thiệu trực tiếp.
-   Attribution source, thời điểm gán và bằng chứng.
-   Giao dịch đủ điều kiện của người được giới thiệu.
-   Hoa hồng tính trên cơ sở nào, tỷ lệ nào và phiên bản chính sách nào.
-   Tổng hoa hồng PENDING, CONFIRMED, AVAILABLE, PAID, REVERSED,
    REJECTED.
-   Trường hợp tự giới thiệu, nhiều mã, tranh chấp attribution.
-   Công cụ tra cứu và xử lý khiếu nại referral.

**Phạm vi MVP:** chỉ hỗ trợ giới thiệu trực tiếp một cấp. Không phát
sinh hoa hồng chỉ vì đăng ký hoặc tuyển thêm người; phải có giao dịch
tiêu dùng hợp lệ. Lifetime là quyền lợi có điều kiện, không phải thu
nhập đảm bảo.

### 4.9. Kiểm soát rủi ro và chống gian lận

**Danh sách Risk Cases** - Mã case, đối tượng liên quan, mức độ rủi
ro. - Loại tín hiệu: tự giới thiệu, tài khoản trùng, thiết bị/phương
thức thanh toán bất thường, đơn trùng, click bất thường, coupon abuse,
tracking bất thường. - Giao dịch và số tiền liên quan. - Trạng thái:
mới, đang điều tra, chờ bổ sung, đã xử lý, đóng. - Người phụ trách và
thời hạn xử lý.

**Công cụ** - Gom nhóm tài khoản/giao dịch có tín hiệu liên quan. - Tạm
giữ cashback/referral hoặc payout khi có căn cứ. - Yêu cầu xác minh bổ
sung. - Ghi nhận bằng chứng, kết luận và lý do. - Chuyển khiếu nại sang
bộ phận phù hợp.

Không kết luận gian lận chỉ từ một tín hiệu đơn lẻ như IP hoặc thiết bị.
Cần có cơ chế rà soát và khiếu nại.

### 4.10. Hỗ trợ & Khiếu nại

-   Danh sách ticket từ người dùng và đối tác.
-   Mã ticket, người gửi, nhóm vấn đề, mức độ ưu tiên.
-   Liên kết tới user, partner, order, transaction hoặc payout.
-   Trạng thái mới, đang xử lý, chờ phản hồi, đã giải quyết, đóng.
-   Người phụ trách, SLA và lịch sử trao đổi.
-   Ghi chú nội bộ tách biệt nội dung gửi khách hàng.
-   Mẫu phản hồi và phân loại lý do.

Các nhóm khiếu nại: không ghi nhận đơn, cashback sai, đơn bị từ chối,
hoàn hàng, referral không được ghi nhận, payout chậm/thất bại, tài khoản
bị khóa.

### 4.11. Đánh giá, nội dung và kiểm duyệt

-   Duyệt/từ chối đánh giá trước khi hiển thị công khai nếu quy trình
    yêu cầu.
-   Quản lý nội dung cửa hàng, ưu đãi, banner, danh mục và FAQ.
-   Kiểm tra nội dung vi phạm, spam hoặc thông tin gây hiểu nhầm.
-   Lưu người duyệt, thời gian, lý do và lịch sử thay đổi.
-   Xóa/ẩn nội dung phải có quyền và lý do; giữ dấu vết kiểm toán.

### 4.12. Báo cáo

**Báo cáo kinh doanh** - GMV, đơn hàng, click, conversion, khách hàng
mới/quay lại. - Hiệu quả theo đối tác, cửa hàng, ngành hàng và chiến
dịch.

**Báo cáo tài chính** - Hoa hồng gộp/ròng, cashback, referral, chi phí
biến đổi, phần còn lại. - Nghĩa vụ phải trả theo trạng thái. - Tiền đã
thu, tiền đã chi, payout thành công/thất bại.

**Báo cáo vận hành** - Thời gian đối soát, tỷ lệ giao dịch cần review. -
Tỷ lệ hủy/hoàn/từ chối. - Thời gian xử lý ticket và khiếu nại.

**Báo cáo rủi ro** - Tỷ lệ gian lận, số tiền bị giữ/đảo, risk case theo
loại. - Payout thất bại và giao dịch trùng.

Cho phép lọc theo kỳ, xuất CSV/XLSX và ghi nhận người xuất. Chỉ người có
quyền mới được xem dữ liệu tài chính hoặc dữ liệu cá nhân chi tiết.

### 4.13. Nhân viên, vai trò và phân quyền

Đề xuất các vai trò:

  -----------------------------------------------------------------------
  Vai trò                             Phạm vi chính
  ----------------------------------- -----------------------------------
  Super Admin                         Toàn quyền cấu hình và giám sát;
                                      quản lý vai trò cấp cao

  Admin vận hành                      Người dùng, đối tác, chiến dịch và
                                      giao dịch theo quyền

  Finance                             Sổ cái, đối soát tài chính, payout
                                      và báo cáo tài chính

  Risk/Fraud                          Risk case, kiểm tra giao dịch, tạm
                                      giữ theo quyền

  CSKH                                Ticket, khiếu nại và tra cứu dữ
                                      liệu giới hạn

  Marketing                           Nội dung, banner, chiến dịch và ưu
                                      đãi

  Partner Manager                     Hồ sơ đối tác, cửa hàng, hợp đồng
                                      và hỗ trợ đối tác

  Auditor/Read-only                   Chỉ xem báo cáo, lịch sử và audit
                                      log
  -----------------------------------------------------------------------

**Quyền cần cấu hình riêng** - View / Create / Edit / Approve / Reject /
Export / Suspend / Configure. - Phạm vi dữ liệu: toàn hệ thống hoặc nhóm
đối tác được giao. - Hạn mức phê duyệt tài chính. - Quyền xem/che dữ
liệu cá nhân. - Thời hạn và trạng thái tài khoản nhân viên.

Không cấp quyền Super Admin cho tài khoản dùng hằng ngày nếu không cần
thiết.

### 4.14. Nhật ký hoạt động (Audit Log)

Ghi nhận tối thiểu: - Đăng nhập/đăng xuất và thay đổi quyền. -
Tạo/sửa/khóa tài khoản người dùng hoặc đối tác. - Duyệt chiến dịch và
thay đổi chính sách. - Thay đổi trạng thái giao dịch. - Tạo/duyệt/từ
chối payout. - Điều chỉnh hoặc đảo bút toán. - Thay đổi cấu hình hệ
thống và tích hợp.

Thông tin log: - Actor ID và vai trò. - Hành động, đối tượng và ID đối
tượng. - Giá trị trước/sau khi thay đổi (che dữ liệu nhạy cảm). - Lý do,
thời gian, IP/session hoặc correlation ID khi phù hợp. - Kết quả thành
công/thất bại.

Audit log phải có khả năng tìm kiếm, lọc và xuất; nhân viên thông thường
không được sửa/xóa log.

### 4.15. Cấu hình hệ thống

-   Cấu hình trạng thái và tham số vận hành.
-   Chính sách cashback/referral có versioning và ngày hiệu lực.
-   Ngưỡng rút tiền, phí và lịch xử lý.
-   Thời gian chờ xác nhận/giữ an toàn.
-   Danh mục, ngành hàng, loại ticket và lý do từ chối.
-   Cấu hình thông báo email/SMS/push theo nhà cung cấp.
-   Cấu hình webhook/API, trạng thái kết nối và nhật ký lỗi.
-   Cấu hình bảo mật, phiên đăng nhập và chính sách mật khẩu.
-   Bật/tắt tính năng theo môi trường hoặc giai đoạn triển khai.

Thay đổi cấu hình ảnh hưởng đến tiền hoặc quyền lợi phải có xác nhận,
phiên bản, ngày hiệu lực và audit log. Tránh áp dụng hồi tố bất lợi cho
giao dịch đã chốt nếu không có căn cứ phù hợp.

------------------------------------------------------------------------

## 5. Quy trình nghiệp vụ quan trọng

### 5.1. Từ giao dịch đến cashback/referral

1.  Nhận giao dịch từ đối tác hoặc nguồn tracking.
2.  Kiểm tra mã đơn, click ID, đối tác, chiến dịch và chống ghi trùng.
3.  Ghi nhận giao dịch ở trạng thái PENDING.
4.  Đối soát trạng thái hoàn tất/hủy/hoàn hàng từ đối tác.
5.  Xác nhận nguồn hoa hồng/tài trợ đủ điều kiện.
6.  Tính cashback và referral theo phiên bản chính sách.
7.  Chuyển quyền lợi sang AVAILABLE khi hết thời gian giữ và qua kiểm
    tra rủi ro.
8.  Lưu đầy đủ ledger entry và lịch sử trạng thái.

### 5.2. Vòng đời trạng thái giao dịch

  Trạng thái     Ý nghĩa
  -------------- ----------------------------------
  PENDING        Chờ đối tác xác nhận
  CONFIRMED      Đã xác nhận đủ điều kiện
  REJECTED       Không đủ điều kiện, cần có lý do
  CANCELLED      Đơn bị hủy
  RETURNED       Đơn hoàn toàn bộ/một phần
  REVERSED       Giao dịch đã ghi nhận bị đảo
  NEEDS_REVIEW   Cần kiểm tra thủ công
  DISPUTED       Đang tranh chấp

### 5.3. Vòng đời cashback/hoa hồng

  Trạng thái   Ý nghĩa
  ------------ --------------------------------------------
  PENDING      Dự kiến, chưa đủ điều kiện
  CONFIRMED    Đã xác nhận theo điều khoản
  AVAILABLE    Đủ điều kiện yêu cầu thanh toán/đổi thưởng
  PROCESSING   Đang xử lý
  PAID         Đã thanh toán và đối soát
  REJECTED     Không đủ điều kiện
  REVERSED     Bị đảo do hủy/hoàn trả/điều chỉnh
  ON_HOLD      Tạm giữ để kiểm tra rủi ro/tranh chấp

------------------------------------------------------------------------

## 6. Yêu cầu giao diện (UI/UX)

-   Giữ nhận diện Luvio: nền sáng, xanh dương chủ đạo, cam làm điểm
    nhấn; khu vực cảnh báo dùng màu trạng thái nhất quán.
-   Admin có nhận diện riêng, nghiêm túc và thiên về dữ liệu; không sử
    dụng bố cục website mua sắm của khách hàng.
-   Sidebar có thể thu gọn; nhóm chức năng rõ ràng.
-   Dashboard dùng KPI cards, biểu đồ, bảng công việc cần xử lý.
-   Bảng dữ liệu có tìm kiếm, lọc, sắp xếp, phân trang, chọn cột và xuất
    file.
-   Trang chi tiết dùng tab để phân tách thông tin, lịch sử, chứng từ và
    thao tác.
-   Thao tác nguy hiểm phải có hộp thoại xác nhận và yêu cầu lý do.
-   Hiển thị loading, empty, error, success và retry.
-   Có cảnh báo khi dữ liệu đang tải hoặc chưa đồng bộ mới nhất.
-   Ẩn/che email, số điện thoại, tài khoản nhận tiền và dữ liệu nhạy cảm
    theo vai trò.

## 7. Yêu cầu bảo mật và kiểm soát

-   Xác thực nhân viên riêng; hỗ trợ MFA cho Super Admin và vai trò tài
    chính.
-   RBAC được kiểm tra ở backend/API, không chỉ ẩn nút trên giao diện.
-   Phiên đăng nhập có thời hạn, thu hồi phiên và giới hạn đăng nhập.
-   Xác minh lại danh tính cho thao tác nhạy cảm.
-   Cơ chế maker-checker: người tạo yêu cầu tài chính không phải người
    duy nhất duyệt.
-   Idempotency key và khóa xử lý để ngăn payout/giao dịch trùng.
-   Audit log cho mọi hành động quan trọng.
-   Giới hạn xuất dữ liệu và ghi log hoạt động export.
-   Không hiển thị secret, token hoặc thông tin xác thực đầy đủ.
-   Sao lưu, giám sát, cảnh báo lỗi và quy trình khôi phục.

## 8. Phạm vi triển khai đề xuất

### Giai đoạn 1 -- Admin MVP (ưu tiên bắt buộc)

1.  Đăng nhập Admin và phân quyền cơ bản.
2.  Dashboard tổng quan.
3.  Quản lý người dùng.
4.  Quản lý đối tác và chiến dịch ở mức cơ bản.
5.  Danh sách/chi tiết giao dịch và hàng đợi đối soát.
6.  Quản lý cashback/referral và xem sổ cái.
7.  Hàng đợi payout và quy trình duyệt.
8.  Audit log.
9.  Báo cáo cơ bản.
10. Đánh giá/nội dung ở mức kiểm duyệt cần thiết.

### Giai đoạn 2 -- Vận hành nâng cao

1.  Đối soát ba bên và import file có báo cáo sai lệch.
2.  Risk cases và công cụ chống gian lận.
3.  Ticket/khiếu nại và SLA.
4.  Phân quyền chi tiết, hạn mức và maker-checker.
5.  Quản lý hợp đồng, chứng từ và báo cáo đối tác.
6.  Cấu hình chính sách có versioning.

### Giai đoạn 3 -- Mở rộng

1.  Tích hợp payout tự động với nhà cung cấp phù hợp.
2.  Webhook/API monitoring và hàng đợi lỗi.
3.  Phân tích cohort, retention và hiệu quả chiến dịch nâng cao.
4.  Cảnh báo bất thường tự động.
5.  Báo cáo tài chính nâng cao và tích hợp kế toán nếu cần.

------------------------------------------------------------------------

## 9. Những phần đã có trong source code hiện tại và phần cần mở rộng

Qua cấu trúc source code được cung cấp, dự án hiện đã có một giao diện
Admin (`AdminDashboardMFE`) với các nhóm chức năng/luồng sau:

-   Dashboard và một số chỉ số tài chính.
-   Hàng đợi đối soát giao dịch.
-   Duyệt yêu cầu rút tiền.
-   Quản lý/duyệt đánh giá.
-   Khu vực người dùng/tài khoản thử nghiệm.
-   Nhật ký audit/rủi ro.
-   Liên kết tới mô hình dòng tiền và đối soát ba bên.

Đây là nền tảng ban đầu, chưa đồng nghĩa toàn bộ chức năng đã hoàn thiện
hoặc đã có kiểm soát bảo mật đầy đủ.

**Các phần nên bổ sung hoặc làm rõ khi phát triển Admin tổng:** - Quản
lý đối tác/cửa hàng đầy đủ, bao gồm hồ sơ, hợp đồng, nhân viên và tích
hợp. - Quản lý chiến dịch/ưu đãi, ngân sách và versioning. - Trang sổ
cái chuyên biệt với truy vết bút toán gốc/đảo. - Quy trình payout
maker-checker và đối soát nhà cung cấp. - Referral attribution và tra
cứu hoa hồng chi tiết. - Risk case management có bằng chứng, người phụ
trách và khiếu nại. - Trung tâm ticket hỗ trợ. - Quản lý nhân viên, vai
trò, quyền và hạn mức. - Cấu hình hệ thống và báo cáo xuất dữ liệu có
kiểm soát.

Cần kiểm tra API/backend thực tế trước khi đánh dấu một chức năng là đã
vận hành hoàn chỉnh.

------------------------------------------------------------------------

## 10. Tiêu chí nghiệm thu chính

-   Nhân viên chỉ truy cập được chức năng và dữ liệu đúng quyền.
-   Super Admin xem được tổng quan toàn hệ thống.
-   Bộ lọc và KPI dùng cùng quy tắc tính, có thể truy ngược về dữ liệu
    nguồn.
-   Giao dịch trùng không tạo cashback/referral trùng.
-   Giao dịch hủy/hoàn tạo điều chỉnh hoặc bút toán đảo đúng, không xóa
    lịch sử.
-   Không thể chuyển khoản PENDING sang AVAILABLE nếu chưa đủ điều kiện.
-   Payout không vượt số dư khả dụng và không thể xử lý hai lần.
-   Người tạo thao tác tài chính không thể tự phê duyệt nếu chính sách
    yêu cầu maker-checker.
-   Mọi thao tác quản trị nhạy cảm có lý do và audit log.
-   Dữ liệu tài chính và dữ liệu cá nhân được che/giới hạn theo vai trò.
-   Báo cáo có thể lọc theo thời gian và đối soát được với ledger.

------------------------------------------------------------------------

## 11. Các quyết định cần chốt trước khi thiết kế chi tiết

1.  Admin tổng chỉ dành cho Super Admin hay có nhiều nhóm nhân viên cùng
    đăng nhập?
2.  Có cần quy trình hai cấp duyệt cho mọi khoản payout hay chỉ từ một
    hạn mức nhất định?
3.  Nguồn dữ liệu giao dịch ban đầu là API/webhook, file import hay kết
    hợp?
4.  Luvio trực tiếp chi trả hay sử dụng nhà cung cấp thanh toán bên
    ngoài?
5.  Những vai trò nào được phép khóa người dùng, tạm giữ cashback và
    điều chỉnh ledger?
6.  Các tỷ lệ cashback/referral và công thức tài chính nào đã được chốt
    chính thức?
7.  Các báo cáo nào cần xuất CSV/XLSX và vai trò nào được phép xuất?

**Ghi chú:** Tài liệu này là đặc tả chức năng đề xuất cho Admin tổng,
được xây dựng từ mô tả tổng thể Luvio, mô hình dòng tiền Cashback &
Lifetime Referral và cấu trúc Admin hiện có trong source code. Những nội
dung chưa được xác nhận về hợp đồng, pháp lý, nhà cung cấp thanh toán và
chính sách kinh doanh cần được chốt trước khi triển khai thật.
