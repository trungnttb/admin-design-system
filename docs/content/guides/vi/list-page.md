Phần lớn trang quản trị là danh sách: lọc, sắp xếp, xử lý nhiều dòng, xem nhanh một dòng. Ví dụ ở trên có đủ các phần đó và là một file, chép về đổi dữ liệu là dùng được. Ngoài `starter`, ví dụ này cần cài thêm `detail-panel`, `inline-edit` và gói `react-router`, và app phải được bọc trong router.

## Thứ tự các phần

1. `PageHeader`: tiêu đề, số lượng, một nút chính.
2. `StatCard`: hai đến bốn con số cần chú ý, nếu có.
3. `FilterBar`, rồi `DataTable`.
4. Biểu đồ, nếu có, đặt sau bảng. Trang tổng quan thì ngược lại: biểu đồ trước, bảng sau.

`DetailPanel` đặt ở đâu trong JSX cũng được, ví dụ ở cuối cho dễ đọc. Nó tự nằm ở cạnh phải màn hình, không cần chừa chỗ trong bố cục.

## State nằm ở đâu

- **Trên URL**: từ khóa, bộ lọc, cách sắp xếp, số trang. Cập nhật URL bằng `replace`, để mỗi ký tự gõ vào không thêm một mục vào lịch sử trình duyệt. Đổi bộ lọc thì về trang 1.
- **Trong trang**: các dòng đang chọn và panel đang mở.
- **Trong trình duyệt**: các cột đang ẩn. `useHiddenColumns` tự lưu, chỉ cần đưa cho nó một khóa riêng của bảng.

Khi server sắp xếp và phân trang, gọi lại server mỗi khi URL đổi: cho effect phụ thuộc vào `params.toString()`. Nếu phụ thuộc vào một object tạo trong lúc render thì lần render nào cũng gọi server, vì object đó luôn là object mới. Cách truyền `total` và báo lỗi có trong [Data table](/components/data-table).

## Bốn lý do bảng không có dòng nào

`DataTable` chỉ có một prop `empty`, nên trang tự chọn nội dung cho đúng lý do:

| Tình huống | Hiện gì |
| --- | --- |
| Đang tải | Đặt `loading`, bảng tự hiện các dòng xám |
| Tải lỗi | `ErrorState` với nút thử lại |
| Chưa có dữ liệu | `EmptyState` nói cách tạo bản ghi đầu tiên |
| Lọc không ra | `EmptyState` với nút xóa bộ lọc |

## Dễ làm sai

- Ô chọn ở đầu bảng chỉ chọn các dòng của trang đang xem. Người dùng có thể chọn dòng rồi mới đổi bộ lọc, nên chỉ xử lý những dòng đã chọn mà vẫn khớp bộ lọc.
- Khi đóng panel, chỉ đổi `open` thành `false`, vẫn giữ bản ghi trong state. Nếu bỏ bản ghi khỏi state ngay, panel bị trống trong lúc đang trượt ra.
- `DataTable` đã có viền và nền, không bọc thêm `Card`.
