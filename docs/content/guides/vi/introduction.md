Đây là bộ nền để làm các trang quản trị như ERP, nhân sự hay báo cáo. Mỗi dự án có màu riêng, còn bố cục, trạng thái và cách dùng thì giống nhau. Ai đã quen một app thì dùng được ngay app khác.

## Có gì trong này

- **Màu và giao diện**: sáng, tối, 8 gam màu có sẵn, một gam cho màu thương hiệu của dự án, và hai kiểu giao diện là Mặc định và macOS. Người dùng tự chỉnh bằng [Theme Customizer](/components/appearance).
- **Component**: 48 nhóm, từ khung trang, bảng, form đến biểu đồ. Xem [danh sách đầy đủ](/components).
- **Bộ nhãn tiếng Việt, tiếng Anh và tiếng Nhật** (`uiLabels`) để truyền vào component. Xem [Nhiều ngôn ngữ](/docs/languages).
- **32 màn hình mẫu** trong thư mục `screens/` của repo: chọn màn hình gần với thứ bạn cần nhất rồi chép sang dự án.
- **Một app hoàn chỉnh**: [ERP Admin](/examples/erp/) có đơn mua hàng, nhà cung cấp, tồn kho và ca làm, chạy trên dữ liệu mẫu. Mã nguồn nằm trong `examples/erp/`.

## Cách hoạt động

Design system này là một shadcn registry, không phải package npm. Lệnh cài chép mã nguồn vào dự án, nên dự án đọc được toàn bộ code và không phụ thuộc vào server nào khi chạy.

Các file đã chép không nên sửa trực tiếp, vì lần cập nhật sau sẽ ghi đè lên. Cần khác đi một chút thì truyền `className`. Cần khác nhiều thì viết một component riêng của dự án, bọc bên ngoài component đã cài.

## Cần biết trước khi chọn

- Dành cho app chạy ở trình duyệt, ví dụ dùng Vite. Các component cũng render được trên server và có test cho việc này, nhưng chưa ai dùng thử với App Router của Next.js. Nếu dùng ở đó, hãy gọi component từ file có `"use client"` ở đầu.
- Chỉ hỗ trợ ngôn ngữ viết từ trái sang phải.
- Các select có tìm kiếm nhận toàn bộ option một lần rồi tìm ngay trong trình duyệt. Vài trăm option thì nhanh; 5.000 option thì mỗi lần gõ phải chờ gần một giây. Hiện chưa có select tìm kiếm phía server. `DataTable` thì phân trang trên server được.
- Kiểm tra tự động chỉ chạy trên Chrome, chưa chạy trên Safari, Firefox và trình đọc màn hình.

## Nên chọn component nào

| Việc cần làm | Dùng |
| --- | --- |
| Danh sách để xử lý | [Filters](/components/filters) phía trên [Data table](/components/data-table) |
| Xem nhanh một dòng | [Detail panel](/components/detail-panel) |
| Một bản ghi | [Page header](/components/page-header), [Steps](/components/steps), [Activity timeline](/components/activity-timeline) |
| Nhập dữ liệu | [Form](/components/form); tối đa khoảng 10 ô thì [Form dialog](/components/form-dialog) |
| Số liệu | [Stat card](/components/stat-card) rồi đến [Charts](/components/charts) |
| Báo kết quả vừa làm | [Toast](/components/feedback) |
| Hỏi lại trước thao tác không hoàn tác được | [Confirm dialog](/components/confirm-dialog) |
| Mail, hội thoại | [Split view](/components/split-view) và [Chat](/components/chat) |

Chữ trong các ví dụ luôn là tiếng Việt, dù bạn xem trang này bằng ngôn ngữ nào, vì đó là dữ liệu mẫu.
