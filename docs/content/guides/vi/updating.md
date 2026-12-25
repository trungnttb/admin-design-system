## Xem dự án đang dùng bản nào

Dòng đầu của `src/design-system.css` ghi số phiên bản. So với [Changelog](/docs/changelog) để biết đã có gì mới và có phải sửa code không. Số có đuôi `-dev` nghĩa là dự án đã cài từ code chưa phát hành.

Các lệnh cài trên trang này luôn lấy bản phát hành mới nhất.

## Cập nhật

1. Commit code của dự án trước, để xem lại được chính xác file nào thay đổi.
2. Xem trước danh sách file sẽ bị ghi đè:

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/starter.json --overwrite --dry-run
```

3. Chạy lệnh cập nhật, rồi làm tương tự với từng component đã cài riêng:

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/starter.json --overwrite
```

4. Nếu dự án có cài tài liệu cho AI thì cập nhật luôn, để AI không đọc theo bản cũ:

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/ai.json --overwrite
```

5. Chạy lại typecheck và test của dự án, rồi mở vài màn hình chính để xem.

6. Xóa các file mà changelog liệt kê ở mục “Removed files”. Lệnh cài chỉ thêm và ghi đè file, không bao giờ xóa file nào.

## Từ 0.1 lên 0.2

Bản 0.2 dùng Base UI, còn 0.1 dùng Radix. Dự án phải sửa `components.json`, cài lại các file trong `components/ui` và sửa một phần code của mình. Các bước theo thứ tự nằm trong [Changelog](/docs/changelog). Nên làm trên một nhánh riêng.

## Cài một bản cũ hơn

Mỗi bản phát hành có một tag. Clone repo về cạnh thư mục dự án rồi checkout tag của bản cần dùng:

```bash
git clone https://github.com/trungnttb/admin-design-system.git
cd admin-design-system && git checkout v0.1.0
```

Sau đó, trong thư mục dự án, chạy lệnh cài nhưng thay địa chỉ web bằng đường dẫn tới thư mục vừa clone. Phải dùng đường dẫn tương đối, vì shadcn không đọc được đường dẫn dạng `C:/...`.

```bash
npx shadcn@latest add ../admin-design-system/r/starter.json --overwrite
```

## File nào bị ghi đè

`--overwrite` thay cả các file trong `components/ui` của shadcn, kể cả khi dự án đã sửa. Nếu có sửa ở đó, xem lại bằng `git diff` rồi lấy lại những file cần giữ:

```bash
git checkout -- src/components/ui
```

Các file trong `components/ui` lấy từ shadcn tại thời điểm chạy lệnh, không lấy từ design system. Còn các gói npm được cài đúng khoảng phiên bản mà design system đã kiểm thử.

Code riêng của dự án nên nằm ở file riêng, không nằm trong file đã cài. Như vậy lần cập nhật nào cũng không mất gì.
