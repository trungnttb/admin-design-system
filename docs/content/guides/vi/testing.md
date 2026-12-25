Component nào cũng có `data-testid`, các phần bên trong có id ghép từ tên đó. Test tìm phần tử bằng id chứ không bằng chữ trên màn hình, nên đổi ngôn ngữ thì test vẫn chạy.

## Quy tắc đặt tên

| Phần tử | Tên | Ví dụ |
| --- | --- | --- |
| Component | tên của component | `data-table` |
| Component đã đặt tên riêng | tên bạn truyền vào | `<DataTable data-testid="orders">` thành `orders` |
| Một phần bên trong | `data-testid` của component, rồi tên phần | `orders-pagination`, `orders-empty`, `confirm-dialog-confirm`, `form-dialog-submit` |
| Phần lặp lại nhiều lần | `data-testid` của component, tên phần, rồi id của bản ghi | `orders-row-PO-1042`, `orders-cell-PO-1042-amount` |
| Ô nhập trong form | `field-` và tên ô trong form | `field-name`, `field-name-error` |
| Mục trong menu | `app-shell-nav-` và địa chỉ trang | `app-shell-nav-purchase-orders` |
| Mục có menu con | `app-shell-nav-group-` và địa chỉ trang | `app-shell-nav-group-payments` |

Id lấy từ dữ liệu, không lấy từ nhãn hiển thị. Ký tự nào không phải chữ, số, `_` hoặc `.` thì đổi thành `-`.

## Đặt tên khi một trang có hai component giống nhau

Trang có hai bảng thì sẽ có hai phần tử cùng tên `data-table`. Hãy đặt tên riêng cho từng bảng:

```tsx
<DataTable data-testid="orders" label="Đơn mua hàng" {...table} />
<Button data-testid="order-add">Tạo đơn</Button>
```

Nút, ô nhập và link do dự án tự viết cũng cần có `data-testid`, đặt theo dạng đối tượng rồi đến thao tác: `order-add`, `orders-export`. Trong `renderLink`, hãy truyền tiếp mọi props nhận được, vì `data-testid` nằm trong đó.

## Ví dụ với Playwright

```ts
await page.getByTestId("orders-select-PO-1042").check()
await page.getByTestId("orders-approve-selected").click()
await expect(page.getByTestId("toast-success")).toBeVisible()
await expect(page.getByTestId("orders-row-PO-1042")).toHaveCount(0)
```

Ngày trong lịch của `DateInput` và `DateRangePicker` không có `data-testid`, hãy tìm bằng `[data-day="2026-12-22"] button`.

Trong test, kiểm tra trạng thái qua thuộc tính ARIA:

- `aria-checked`: checkbox, switch và mục trong danh sách.
- `aria-pressed`: lựa chọn trong `SegmentedControl`.
- `aria-expanded`: đang mở. `aria-invalid`: đang lỗi.

Select đã đóng có thể vẫn giữ danh sách trong DOM nhưng ẩn đi. Hãy dùng `not.toBeVisible()`, đừng dùng `toHaveCount(0)`.

## Accessibility

Các component được viết theo WCAG 2.2 mức AA và các mẫu trong WAI-ARIA Authoring Practices. Trước khi merge một thay đổi, axe được chạy trên gallery, các màn hình mẫu và mọi trang của site này. Độ tương phản được đo ở mọi gam màu: chữ 4,5:1, viền ô nhập 3:1. Chế độ tương phản cao của Windows cũng được kiểm tra.

Đây không phải chứng nhận: chưa có ai audit accessibility cho bộ này, và công cụ tự động chỉ tìm được một phần lỗi.

Phần dự án phải tự lo:

- Mỗi trang có đúng một `h1`, các cấp tiêu đề đi lần lượt, sau `h2` là `h3` chứ không phải `h4`.
- Bảng, biểu đồ và nút chỉ có icon đều phải có tên cho trình đọc màn hình (accessible name). Phần lớn trường hợp thiếu thì TypeScript sẽ báo lỗi.
- `lang` trên thẻ `<html>` đổi theo ngôn ngữ đang hiển thị.
- Thông báo lỗi nói rõ cần nhập gì.
- Thử các luồng thao tác chính hai lần: một lần chỉ dùng bàn phím, một lần dùng trình đọc màn hình, ví dụ VoiceOver trên Mac, NVDA trên Windows. Không công cụ nào kiểm tra thay được việc này.
