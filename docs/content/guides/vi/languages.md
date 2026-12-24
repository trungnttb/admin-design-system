Trong code component không có chữ nào viết cứng, kể cả nhãn cho trình đọc màn hình. Bạn truyền chữ vào qua `labels` và các props như `title`.

## Nhãn có sẵn

`uiLabels` có sẵn các nhãn dùng chung bằng tiếng Việt, tiếng Anh và tiếng Nhật. Riêng `InlineEdit`, `DateRangePicker`, `PlanTable` và `hint` của `FileUpload` thì dự án tự viết, vì chữ ở đó tùy vào nội dung.

```tsx
import { uiLabels } from "@/lib/labels"

const ui = uiLabels[locale]

<DataTable labels={ui.dataTable} … />
<FilterBar labels={ui.filterBar} … />
```

Muốn đổi một nhãn thì ghi đè đúng nhãn đó, các nhãn khác giữ nguyên:

```tsx
<DataTable labels={{ ...ui.dataTable, selectRow: (code) => `Chọn đơn ${code}` }} … />
```

## Cho người dùng đổi ngôn ngữ

Dùng [Language menu](/components/top-bar) ở thanh trên. Khi ngôn ngữ đổi, nhớ cập nhật `document.documentElement.lang` để trình duyệt và trình đọc màn hình đọc đúng.

## Số và ngày

Các component nhận `locale` như `vi-VN`, `en-GB` hoặc `ja-JP`, và tự hiển thị số, ngày theo đó:

- Tiếng Việt: 186.400.000 và 22/12/2026.
- Tiếng Nhật: 186,400,000 và 2026/12/22.
- `DateInput` và `DateRangePicker` cần thêm `calendarLocale` cho phần lịch mở ra, lấy từ `react-day-picker/locale`.

Ngày luôn theo dương lịch và chữ số 0–9, kể cả với tiếng Thái, Ba Tư và Ả Rập, để người dùng gõ lại được đúng những gì đang hiện. Có test định dạng ngày và số ở 26 locale rồi parse ngược lại, so với giá trị ban đầu. Tuần trong `MonthCalendar` bắt đầu từ thứ mấy là theo thông lệ ở vùng của `locale`.

## Ngôn ngữ viết từ phải sang trái

Chưa hỗ trợ: với tiếng Ả Rập hay Do Thái, bố cục, mũi tên và panel bên cạnh vẫn theo chiều từ trái sang phải.

## Font cho tiếng Nhật

Ba font có sẵn không có chữ Nhật. Khi `lang` của trang là `ja`, `design-system.css` hiển thị chữ Nhật bằng font có trong máy: Hiragino Sans, Yu Gothic hoặc Noto Sans JP.

## Thêm ngôn ngữ khác

Tạo một object kiểu `UiLabels` trong code của dự án. TypeScript báo lỗi nếu còn thiếu nhãn nào:

```ts
import type { UiLabels } from "@/lib/labels"

export const ko: UiLabels = { … }
```
