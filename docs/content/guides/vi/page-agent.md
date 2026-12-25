Khi AI thao tác trên một web app, nó thường đọc cả trang, bấm một chỗ, rồi đọc lại cả trang. `page-agent` cho nó cách ngắn hơn: một danh sách tên các nút và ô nhập, cộng một lệnh làm được nhiều bước. AI vẫn dùng đúng những nút và ô mà người dùng bấm, nên app vẫn kiểm tra dữ liệu và báo lỗi như bình thường.

Phần này còn mới và nhỏ. Nên thử ở app nội bộ trước.

## Cài đặt

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/page-agent.json --overwrite
```

Lệnh này thêm một file `src/lib/page-agent.ts`, không cài thêm package nào. Gọi `offerPageAgent` một lần ở layout gốc của app:

```ts
import { useEffect } from "react"

import { createPageAgent, offerPageAgent } from "@/lib/page-agent"

export function usePageAgent() {
  useEffect(() => offerPageAgent(createPageAgent({ allow: ({ reason }) => window.confirm(`Cho phép AI làm bước này: ${reason}?`) })), [])
}
```

`offerPageAgent` dùng [WebMCP](https://github.com/webmachinelearning/webmcp), một đề xuất chuẩn để trang web khai báo tool cho AI của trình duyệt. Trình duyệt chưa hỗ trợ thì không có gì xảy ra. Nếu bạn tự làm trợ lý AI, gọi thẳng `look`, `read` và `act` của `createPageAgent()`.

## AI nhận được gì

| Công cụ | Làm gì |
| --- | --- |
| `page_look` | Liệt kê các nút, ô nhập kèm tên và giá trị, các dòng của bảng và thông báo |
| `page_read` | Đọc chữ trên trang, hoặc trong dialog đang mở |
| `page_act` | Làm lần lượt nhiều bước, gặp bước lỗi thì dừng, rồi trả về những gì đã thay đổi |

Chỉ một lệnh là điền xong form và gửi đi:

```json
{ "steps": [
  { "id": "field-vendor", "value": "Thép Minh Khoa" },
  { "id": "field-department", "value": "production" },
  { "id": "order-form-submit" }
] }
```

`id` chính là `data-testid` ở trang [Automation test](/docs/testing). Trang nào viết được automation test thì AI cũng dùng được.

## Bước phải hỏi người dùng

Với nút quan trọng, thêm `data-agent-confirm` và ghi vào đó nút này làm gì. Nếu để giá trị rỗng, chữ trên nút được dùng làm mô tả:

```tsx
<Button data-testid="orders-approve-selected" data-agent-confirm="">Duyệt 3 đơn</Button>
```

- Nút xác nhận của `ConfirmDialog` đã được đánh dấu sẵn.
- Nếu không truyền `allow` cho `createPageAgent`, AI không bấm được nút nào có `data-agent-confirm`.
- Hãy hỏi bằng thứ nằm ngoài trang, như `window.confirm`. Nếu hỏi bằng dialog trong trang, AI có thể tự bấm nút đồng ý.
- `data-agent-secret` không cho AI đọc hay điền giá trị đó. Mật khẩu, số thẻ, mã dùng một lần và số tiền trong `SecretValue` đã được đánh dấu sẵn.
- `data-agent-hidden` bỏ hẳn một phần của trang, AI không thấy phần đó.

Các thuộc tính này chỉ có tác dụng với AI đi qua ba công cụ trên. AI điều khiển được cả trình duyệt thì vẫn bấm được mọi nút. Vì vậy server vẫn phải kiểm tra quyền ở từng request, như với người dùng.

## Kết quả đo

Đo hai việc trên [ERP mẫu](https://github.com/trungnttb/admin-design-system/tree/main/examples/erp), mỗi cách chạy ba lượt, dùng Claude Sonnet qua Claude Code CLI ngày 25/12/2026. Số trong bảng là trung vị. Cả 12 lượt đều làm đúng, kiểm tra bằng cách đọc lại dữ liệu trên trang.

| Việc | Cách làm | Số lần gọi | Token | Giây | Chi phí |
| --- | --- | --- | --- | --- | --- |
| Điền và gửi một đơn | Công cụ trình duyệt | 11 | 207.600 | 24,2 | 0,141 USD |
| Điền và gửi một đơn | `page-agent` | 2 | 14.331 | 7,5 | 0,021 USD |
| Duyệt 2 trong 24 đơn | Công cụ trình duyệt | 5 | 79.443 | 12,3 | 0,093 USD |
| Duyệt 2 trong 24 đơn | `page-agent` | 3 | 22.724 | 7,4 | 0,027 USD |

Công cụ trình duyệt ở đây là loại đơn giản viết riêng cho lần đo: chụp cấu trúc trang, bấm, gõ chữ và nhấn phím, mỗi lệnh đều trả về cấu trúc trang mới. Dùng công cụ khác thì số sẽ khác. Token tính cả phần đọc từ cache. Ba công cụ được gọi trực tiếp, chưa thử trên trình duyệt có WebMCP thật. Muốn đo lại thì chạy `examples/erp/scripts/measure-agent.mjs`.

## Chưa làm được

- Chọn file, kéo thả và chọn ngày trên lịch. Ngày thì điền thẳng vào ô.
- Mở `Select` khi tab đang chạy nền: lúc đó trình duyệt không vẽ gì nên danh sách không mở. Câu trả lời có nói rõ lý do.
- Chặn prompt injection, ví dụ khách hàng viết ghi chú để ra lệnh cho AI. Công cụ có báo cho AI biết nội dung trang không đáng tin, nhưng đừng chỉ dựa vào đó.
