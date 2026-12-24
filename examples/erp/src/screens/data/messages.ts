import { emailOf } from "./people"

export const FOLDERS = ["inbox", "sent", "archive", "trash"] as const
export type Folder = (typeof FOLDERS)[number]

export interface Mail {
  id: string
  folder: Folder
  from: string
  email: string
  subject: string
  body: string
  time: string
  read: boolean
}

const mail = (
  id: number,
  from: string,
  subject: string,
  time: string,
  read: boolean,
  body: string,
  folder: Folder = "inbox"
): Mail => ({
  id: `T${id}`,
  from,
  email: emailOf(from),
  subject,
  time,
  read,
  body,
  folder,
})

export const MAILS: Mail[] = [
  mail(
    1,
    "Trần Mai Anh",
    "Lịch họp ngân sách quý 1",
    "09:12",
    false,
    "Chào bạn,\n\nChiều nay 14:00 mình họp duyệt ngân sách quý 1 ở phòng Hồ Tây. Bạn xem trước phần chi của bộ phận Kho vận giúp mình, đang cao hơn quý trước khoảng 12%.\n\nCảm ơn bạn,\nMai Anh"
  ),
  mail(
    2,
    "Lê Quang Huy",
    "Đơn PO-1042 cần duyệt trước thứ sáu",
    "08:40",
    false,
    "Bạn ơi,\n\nThép Minh Khoa chỉ giữ giá đến hết thứ sáu. Nếu ổn thì bạn duyệt giúp mình trong hôm nay nhé. Mình gửi kèm báo giá mới trong đơn.\n\nHuy"
  ),
  mail(
    3,
    "Đỗ Hải Nam",
    "Biên bản nghiệm thu máy nén khí",
    "Hôm qua",
    true,
    "Chào bạn,\n\nMáy đã chạy thử 48 giờ, áp suất ổn định. Mình gửi biên bản để bạn ký trước khi thanh toán đợt cuối.\n\nNam"
  ),
  mail(
    4,
    "Phạm Thu Hà",
    "Danh sách nhân sự đi công tác Đà Nẵng",
    "Hôm qua",
    true,
    "Chào bạn,\n\nĐoàn có 6 người, đi ngày 28/12 và về ngày 30/12. Bạn xác nhận giúp mình để đặt vé.\n\nThu Hà"
  ),
  mail(
    5,
    "Nguyễn Bảo Châu",
    "Góp ý cho trang tổng quan mới",
    "21/12",
    false,
    "Mình dùng thử hai ngày rồi. Phần việc cần xử lý rất tiện. Riêng biểu đồ thì mình muốn xem được theo từng chi nhánh.\n\nChâu"
  ),
  mail(
    6,
    "Vũ Minh Khôi",
    "Hợp đồng bảo trì hết hạn 31/12",
    "20/12",
    true,
    "Nhắc bạn: hợp đồng bảo trì hệ thống lạnh sẽ hết hạn vào cuối tháng. Bên cung cấp đã gửi giá gia hạn, tăng 5%.\n\nKhôi"
  ),
  mail(
    7,
    "Phạm Gia Linh",
    "Re: Kế hoạch mua hàng tháng 1",
    "19/12",
    true,
    "Mình đồng ý với danh sách này. Bạn tách riêng phần bao bì để mình hỏi giá thêm một bên nữa.\n\nLinh",
    "sent"
  ),
  mail(
    8,
    "Bùi Gia Huy",
    "Bảng công tháng 11",
    "05/12",
    true,
    "Mình gửi bảng công tháng 11 đã chốt.\n\nHuy",
    "archive"
  ),
]

export interface Message {
  id: string
  author: string
  own?: boolean
  time: string
  text: string
  /** A notice from an app rather than a person. */
  notice?: {
    title: string
    tone: "success" | "warning" | "danger"
    facts: [string, string][]
  }
}

export interface Conversation {
  id: string
  name: string
  online: boolean
  unread: number
  messages: Message[]
}

const said = (
  id: string,
  author: string,
  time: string,
  text: string,
  own = false
): Message => ({ id, author, time, text, own })
export const ME = "Phạm Gia Linh"

export const CONVERSATIONS: Conversation[] = [
  {
    id: "mai-anh",
    name: "Trần Mai Anh",
    online: true,
    unread: 2,
    messages: [
      said(
        "1",
        "Trần Mai Anh",
        "08:55",
        "Chị ơi, bao bì Lộc Thịnh báo 11 giờ giao."
      ),
      said("2", ME, "08:57", "Ok em, kho chuẩn bị chỗ chưa?", true),
      said("3", "Trần Mai Anh", "08:58", "Rồi ạ, em để ở dãy C."),
      said(
        "4",
        "Trần Mai Anh",
        "09:01",
        "Lần này họ giao 4.000 thùng, nhiều hơn đơn 200 thùng. Mình nhận hết hay trả lại phần dư ạ?"
      ),
    ],
  },
  {
    id: "quang-huy",
    name: "Lê Quang Huy",
    online: true,
    unread: 1,
    messages: [
      said("1", ME, "Hôm qua", "Huy gửi lại báo giá thép nhé.", true),
      said(
        "2",
        "Lê Quang Huy",
        "08:42",
        "Mình vừa đính kèm vào đơn PO-1042 rồi."
      ),
    ],
  },
  {
    id: "hai-nam",
    name: "Đỗ Hải Nam",
    online: false,
    unread: 0,
    messages: [
      said(
        "1",
        "Đỗ Hải Nam",
        "Hôm qua",
        "Máy nén chạy ổn, chị ký biên bản giúp em."
      ),
      said("2", ME, "Hôm qua", "Chiều chị ký.", true),
    ],
  },
  {
    id: "thu-ha",
    name: "Phạm Thu Hà",
    online: false,
    unread: 0,
    messages: [
      said("1", "Phạm Thu Hà", "21/12", "Vé Đà Nẵng đặt xong rồi nhé."),
    ],
  },
]

export const CHANNELS: Conversation[] = [
  {
    id: "thong-bao",
    name: "thông-báo",
    online: false,
    unread: 1,
    messages: [
      {
        id: "1",
        author: "Hệ thống bán hàng",
        time: "07:45",
        text: "",
        notice: {
          title: "Khách hàng mới đăng ký",
          tone: "success",
          facts: [
            ["Tên", "Cửa hàng An Nhiên"],
            ["Gói", "Quản lý bán hàng"],
          ],
        },
      },
      {
        id: "2",
        author: "Cổng thanh toán",
        time: "08:20",
        text: "",
        notice: {
          title: "Thanh toán không thành công",
          tone: "danger",
          facts: [
            ["Giao dịch", "TT-20476"],
            ["Lý do", "Thẻ hết hạn"],
          ],
        },
      },
      {
        id: "3",
        author: "Kho hàng",
        time: "09:05",
        text: "",
        notice: {
          title: "Ngăn kéo đựng tiền sắp hết hàng",
          tone: "warning",
          facts: [
            ["Còn lại", "12"],
            ["Mức tối thiểu", "40"],
          ],
        },
      },
      said(
        "4",
        "Vũ Minh Khôi",
        "09:10",
        "Mình đặt thêm 200 ngăn kéo nhé, hàng về trong 5 ngày."
      ),
    ],
  },
  {
    id: "chung",
    name: "chung",
    online: false,
    unread: 0,
    messages: [
      said(
        "1",
        "Phạm Thu Hà",
        "Hôm qua",
        "Thứ sáu tuần này cả công ty nghỉ sớm lúc 16:00."
      ),
      said("2", "Nguyễn Bảo Châu", "Hôm qua", "Tuyệt vời!"),
    ],
  },
  {
    id: "kho-van",
    name: "kho-vận",
    online: false,
    unread: 0,
    messages: [
      said(
        "1",
        "Trần Mai Anh",
        "08:30",
        "Hôm nay có 3 xe giao, xe đầu tiên lúc 11:00."
      ),
    ],
  },
]
