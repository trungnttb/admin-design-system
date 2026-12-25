import type { Both } from "../text"

export interface ComponentPage {
  /** The item in registry.json. */
  id: string
  title: string
  group: GroupId
  summary: Both
  /** Files in docs/examples. A framed one is a whole page, so it is shown in a window of its own. A small one stands in the middle, the others fill the width. */
  examples: { file: string; title: Both; framed?: boolean; small?: boolean; /** What to press, and what then happens. */ hint?: Both }[]
  rules: Both<string[]>
}

export type GroupId = "frame" | "lists" | "record" | "input" | "figures" | "feedback" | "pages"

const basic: Both = { vi: "Cơ bản", en: "Basic", ja: "基本" }

export const COMPONENTS: ComponentPage[] = [
  {
    id: "app-shell",
    title: "App shell",
    group: "frame",
    summary: {
      vi: "Khung của mọi màn hình quản trị: thanh bên, thanh trên và vùng nội dung. Dùng được với router bất kỳ.",
      en: "The frame of every admin screen: sidebar, top bar and content. Works with any router.",
      ja: "すべての管理画面の枠組み。サイドバー、トップバー、コンテンツ領域で構成します。どのルーターとも組み合わせられます。",
    },
    examples: [
      {
        file: "app-shell", title: basic, framed: true,
        hint: {
          vi: "Bấm nút ở đầu thanh trên: thanh bên thu lại còn các icon. Bấm lần nữa để mở ra.",
          en: "Press the button at the start of the top bar: the sidebar folds to icons. Press it again to open it.",
          ja: "トップバーの先頭のボタンを押すと、サイドバーがアイコンだけになります。もう一度押すと開きます。",
        },
      },
    ],
    rules: {
      vi: [
        "Số cạnh một mục trong menu là số việc đang chờ người đăng nhập xử lý.",
        "Phần có nhiều trang, như Cài đặt, có menu riêng thay cho menu chính. Dòng đầu của menu đó là “Quay lại menu chính”.",
        "Nút thao tác của trang đặt cạnh tiêu đề trang, không đặt ở thanh trên.",
        "Màn hình hẹp hơn 768px thì thanh bên ẩn đi, bấm nút menu mới hiện ra.",
      ],
      en: [
        "A number beside a menu item counts the work that waits for this person.",
        "A part with many pages, such as settings, has a menu of its own in place of the main one. Its first line is “Back to main menu”.",
        "A page's own actions go beside its title, not in the top bar.",
        "Under 768px the sidebar becomes a drawer.",
      ],
      ja: [
        "メニュー項目の横の数字は、ログイン中のユーザーが処理すべき件数です。",
        "設定のようにページが多い部分では、メインメニューの代わりに専用のメニューを表示します。その先頭の行は「メインメニューに戻る」です。",
        "ページ固有の操作ボタンは、トップバーではなくページタイトルの横に置きます。",
        "画面幅が768px未満のとき、サイドバーは隠れ、メニューボタンを押すと表示されます。",
      ],
    },
  },
  {
    id: "appearance",
    title: "Theme Customizer",
    group: "frame",
    summary: {
      vi: "Panel để mỗi người dùng tự chỉnh kiểu giao diện, màu, sáng tối, font, cỡ chữ và khoảng cách giữa các dòng. Lựa chọn lưu trong trình duyệt.",
      en: "A panel where each person sets the style, colour, light or dark, font, text size and row height. Saved in the browser.",
      ja: "ユーザーごとにスタイル、色、ライト / ダーク、フォント、文字サイズ、行の高さを設定できるパネル。設定はブラウザに保存されます。",
    },
    examples: [
      {
        file: "theme-customizer", title: basic, small: true,
        hint: {
          vi: "Bấm nút bảng màu rồi chọn màu khác: cả trang docs này đổi màu theo.",
          en: "Press the palette button and choose another colour: this whole site changes with it.",
          ja: "パレットのボタンを押して別の色を選ぶと、このドキュメントサイト全体の色が変わります。",
        },
      },
    ],
    rules: {
      vi: [
        "Chỉ lưu những gì người dùng đã đổi. Ai chưa đổi gì thì theo mặc định của dự án, kể cả khi mặc định đổi sau này.",
        "Dự án tự chọn mặc định và các gam màu cho người dùng chọn, trong một file cấu hình.",
        "Màu trạng thái (xong, cảnh báo, lỗi) giống nhau ở mọi gam màu.",
        "Ẩn nhóm không dùng tới bằng `hide`, ví dụ các mục về thanh bên khi app không có thanh bên.",
      ],
      en: [
        "Only what someone changed is saved. Everyone else follows the project's defaults, also when those change later.",
        "The project chooses the defaults and the colours on offer, in one configuration file.",
        "Status colours (done, warning, error) are the same in every preset.",
        "Leave out groups you do not need with `hide`, such as the sidebar ones in an app without a sidebar.",
      ],
      ja: [
        "保存されるのは、ユーザーが変更した項目だけです。変更していない項目はプロジェクトの初期設定に従い、後から初期設定を変えた場合も反映されます。",
        "初期設定と、選択肢として見せる色は、プロジェクトが1つの設定ファイルで決めます。",
        "状態を表す色（完了、警告、エラー）は、どのプリセットでも同じです。",
        "使わないグループは`hide`で非表示にします。たとえば、サイドバーのないアプリではサイドバーの設定を隠します。",
      ],
    },
  },
  {
    id: "page-header",
    title: "Page header",
    group: "frame",
    summary: {
      vi: "Phần đầu mỗi trang: tiêu đề, một dòng mô tả, trạng thái và các nút thao tác.",
      en: "The top of every page: title, one line of context, a status and the actions.",
      ja: "すべてのページの先頭に置く部分。タイトル、補足の1行、ステータス、操作ボタンを表示します。",
    },
    examples: [
      { file: "page-header", title: basic },
      { file: "page-header-record", title: { vi: "Trang chi tiết của một bản ghi", en: "The page of a record", ja: "詳細ページ" } },
    ],
    rules: {
      vi: [
        "Tiêu đề là danh từ hoặc tên bản ghi, và là `h1` duy nhất của trang.",
        "Nhiều nhất một nút chính. Có hơn ba thao tác thì gom phần còn lại vào menu.",
        "Trang chi tiết có thêm link về danh sách ở trên tiêu đề (`back`).",
      ],
      en: [
        "The title is a noun or the record's name, and the page's only `h1`.",
        "One primary button at most. With more than three actions, put the rest in a menu.",
        "A record's page adds a link to its list above the title (`back`).",
      ],
      ja: [
        "タイトルは名詞かデータの名前にし、ページで唯一の`h1`にします。",
        "主要ボタンは1つまでです。操作が4つ以上ある場合は、残りをメニューにまとめます。",
        "詳細ページでは、タイトルの上に一覧へのリンク（`back`）を置きます。",
      ],
    },
  },
  {
    id: "page-tabs",
    title: "Page tabs",
    group: "frame",
    summary: {
      vi: "Các phần của một bản ghi, mỗi phần có địa chỉ riêng.",
      en: "The sections of one record, each with its own address.",
      ja: "1件のデータを複数のセクションに分けるタブ。タブごとに固有のURLがあります。",
    },
    examples: [
      {
        file: "page-tabs", title: basic,
        hint: {
          vi: "Bấm “Mặt hàng”: đường gạch chân chuyển sang tab đó.",
          en: "Press “Mặt hàng”: the line under the tabs moves to it.",
          ja: "「Mặt hàng」を押すと、下線がそのタブに移ります。",
        },
      },
    ],
    rules: {
      vi: [
        "Mỗi tab là một link, nên mở được ở cửa sổ mới và nút Back của trình duyệt vẫn đúng.",
        "Từ hai đến sáu tab, tên ngắn. Chỉ hiện số lượng cạnh tên tab khi nó giúp người dùng chọn tab.",
      ],
      en: [
        "Each tab is a link, so it opens in a new window and the back button works.",
        "Two to six tabs with short names. Add a number only when it helps to choose.",
      ],
      ja: [
        "タブはリンクなので、新しいウィンドウで開けて、ブラウザの戻るボタンも使えます。",
        "タブは2〜6個で、名前は短くします。件数は、選ぶときの助けになる場合だけ付けます。",
      ],
    },
  },
  {
    id: "top-bar",
    title: "Top bar menus",
    group: "frame",
    summary: {
      vi: "Hai menu ở thanh trên: chọn ngôn ngữ và chọn chi nhánh.",
      en: "Two menus for the top bar: the language and the branch.",
      ja: "トップバーに置く2つのメニュー。言語と拠点を切り替えます。",
    },
    examples: [
      {
        file: "top-bar", title: basic, small: true,
        hint: {
          vi: "Mở menu chi nhánh và gõ “da nang”: Đà Nẵng hiện ra dù bạn gõ không dấu.",
          en: "Open the branch menu and type “da nang”: Đà Nẵng is found without its tone marks.",
          ja: "支店のメニューを開いて「da nang」と入力すると、声調記号なしでもĐà Nẵngが見つかります。",
        },
      },
    ],
    rules: {
      vi: [
        "Tên ngôn ngữ luôn viết bằng chính ngôn ngữ đó.",
        "Chi nhánh đã chọn áp dụng cho mọi trang. Server quyết định người dùng được thấy chi nhánh nào.",
        "Tìm chi nhánh không cần gõ dấu.",
      ],
      en: [
        "Each language is written in that language.",
        "The chosen branch applies to every page. The server decides which branches a person may see.",
        "Finding a branch works without tone marks.",
      ],
      ja: [
        "言語名は、それぞれの言語で表記します。",
        "選んだ拠点はすべてのページに適用されます。どの拠点を見られるかはサーバーが決めます。",
        "拠点は、ベトナム語の声調記号を省いても検索できます。",
      ],
    },
  },
  {
    id: "command-palette",
    title: "Command palette",
    group: "frame",
    summary: {
      vi: "Hộp tìm nhanh trang và dữ liệu, mở từ thanh trên hoặc bằng Ctrl+K (⌘K trên Mac).",
      en: "Quick search for pages and records, from the top bar or with Ctrl+K (⌘K on a Mac).",
      ja: "ページやデータのクイック検索。トップバーまたはCtrl+K（Macでは⌘K）で開きます。",
    },
    examples: [
      {
        file: "command-palette", title: basic, small: true,
        hint: {
          vi: "Bấm ô tìm rồi gõ “thep”: đơn của Thép Minh Khoa hiện ra. Khi chưa gõ gì, đơn này không nằm trong danh sách.",
          en: "Press the search box and type “thep”: the order of Thép Minh Khoa appears. It is not listed before you type.",
          ja: "検索ボックスを押して「thep」と入力すると、Thép Minh Khoaの注文が表示されます。入力前の一覧には出ません。",
        },
      },
    ],
    rules: {
      vi: [
        "Khi chưa gõ gì chỉ hiện các trang. Bản ghi đặt `searchOnly` để chỉ hiện khi tìm.",
        "Tìm không phân biệt hoa thường và không cần gõ dấu.",
        "Mỗi trang chỉ đặt một Command palette, vì nó nhận phím Ctrl+K trên toàn trang. Trên trang docs này, Ctrl+K mở hộp tìm của trang docs.",
      ],
      en: [
        "Before anything is typed only pages show. Give records `searchOnly` so that they show up in a search only.",
        "Search ignores case and tone marks.",
        "Use one per page: it takes Ctrl+K for the whole page. On this site Ctrl+K opens the site's own search.",
      ],
      ja: [
        "何も入力していないときは、ページだけを表示します。データには`searchOnly`を付け、検索したときだけ表示します。",
        "大文字と小文字、声調記号の違いは区別しません。",
        "1ページに1つだけ置きます。Ctrl+Kをページ全体で受け取るためです。このサイトでは、Ctrl+Kでサイト自体の検索が開きます。",
      ],
    },
  },
  {
    id: "data-table",
    title: "Data table",
    group: "lists",
    summary: {
      vi: "Bảng để làm việc với danh sách: sắp xếp, phân trang, chọn nhiều dòng, ẩn cột, đổi thứ tự dòng.",
      en: "A table for working through a list: sorting, paging, selecting rows, hiding columns, reordering.",
      ja: "一覧を処理するための表。並べ替え、ページ分割、行の選択、列の表示切り替え、順序の変更ができます。",
    },
    examples: [
      {
        file: "data-table", title: basic,
        hint: {
          vi: "Bấm “Số tiền” để xếp từ thấp đến cao. Bấm lần nữa thì xếp ngược lại.",
          en: "Press “Số tiền” to sort from low to high. Press it again to turn the order around.",
          ja: "「Số tiền」を押すと金額の小さい順に並びます。もう一度押すと逆順になります。",
        },
      },
      {
        file: "data-table-select", title: { vi: "Chọn nhiều dòng", en: "Selecting rows", ja: "行の選択" },
        hint: {
          vi: "Bấm “Duyệt 1 đơn”: dòng vừa duyệt sáng lên rồi mờ dần, và thông báo có nút “Hoàn tác”.",
          en: "Press “Duyệt 1 đơn”: the approved row lights up and fades, and the message offers to undo it.",
          ja: "「Duyệt 1 đơn」を押すと、承認した行が一度光って消え、メッセージに「Hoàn tác」（元に戻す）ボタンが出ます。",
        },
      },
      {
        file: "data-table-server", title: { vi: "Server sắp xếp và phân trang", en: "Sorted and paged by the server", ja: "サーバー側で並べ替えとページ分割" },
        hint: {
          vi: "Bấm “Trang sau”: trong lúc chờ server trả dữ liệu, bảng không bị co lại.",
          en: "Go to the next page: the table keeps its height while the server answers.",
          ja: "次のページに進んでも、サーバーの応答を待つ間、表の高さは変わりません。",
        },
      },
      {
        file: "data-table-actions", title: { vi: "Menu cho từng dòng: sửa, xóa", en: "A menu for each row", ja: "行ごとのメニュー" },
        hint: {
          vi: "Bấm nút ba chấm ở một dòng, chọn “Xóa”, rồi nhấn Escape: focus trở về đúng nút ba chấm đó.",
          en: "Press the three dots of a row, choose “Xóa”, then press Escape: the focus returns to those same three dots.",
          ja: "行の「…」ボタンから「Xóa」（削除）を選び、Escapeを押すと、フォーカスは同じボタンに戻ります。",
        },
      },
      {
        file: "data-table-reorder", title: { vi: "Kéo để đổi thứ tự", en: "Drag to reorder", ja: "ドラッグで順序を変更" },
        hint: {
          vi: "Kéo nút sáu chấm ở đầu dòng. Không dùng chuột thì bấm Tab tới nút đó rồi nhấn mũi tên lên hoặc xuống.",
          en: "Drag the six dots at the start of a row. Without a mouse, press Tab until you reach them, then the up or down arrow.",
          ja: "行の先頭にある6つの点をドラッグします。マウスを使わない場合は、Tabでその点に移動し、上下の矢印キーを押します。",
        },
      },
    ],
    rules: {
      vi: [
        "Bảng không tự giữ state: trang dùng bảng giữ cách sắp xếp, số trang và các dòng đang chọn. Nhờ vậy lưu được các thông tin này lên URL.",
        "Truyền `total` khi server phân trang. Khi đó `rows` chỉ là các dòng của trang đang xem.",
        "Luôn truyền `empty`: nói vì sao không có dòng nào và làm gì tiếp, ví dụ bỏ bộ lọc.",
        "Cột số thì căn phải. Cột dùng để nhận ra từng dòng, như tên nhà cung cấp, thì thêm `rowHeader`.",
        "Trên màn hình hẹp, bảng cuộn ngang trong khung của nó, trang không cuộn ngang.",
        "Bảng đã có viền và nền, không bọc thêm `Card`. `toolbar` hiện ở đầu bảng, trên hàng tiêu đề cột.",
        "Ô chọn ở tiêu đề chỉ chọn các dòng của trang đang xem.",
        "Đặt các nút thao tác với những dòng đã chọn trong `SelectionBar`, rồi truyền `SelectionBar` vào `toolbar` của bảng. Khi chưa chọn dòng nào, thanh này vẫn giữ chỗ và hiện nội dung truyền vào `idle`, ví dụ các tab lọc. Nhờ vậy bảng không bị đẩy xuống khi người dùng chọn dòng đầu tiên.",
        "Sau khi thêm hoặc sửa, truyền id các dòng đó vào `changed` của bảng: nền của dòng chuyển sang xanh lá rồi trở lại như cũ sau 1,6 giây, không cần tự xóa id. Màu xanh nghĩa là thao tác đã thành công, nên đừng truyền dòng bị từ chối hoặc bị lỗi. Vẫn phải gọi `notify`, vì dòng đó có thể nằm ở trang khác, và người bật chế độ giảm chuyển động trên máy sẽ không thấy nền đổi màu.",
        "Cho người dùng ẩn cột: `useHiddenColumns(\"orders.columns\")` giữ và lưu lựa chọn, `ColumnPicker` là menu, rồi truyền `hidden` vào bảng.",
        "Nếu bảng có checkbox chọn dòng thì truyền `rowName`, để trình đọc màn hình đọc tên dòng thay vì id. Khi server phân trang (có truyền `total`) mà trang đang xem không còn dòng nào, bảng gọi `onPageChange` để về trang cuối.",
      ],
      en: [
        "The table keeps no state: the page holds the sorting, page number and selection, so they can go in the URL.",
        "Pass `total` when the server pages. `rows` then holds only the rows of this page.",
        "Always pass `empty`: say why there are no rows and what to do next, such as clearing the filters.",
        "Numbers are right-aligned. Set `rowHeader` on the column that names the row.",
        "On a narrow screen the table scrolls sideways in its own frame; the page does not.",
        "The table has its own border and ground: do not wrap it in a `Card`. `toolbar` shows at its top, above the column heads.",
        "The checkbox in the head selects the rows of this page only.",
        "Buttons for the selected rows go in a `SelectionBar`, passed as `toolbar`. With nothing selected it stays and shows `idle`, such as the filter tabs, so the table does not move down at the first selection.",
        "After adding or editing, pass the ids of those rows as `changed`: their ground turns green and goes back within 1.6 seconds, and the ids need no clearing. Green says that it went well, so leave out rows that were rejected or failed. Still call `notify`: the row may be on another page, and whoever asked their computer for less motion does not see the colour.",
        "To let people hide columns: `useHiddenColumns(\"orders.columns\")` holds and saves the choice, `ColumnPicker` is the menu, and the table takes `hidden`.",
        "With checkboxes pass `rowName`, so that a screen reader says the row and not its id. With `total`, a page that no longer exists makes the table ask for the last one through `onPageChange`.",
      ],
      ja: [
        "表は状態を持ちません。並べ替え、ページ番号、選択行はページ側で管理するので、URLに保存できます。",
        "サーバー側でページ分割する場合は`total`を渡します。このとき`rows`には、そのページの行だけを入れます。",
        "`empty`は必ず渡します。行がない理由と、絞り込みの解除など次にできることを伝えます。",
        "数値は右揃えにします。行の名前になる列には`rowHeader`を指定します。",
        "画面が狭いときは表の枠の中だけが横スクロールし、ページ全体は動きません。",
        "表には枠線と背景が付いているので、`Card`で囲みません。`toolbar`は表の上部、列見出しの上に表示されます。",
        "見出しのチェックボックスは、そのページの行だけを選択します。",
        "選択した行に対するボタンは`SelectionBar`に入れ、`toolbar`に渡します。何も選択していないときもバーは残り、絞り込みタブなどの`idle`を表示するので、最初の行を選んでも表は下にずれません。",
        "追加や編集のあとは、その行のIDを`changed`に渡します。行の背景が緑になり、1.6秒で元に戻ります。IDを消す必要はありません。緑は成功を表すので、却下した行や失敗した行は渡しません。行が別のページにある場合や、端末で視差効果などの動きを減らす設定にしている人には見えないので、`notify`も必ず呼びます。",
        "列を非表示にできるようにするには、`useHiddenColumns(\"orders.columns\")`で選択を保持・保存し、`ColumnPicker`をメニューとして置き、表に`hidden`を渡します。",
        "チェックボックスを使う場合は`rowName`を渡します。スクリーンリーダーがIDではなく行の名前を読み上げます。`total`を渡しているとき、表示中のページがなくなると、表は`onPageChange`で最後のページを要求します。",
      ],
    },
  },
  {
    id: "filters",
    title: "Filters",
    group: "lists",
    summary: {
      vi: "Hàng bộ lọc phía trên danh sách, các điều kiện đang lọc, khoảng ngày và lọc nhiều lựa chọn.",
      en: "The filter row above a list, what is being filtered by, a date range and a filter with several choices.",
      ja: "一覧の上に置く絞り込みの行。適用中の条件、日付の範囲、複数選択の絞り込みに対応します。",
    },
    examples: [
      {
        file: "filters", title: basic,
        hint: {
          vi: "Bấm dấu × ở “Trạng thái: Chờ duyệt” để bỏ riêng điều kiện đó. “Xóa bộ lọc” bỏ tất cả.",
          en: "Press the × of “Trạng thái: Chờ duyệt” to take away that one condition. “Xóa bộ lọc” takes away all of them.",
          ja: "「Trạng thái: Chờ duyệt」の×を押すと、その条件だけが外れます。「Xóa bộ lọc」はすべての条件を外します。",
        },
      },
    ],
    rules: {
      vi: [
        "Thứ tự: ô tìm kiếm, rồi các bộ lọc hay dùng, cuối hàng là chọn cột và xuất file.",
        "Mỗi điều kiện đang lọc hiện thành một chip, bỏ được từng cái.",
        "Lưu bộ lọc trên URL để gửi link cho người khác thấy đúng danh sách đó.",
        "Giá trị đang lọc mà không có trong `options` vẫn được giữ và hiện ra, tới khi người dùng bỏ chọn.",
      ],
      en: [
        "In order: search, the filters used most, then columns and export at the far end.",
        "Each filter that is on shows as a chip that can be removed on its own.",
        "Keep filters in the URL, so a link shows someone else the same list.",
        "A value in the filter that is not among the `options` stays and is shown until someone unticks it.",
      ],
      ja: [
        "検索、よく使う絞り込みの順に並べ、右端に列の選択とエクスポートを置きます。",
        "適用中の条件はチップで表示され、1つずつ解除できます。",
        "条件はURLに保存します。リンクを共有すれば、相手にも同じ一覧が表示されます。",
        "絞り込み中の値が`options`にない場合も、ユーザーが選択を外すまで残り、画面に表示されます。",
      ],
    },
  },
  {
    id: "status-badge",
    title: "Status badge",
    group: "lists",
    summary: {
      vi: "Nhãn trạng thái của bản ghi, luôn có icon, chữ và một trong bốn màu.",
      en: "The state of a record: an icon, words and one of four tones.",
      ja: "データの状態。アイコンと文字を、4つの色のどれかで表示します。",
    },
    examples: [{ file: "status-badge", title: basic, small: true }],
    rules: {
      vi: [
        "`neutral`: chưa cần làm gì. `success`: đã xong. `warning`: cần kiểm tra trước. `danger`: trễ, lỗi hoặc bị từ chối.",
        "Luôn có cả icon và chữ, vì có người không phân biệt được màu.",
        "Nói rõ con số khi có: “Quá hạn duyệt 2 ngày” thay cho “Quá hạn”.",
      ],
      en: [
        "`neutral`: nothing to do yet. `success`: finished. `warning`: check first. `danger`: late, failed or rejected.",
        "Always both icon and words: some people cannot tell the colours apart.",
        "Say how much when you can: “2 days overdue”, not “Overdue”.",
      ],
      ja: [
        "`neutral`：まだ対応不要。`success`：完了。`warning`：先に確認が必要。`danger`：遅延、失敗、却下。",
        "アイコンと文字は必ず両方表示します。色を見分けにくい人もいるためです。",
        "程度がわかるときは具体的に書きます。「期限切れ」ではなく「2日超過」とします。",
      ],
    },
  },
  {
    id: "person",
    title: "Person",
    group: "lists",
    summary: { vi: "Avatar bằng chữ cái đầu, tên và một dòng phụ.", en: "An avatar with initials, a name and one more line.", ja: "イニシャル入りのアバター、名前、補足の1行。" },
    examples: [{ file: "person", title: basic, small: true }],
    rules: {
      vi: ["Chỉ cần ảnh đại diện thì dùng `PersonAvatar`.", "Truyền `online=\"đang trực tuyến\"` thì avatar có chấm xanh. Trình đọc màn hình đọc đúng chữ đó.", "Với tên tiếng Nhật, Trung, Hàn, avatar hiện ký tự đầu tiên của phần họ (山田 太郎 là 山)."],
      en: ["For the picture alone use `PersonAvatar`.", "The green dot needs words (`online`) for people who use a screen reader.", "For a Japanese, Chinese or Korean name the avatar has the first letter of the family name."],
      ja: [
        "アバターだけが必要なときは`PersonAvatar`を使います。",
        "緑の丸には、スクリーンリーダーの利用者のために説明の文字（`online`）が必要です。",
        "日本語、中国語、韓国語の名前では、姓の最初の1文字を表示します。",
      ],
    },
  },
  {
    id: "item-list",
    title: "Item list",
    group: "lists",
    summary: { vi: "Danh sách ngắn đặt trong thẻ, ví dụ 5 đơn mới nhất.", en: "A short list inside a card, such as the five latest orders.", ja: "最新の注文5件など、カードの中に置く短い一覧。" },
    examples: [{ file: "item-list", title: basic, small: true }],
    rules: {
      vi: ["Dùng cho tối đa khoảng 8 mục. Nhiều hơn, hoặc cần sắp xếp, thì dùng Data table."],
      en: ["For up to about eight items. With more, or when sorting is needed, use Data table."],
      ja: [
        "8件程度までに使います。それより多い場合や並べ替えが必要な場合は、Data tableを使います。",
      ],
    },
  },
  {
    id: "detail-panel",
    title: "Detail panel",
    group: "lists",
    summary: {
      vi: "Xem nhanh một bản ghi ngay cạnh danh sách, không phải chuyển trang.",
      en: "A quick look at one record beside its list, without leaving the page.",
      ja: "ページを離れずに、一覧の横で1件の内容をすぐに確認できるパネル。",
    },
    examples: [
      {
        file: "detail-panel", title: basic, small: true,
        hint: {
          vi: "Bấm “Xem đơn PO-1042”: trên màn hình rộng, panel nằm cạnh trang và trang vẫn bấm được. Nhấn Escape để đóng.",
          en: "Press “Xem đơn PO-1042”: on a wide screen the panel stands beside the page, which you can still use. Escape closes it.",
          ja: "「Xem đơn PO-1042」を押すと、広い画面ではパネルがページの横に開き、ページもそのまま操作できます。Escapeで閉じます。",
        },
      },
    ],
    rules: {
      vi: [
        "Từ 1024px, panel nằm cạnh danh sách và vẫn bấm được vào danh sách. Màn hình hẹp hơn thì panel phủ lên trang.",
        "Bốn đến tám thông tin, rồi đến các nút. Cần nhiều hơn thì mở trang chi tiết.",
        "Bấm Escape để đóng, focus quay về nút đã mở panel. Đang sửa bằng Inline edit bên trong thì Escape chỉ bỏ phần đang sửa.",
        "Đặt ở đâu trong JSX của trang cũng được: panel tự nằm ở cạnh phải màn hình. Khi đóng chỉ đổi `open`, giữ nguyên nội dung cho tới khi panel trượt ra hết.",
      ],
      en: [
        "From 1024px it stands beside the page and the list stays usable. Below that it covers the page.",
        "Four to eight facts, then the actions. Anything more belongs on the record's own page.",
        "Escape closes it, and focus goes back to the button that opened it. While an Inline edit inside it is open, Escape only cancels that edit.",
        "Put it anywhere in the page's JSX: it places itself at the right edge of the window. To close it change only `open`, and keep the content until it has slid out.",
      ],
      ja: [
        "1024px以上ではページの横に並び、一覧もそのまま操作できます。それより狭い画面では、ページの上に重なります。",
        "情報を4〜8項目、続けて操作ボタンを置きます。それ以上の情報は、そのデータのページに載せます。",
        "Escapeキーで閉じると、開いたボタンにフォーカスが戻ります。中のInline editを編集中のときは、Escapeキーでその編集だけを取り消します。",
        "JSXのどこに置いても、ウィンドウの右端に表示されます。閉じるときは`open`だけを変え、閉じる動きが終わるまで内容を残しておきます。",
      ],
    },
  },
  {
    id: "kanban",
    title: "Kanban",
    group: "lists",
    summary: { vi: "Thẻ xếp theo giai đoạn, chuyển bằng cách kéo hoặc bằng menu.", en: "Cards by stage, moved by dragging or from a menu.", ja: "段階ごとに並ぶカード。ドラッグまたはメニューで移動します。" },
    examples: [
      {
        file: "kanban", title: basic,
        hint: {
          vi: "Kéo YC-201 sang “Đang hỏi giá”. Thẻ đang ở cột “Mới” thì không thả được vào cột “Đã đặt hàng”.",
          en: "Drag YC-201 to “Đang hỏi giá”. The column “Đã đặt hàng” does not take a card that is still in “Mới”.",
          ja: "YC-201を「Đang hỏi giá」にドラッグしてみてください。「Mới」の列にあるカードは「Đã đặt hàng」には移せません。",
        },
      },
    ],
    rules: {
      vi: [
        "Từ ba đến sáu cột. Một cột có hơn khoảng 20 thẻ thì dùng Data table.",
        "Thẻ nào cũng có menu để chuyển cột, nên dùng bàn phím hoặc điện thoại vẫn làm được.",
        "Chặn bước không hợp lệ bằng `canMove`. Trong ví dụ, đơn mới không chuyển thẳng sang “Đã đặt hàng” được.",
      ],
      en: [
        "Three to six columns. With more than about 20 cards in one, use Data table.",
        "Every card has a menu that moves it, so a keyboard or a phone is enough.",
        "Refuse a move with `canMove`. In the example a new request cannot go straight to the last column.",
      ],
      ja: [
        "列は3〜6列にします。1列のカードが20枚ほどを超える場合は、Data tableを使います。",
        "すべてのカードに移動用のメニューがあるので、キーボードやスマートフォンでも操作できます。",
        "許可しない移動は`canMove`で防ぎます。例では、新しい申請を最後の列へ直接移動することはできません。",
      ],
    },
  },
  {
    id: "tree-view",
    title: "Tree view",
    group: "lists",
    summary: { vi: "Chọn một mục trong danh mục nhiều cấp: nhóm hàng, tài khoản, phòng ban.", en: "Choose from groups inside groups: products, accounts, departments.", ja: "商品、勘定科目、部門など、グループが入れ子になった項目から選びます。" },
    examples: [
      {
        file: "tree-view", title: basic, small: true,
        hint: {
          vi: "Bấm một nhóm để chọn. Dùng bàn phím: ↑ ↓ để di chuyển, ← để đóng nhóm, → để mở nhóm.",
          en: "Press a group to choose it. With the keyboard: up and down move, left and right close or open a group.",
          ja: "グループを押すと選択できます。キーボードでは、上下の矢印キーで移動し、左右の矢印キーで開閉します。",
        },
      },
    ],
    rules: {
      vi: ["Tối đa khoảng bốn cấp. Sâu hơn thì cho tìm kiếm.", "Phím ↑ ↓ để di chuyển, → để mở nhóm, ← để đóng nhóm, Enter để chọn. Gõ một chữ cái để nhảy tới mục bắt đầu bằng chữ đó."],
      en: ["About four levels at most. Beyond that, offer a search.", "Up and down move, right opens, left closes, Enter selects, and a letter jumps to the next item that starts with it."],
      ja: [
        "4階層程度までにします。それより深い場合は、検索を用意します。",
        "上下キーで移動、右キーで開く、左キーで閉じる、Enterで選択します。文字を入力すると、その文字で始まる次の項目に移動します。",
      ],
    },
  },
  {
    id: "split-view",
    title: "Split view",
    group: "lists",
    summary: { vi: "Danh sách bên trái, mục đang mở bên phải: mail, hội thoại, yêu cầu hỗ trợ.", en: "A list at the left and the open item at the right: mail, conversations, tickets.", ja: "左に一覧、右に開いた項目を表示します。メール、会話、問い合わせに向いています。" },
    examples: [
      {
        file: "split-view", title: basic, framed: true,
        hint: {
          vi: "Bấm tin của Nguyễn Thu Hà: nội dung đổi mà danh sách vẫn ở nguyên chỗ. Trên điện thoại, nội dung thay chỗ danh sách.",
          en: "Press the message of Nguyễn Thu Hà: the text changes and the list stays where it is. On a phone the text takes the place of the list.",
          ja: "Nguyễn Thu Hàのメッセージを押すと、一覧はそのままで本文だけが変わります。スマートフォンでは、一覧の代わりに本文が表示されます。",
        },
      },
    ],
    rules: {
      vi: ["Hai bên cuộn độc lập với nhau.", "Màn hình hẹp chỉ hiện một bên. `open` quyết định hiện danh sách hay mục đang mở."],
      en: ["Each side scrolls on its own.", "A narrow screen shows one side. `open` says whether that is the list or the open item."],
      ja: [
        "左右はそれぞれ独立してスクロールします。",
        "狭い画面では片方だけを表示します。一覧と項目のどちらを表示するかは`open`で決めます。",
      ],
    },
  },
  {
    id: "chat",
    title: "Chat",
    group: "lists",
    summary: { vi: "Tin nhắn, ô soạn và tự cuộn tới tin mới nhất.", en: "Messages, a box to write in, and following the newest one.", ja: "メッセージの一覧、入力欄、最新メッセージへの自動スクロール。" },
    examples: [
      {
        file: "chat", title: basic,
        hint: {
          vi: "Gõ một câu rồi nhấn Enter để gửi. Shift+Enter thì xuống dòng.",
          en: "Type a line and press Enter to send it. Shift+Enter starts a new line.",
          ja: "文を入力してEnterを押すと送信します。Shift+Enterで改行します。",
        },
      },
    ],
    rules: {
      vi: ["Enter để gửi, Shift+Enter để xuống dòng.", "Tin mới không kéo người đọc xuống khi họ đang xem tin cũ ở trên.", "Câu trả lời dài của trợ lý AI thì đặt `plain` để bỏ nền màu."],
      en: ["Enter sends, Shift+Enter starts a new line.", "A new message does not move someone who is reading older ones.", "Give long answers from an assistant `plain`, without a coloured ground."],
      ja: [
        "Enterで送信、Shift+Enterで改行します。",
        "過去のメッセージを読んでいる間は、新しいメッセージが届いても画面は動きません。",
        "アシスタントの長い回答には、背景色を付けない`plain`を使います。",
      ],
    },
  },
  {
    id: "month-calendar",
    title: "Month calendar",
    group: "lists",
    summary: { vi: "Lịch tháng có sự kiện. Chỗ hẹp thì tự chuyển thành danh sách theo ngày.", en: "A month of events. In a narrow place it becomes a list by day.", ja: "1か月の予定表。狭い場所では、日ごとの一覧に変わります。" },
    examples: [
      {
        file: "month-calendar", title: basic,
        hint: {
          vi: "Sang tháng sau: nút “Tháng này” hiện ra để quay về tháng hiện tại.",
          en: "Go to the next month: the button “Tháng này” appears and brings you back.",
          ja: "次の月に進むと、今月に戻るボタン「Tháng này」が表示されます。",
        },
      },
    ],
    rules: {
      vi: ["Mỗi loại sự kiện giữ một màu cố định. Chú thích màu và nút chuyển tháng do trang tự thêm, như trong ví dụ.", "Ngày có hơn ba sự kiện thì hiện hai và một link xem tất cả.", "Tuần bắt đầu từ thứ mấy là theo thông lệ ở vùng của `locale`."],
      en: ["Each kind of event keeps one colour. The page adds the legend and the buttons for another month, as in the example.", "A day with more than three events shows two and a link to all of them.", "Weeks start on the day that is usual in the region of `locale`."],
      ja: [
        "予定の種類ごとに色を固定します。凡例と月を切り替えるボタンは、例のようにページ側で追加します。",
        "予定が4件以上ある日は、2件と、全件を表示するリンクを表示します。",
        "週の始まりの曜日は、`locale`の地域の習慣に従います。",
      ],
    },
  },
  {
    id: "steps",
    title: "Steps",
    group: "record",
    summary: { vi: "Bản ghi đang ở bước nào trong một quy trình cố định, như duyệt đơn.", en: "Where a record is in a fixed process, such as an approval.", ja: "承認など、決まった手順のどこまで進んだかを示します。" },
    examples: [{ file: "steps", title: basic }],
    rules: {
      vi: ["Từ ba đến sáu bước. Dưới mỗi bước ghi ai làm, làm lúc nào, hoặc hạn chót.", "Chỉ để xem, không bấm để chuyển bước.", "Chỗ hẹp thì tự xếp dọc."],
      en: ["Three to six steps. Under each: who and when, or when it is due.", "It shows progress and is not a way to move around.", "In a narrow place it turns vertical by itself."],
      ja: [
        "3〜6ステップにします。各ステップの下に、担当者と日時、または期限を書きます。",
        "進み具合を示すためのもので、ページ移動には使いません。",
        "狭い場所では自動的に縦に並びます。",
      ],
    },
  },
  {
    id: "activity-timeline",
    title: "Activity timeline",
    group: "record",
    summary: { vi: "Lịch sử của bản ghi, việc cũ ở trên.", en: "What happened to a record, oldest first.", ja: "データに起きた出来事を、古い順に表示します。" },
    examples: [{ file: "activity-timeline", title: basic }],
    rules: {
      vi: ["Mỗi dòng nói ai làm gì, rồi đến thời gian và lý do nếu có.", "Chỉ dùng màu cho kết quả: duyệt là `success`, từ chối là `danger`."],
      en: ["Each line says who did what, then when, then why if there is a reason.", "Colour only marks an outcome: `success` for approved, `danger` for rejected."],
      ja: [
        "各行には、誰が何をしたか、いつ行ったか、理由があればその理由の順に書きます。",
        "色は結果を示すときだけ使います。承認は`success`、却下は`danger`です。",
      ],
    },
  },
  {
    id: "inline-edit",
    title: "Inline edit",
    group: "record",
    summary: { vi: "Sửa một giá trị ngay tại chỗ đang hiển thị.", en: "Change one value where it is shown.", ja: "値を、表示されているその場で編集します。" },
    examples: [
      {
        file: "inline-edit", title: basic, small: true,
        hint: {
          vi: "Bấm vào số 120, nhập “abc” rồi nhấn Enter: lỗi hiện ngay tại chỗ. Escape thì trả lại số cũ.",
          en: "Press the 120, type “abc” and press Enter: the error appears right there. Escape brings the old number back.",
          ja: "120を押して「abc」と入力し、Enterを押すと、その場にエラーが出ます。Escapeで元の数字に戻ります。",
        },
      },
    ],
    rules: {
      vi: ["Dùng cho một giá trị ngắn, thường xuyên phải sửa. Các ô phụ thuộc lẫn nhau thì dùng Form.", "Enter để lưu, Escape để bỏ. Nhập sai thì ô vẫn mở và nói lý do."],
      en: ["For small values that are corrected often. Fields that depend on each other go in a Form.", "Enter saves, Escape cancels. A wrong value keeps the field open and says why."],
      ja: [
        "頻繁に修正する小さな値に使います。互いに関係する項目はFormにまとめます。",
        "Enterで保存、Escapeで取り消します。値が正しくない場合は、入力欄を開いたまま理由を表示します。",
      ],
    },
  },
  {
    id: "form",
    title: "Form",
    group: "input",
    summary: {
      vi: "Ô nhập có nhãn, gợi ý và lỗi; ô số, ngày, danh sách có tìm kiếm; chia phần và thanh lưu. Dùng cùng react-hook-form và zod.",
      en: "Fields with label, hint and error; numbers, dates and searchable lists; sections and a save bar. Built on react-hook-form and zod.",
      ja: "ラベル、補足、エラーが付いた入力欄。数値、日付、検索できる選択欄のほか、セクションと保存バーもあります。react-hook-formとzodを使用しています。",
    },
    examples: [
      {
        file: "form", title: basic,
        hint: {
          vi: "Bấm “Lưu mặt hàng” khi chưa nhập gì: các ô chưa nhập báo lỗi, và con trỏ nhảy vào ô đầu tiên trong số đó.",
          en: "Press “Lưu mặt hàng” with nothing filled in: the missing fields say so, and the cursor goes to the first of them.",
          ja: "何も入力せずに「Lưu mặt hàng」を押すと、未入力の欄にエラーが出て、カーソルが最初の欄に移ります。",
        },
      },
      {
        file: "form-choices", title: { vi: "Các ô chọn", en: "Choosing from a list", ja: "一覧から選ぶ" },
        hint: {
          vi: "Mở “Nhà cung cấp” rồi gõ “hoa chat”: danh sách còn Hóa chất Đông Lâm.",
          en: "Open “Nhà cung cấp” and type “hoa chat”: Hóa chất Đông Lâm is what is left.",
          ja: "「Nhà cung cấp」を開いて「hoa chat」と入力すると、Hóa chất Đông Lâmだけが残ります。",
        },
      },
      {
        file: "form-textarea", title: { vi: "Ô nhiều dòng, có đếm ký tự", en: "Several lines, with a character count", ja: "文字数を表示する複数行の入力" },
        hint: {
          vi: "Gõ thêm chữ: số ký tự ở góc ô đổi theo.",
          en: "Type something: the character count follows.",
          ja: "文字を入力すると、文字数の表示が変わります。",
        },
      },
    ],
    rules: {
      vi: [
        "Kiểm tra khi người dùng rời ô, không báo lỗi lúc họ đang gõ lần đầu (`mode: \"onTouched\"`).",
        "Mặc định ô nào cũng bắt buộc. Ô không bắt buộc thì ghi rõ bằng `note`.",
        "Lỗi nói cần nhập gì: “Nhập số lớn hơn 0”, không phải “Không hợp lệ”.",
        "Ngày gõ được 22/12/2026, 22-12-26 hoặc 22122026. Gõ “1.5” vào ô số nguyên sẽ báo lỗi, không bị hiểu thành 15.",
        "Danh sách trên khoảng mười lựa chọn thì dùng ô có tìm kiếm.",
        "Số nguyên lớn hơn 0: không cần truyền `decimals` cho `NumberInput` (mặc định là 0), và dùng `positiveNumber` trong schema.",
        "Giá trị đã lưu nhưng không còn trong `options` (đã ngừng dùng, hoặc chưa tải xong) vẫn được giữ và hiện ra. Truyền `labelOf` để hiện tên thay cho id.",
      ],
      en: [
        "Check a field when someone leaves it, not while they type for the first time (`mode: \"onTouched\"`).",
        "Every field is required unless its `note` says otherwise.",
        "An error says what to enter: “Enter a number above 0”, not “Invalid”.",
        "Dates can be typed as 22/12/2026, 22-12-26 or 22122026. “1.5” in a whole-number field is an error, never read as 15.",
        "With more than about ten choices use the searchable field.",
        "For a whole number above 0: `NumberInput` with its default `decimals` of 0, and `positiveNumber` in the schema.",
        "A saved value that is not among the `options`, such as an archived one, is kept and shown. Pass `labelOf` to show its name and not its id.",
      ],
      ja: [
        "入力チェックは、入力欄を離れたときに行います。初めて入力している途中には行いません（`mode: \"onTouched\"`）。",
        "`note`で示さない限り、すべての項目が必須です。",
        "エラーには何を入力すべきかを書きます。「無効です」ではなく「0より大きい数値を入力してください」とします。",
        "日付は22/12/2026、22-12-26、22122026のように入力できます（日本語では年、月、日の順）。整数の欄に「1.5」と入力するとエラーになり、15とは解釈されません。",
        "選択肢が10個程度を超える場合は、検索できる選択欄を使います。",
        "0より大きい整数には、`decimals`を既定値（0）のままにした`NumberInput`と、スキーマの`positiveNumber`を使います。",
        "保存済みの値が`options`にない場合（廃止された項目や、まだ読み込まれていない項目など）も、値は残り、画面に表示されます。`labelOf`を渡すと、IDの代わりに名前を表示します。",
      ],
    },
  },
  {
    id: "form-dialog",
    title: "Form dialog",
    group: "input",
    summary: { vi: "Form ngắn mở trong hộp thoại, ngay trên danh sách đang xem.", en: "A short form in a dialog, over the list it belongs to.", ja: "一覧の上に開くダイアログ内の短いフォーム。" },
    examples: [
      {
        file: "form-dialog", title: basic, small: true,
        hint: {
          vi: "Nhập tên và mã số thuế 10 chữ số rồi bấm “Thêm nhà cung cấp”. Lần gửi đầu cố ý báo lỗi để bạn thấy dữ liệu đã nhập vẫn còn. Gửi lại là được.",
          en: "Fill in a name and a tax code of 10 digits, then send. The first try fails on purpose, to show that nothing you typed is lost. Send again and it works.",
          ja: "会社名と10桁の税番号を入力して送信してください。入力内容が消えないことを示すため、最初の1回はわざと失敗します。もう一度送信すると成功します。",
        },
      },
    ],
    rules: {
      vi: [
        "Tối đa khoảng mười ô. Dài hơn thì làm trang riêng.",
        "Tiêu đề và nút lưu ghi cùng một việc: “Thêm nhà cung cấp”, không ghi “OK”.",
        "Đã nhập mà đóng thì hỏi lại. Lưu lỗi thì hộp thoại vẫn mở và giữ nguyên những gì đã nhập. Trong ví dụ, lần lưu đầu tiên cố ý báo lỗi.",
      ],
      en: [
        "About ten fields at most. A longer form gets a page.",
        "The title and the save button name the same thing: “Add supplier”, not “OK”.",
        "Closing with something entered asks first. When saving fails the dialog stays open and keeps what was entered. In the example the first save fails on purpose.",
      ],
      ja: [
        "項目は10個程度までにします。それより長いフォームはページにします。",
        "タイトルと保存ボタンには同じ言葉を使います。「OK」ではなく「仕入先を追加」とします。",
        "入力後に閉じようとすると、先に確認します。保存に失敗した場合は、ダイアログを開いたまま入力内容を残します。例では、最初の保存がわざと失敗します。",
      ],
    },
  },
  {
    id: "file-upload",
    title: "File upload",
    group: "input",
    summary: { vi: "Kéo thả hoặc chọn file, có tiến độ, tải lại khi lỗi và bỏ từng file.", en: "Drop or choose files, with progress, retry and removal.", ja: "ファイルをドロップまたは選択します。進捗表示、再試行、削除ができます。" },
    examples: [
      {
        file: "file-upload", title: basic, small: true,
        hint: {
          vi: "Kéo một file vào khung hoặc bấm để chọn. Đây là ví dụ nên file không được gửi đi đâu.",
          en: "Drop a file here or press to choose one. This is an example: the file is not sent anywhere.",
          ja: "ファイルをドラッグするか、押して選んでください。これは例なので、ファイルはどこにも送信されません。",
        },
      },
    ],
    rules: {
      vi: ["Ghi loại file và dung lượng tối đa ngay trong ô, trước khi người dùng chọn.", "Mỗi file có kết quả riêng: một file lỗi không ảnh hưởng các file khác.", "Component chỉ kiểm tra sơ bộ. Server phải kiểm tra lại loại và dung lượng.", "Khi component unmount, ví dụ người dùng sang trang khác hoặc tab khác trong app, các file đang tải lên bị hủy. Muốn hiện lại các file đã tải xong, lưu id kèm tên file rồi truyền vào `initial`."],
      en: ["Say the types and the size limit before anyone picks a file.", "Each file has its own result: one that fails does not stop the others.", "This is only a first check. The server must check type and size again.", "Leaving the page, or a tab that removes the component, cancels what is being sent. To show finished files again keep their ids with their names and pass them as `initial`."],
      ja: [
        "使える形式とサイズの上限は、ファイルを選ぶ前に伝えます。",
        "結果はファイルごとに表示します。1つ失敗しても、他のアップロードは続きます。",
        "ここで行うのは最初の確認だけです。形式とサイズはサーバーでも必ず確認します。",
        "ページを離れたり、タブの切り替えでコンポーネントが取り除かれたりすると、送信中のファイルは中止されます。送信済みのファイルをもう一度表示するには、idとファイル名を保存しておき、`initial`に渡します。",
      ],
    },
  },
  {
    id: "settings",
    title: "Settings",
    group: "input",
    summary: { vi: "Mỗi dòng một cài đặt, đổi là áp dụng ngay.", en: "One setting per row, applied at once.", ja: "1行に1つの設定を置き、変更をすぐに反映します。" },
    examples: [{ file: "settings", title: basic }],
    rules: {
      vi: ["Không có nút lưu. Các cài đặt phải lưu cùng nhau thì dùng Form.", "Tên nói điều xảy ra khi bật: “Gửi email khi có đơn mới”, không đặt tên kiểu “Tắt email”."],
      en: ["There is no save button. Settings that must be saved together go in a Form.", "The name says what happens when it is on: “Email me about new orders”, never “Turn off email”."],
      ja: [
        "保存ボタンはありません。まとめて保存する設定はFormに置きます。",
        "設定名には、オンにしたときに起きることを書きます。「メールを無効にする」ではなく「新しい注文をメールで受け取る」とします。",
      ],
    },
  },
  {
    id: "stat-card",
    title: "Stat card",
    group: "figures",
    summary: { vi: "Một con số cần chú ý. Bấm vào để xem danh sách các bản ghi được tính trong con số đó.", en: "One number that needs attention, linked to the list behind it.", ja: "注目すべき1つの数値。クリックすると、その数値の元になった一覧が開きます。" },
    examples: [{ file: "stat-card", title: basic }],
    rules: {
      vi: ["Hai đến bốn thẻ trên một hàng, đặt đầu trang.", "`tone` cho biết thay đổi là tốt hay xấu: chi phí tăng thì mũi tên lên nhưng màu đỏ.", "Không cộng các khoản tiền khác loại tiền tệ vào một số.", "Đang tải thì bật `loading`. Tải lỗi thì để `value` là “–”."],
      en: ["Two to four in a row, at the top of the page.", "`tone` says whether a change is welcome: rising costs point up and are red.", "Never add up amounts in different currencies.", "While loading, set `loading`. When loading failed, make `value` “–”."],
      ja: [
        "1行に2〜4枚を、ページの先頭に置きます。",
        "`tone`は、変化が良いか悪いかを示します。費用の増加は、上向きの矢印でも赤で表示します。",
        "通貨の異なる金額は合計しません。",
        "読み込み中は`loading`を指定します。読み込みに失敗したときは`value`を「–」にします。",
      ],
    },
  },
  {
    id: "charts",
    title: "Charts",
    group: "figures",
    summary: { vi: "Đường, cột, tỷ trọng và thẻ biểu đồ có nút xem dạng bảng.", en: "Lines, bars, shares, and a card that can show the numbers as a table.", ja: "折れ線、棒、構成比のグラフと、数値を表でも表示できるカード。" },
    examples: [
      {
        file: "charts-bars", title: { vi: "Cột: so với một mốc", en: "Bars: against a target", ja: "棒グラフ：目標との比較" },
        hint: {
          vi: "Di chuột qua một tháng để xem số. “Xem dạng bảng” đổi biểu đồ thành bảng có cùng số liệu.",
          en: "Point at a month to read its numbers. “Xem dạng bảng” turns the chart into a table with the same figures.",
          ja: "月にマウスを重ねると数値が表示されます。「Xem dạng bảng」を押すと、同じ数値の表に切り替わります。",
        },
      },
      {
        file: "charts-trend", title: { vi: "Đường: thay đổi theo thời gian", en: "Lines: change over time", ja: "折れ線グラフ：時間に伴う推移" },
        hint: {
          vi: "Di chuột qua một tháng để xem số đơn của cả hai bộ phận cùng lúc.",
          en: "Point at a month to read both departments at once.",
          ja: "月にマウスを重ねると、2つの部門の件数が同時に表示されます。",
        },
      },
      { file: "charts-share", title: { vi: "Tỷ trọng: các phần của tổng", en: "Shares: parts of a whole", ja: "構成比：全体に占める割合" } },
    ],
    rules: {
      vi: [
        "Chọn loại biểu đồ theo điều cần xem. Thay đổi theo thời gian: `TrendChart`, hoặc `BarsChart` nếu không quá khoảng 12 kỳ. Tỷ trọng trong tổng: `ShareChart`.",
        "Mỗi biểu đồ một trục dọc. Hai đơn vị khác nhau thì tách thành hai biểu đồ.",
        "Prop `color`: `main` cho số thực tế, `compare` cho mốc để so. Các nhóm khác nhau dùng số 1 đến 5, và mỗi nhóm giữ nguyên màu khi lọc.",
        "Truyền `table` để ai cũng đọc được số chính xác.",
        "Đang tải dữ liệu thì bật `loading` cho `ChartCard`. Lazy load chính biểu đồ thì dùng `ChartCardSkeleton` làm `fallback`.",
      ],
      en: [
        "Pick by question: lines for change over time, bars for up to about twelve periods, Share chart for parts of a whole.",
        "One vertical axis per chart. Two units need two charts.",
        "`main` is what was measured, `compare` what it is compared with. Different groups use colours 1 to 5 and keep them when filtered.",
        "Pass `table` so that everyone can read the exact numbers.",
        "While data loads, set `loading` on `ChartCard`. To load the chart itself lazily, use `ChartCardSkeleton` as the `fallback`.",
      ],
      ja: [
        "知りたいことに合わせて選びます。時間に伴う推移には`TrendChart`、期間が12個程度までなら`BarsChart`も使えます。全体に占める割合には`ShareChart`を使います。",
        "縦軸は1つのグラフに1つだけです。単位が2つあるときは、グラフを2つに分けます。",
        "`color`は、実績に`main`、比較対象に`compare`を使います。異なるグループには1〜5を使い、絞り込んでも同じ色を保ちます。",
        "`table`を渡し、誰でも正確な数値を読めるようにします。",
        "データの読み込み中は、`ChartCard`に`loading`を指定します。グラフ自体を遅延読み込みする場合は、`ChartCardSkeleton`を`fallback`に使います。",
      ],
    },
  },
  {
    id: "heatmap",
    title: "Heatmap",
    group: "figures",
    summary: { vi: "Lúc nào đông, lúc nào vắng: màu càng đậm thì số càng lớn.", en: "Busy and quiet spots: the stronger the colour, the higher the number.", ja: "多い時間帯と少ない時間帯を示します。色が濃いほど数値が大きくなります。" },
    examples: [{ file: "heatmap", title: basic }],
    rules: {
      vi: ["Dùng để nhận ra quy luật, ví dụ sáng thứ Hai luôn đông. Cần so số chính xác thì dùng Data table."],
      en: ["For spotting a pattern, such as busy Monday mornings. To compare exact numbers use Data table."],
      ja: [
        "月曜の朝が忙しいといった傾向をつかむために使います。正確な数値を比べるときはData tableを使います。",
      ],
    },
  },
  {
    id: "feedback",
    title: "Toast",
    group: "feedback",
    summary: { vi: "Thông báo ngắn về việc vừa làm, có thể kèm nút hoàn tác.", en: "A short message about what just happened, with undo if needed.", ja: "操作の結果を伝える短いメッセージ。必要に応じて「元に戻す」も表示できます。" },
    examples: [
      {
        file: "toast", title: basic, small: true,
        hint: {
          vi: "Bấm “Duyệt đơn”, rồi bấm “Hoàn tác” trong thông báo vừa hiện.",
          en: "Press “Duyệt đơn”, then “Hoàn tác” in the message that appears.",
          ja: "「Duyệt đơn」を押し、表示されたメッセージの「Hoàn tác」（元に戻す）を押してください。",
        },
      },
    ],
    rules: {
      vi: [
        "Đặt `<AppToaster>` một lần ở gốc app, rồi gọi `notify` ở bất kỳ đâu.",
        "Thành công thì tự ẩn. Lỗi thì ở lại đến khi người dùng đóng.",
        "Thao tác hoàn tác được thì làm ngay và cho nút “Hoàn tác”, không hỏi trước.",
      ],
      en: [
        "Put `<AppToaster>` once at the root of the app, then call `notify` anywhere.",
        "Success leaves by itself. An error stays until it is closed.",
        "If a step can be undone, do it at once and offer “Undo” instead of asking first.",
      ],
      ja: [
        "アプリの最上位に`<AppToaster>`を1つ置けば、どこからでも`notify`を呼び出せます。",
        "成功のメッセージは自動で消えます。エラーは閉じるまで残ります。",
        "元に戻せる操作は、確認せずにすぐ実行し、「元に戻す」を表示します。",
      ],
    },
  },
  {
    id: "confirm-dialog",
    title: "Confirm dialog",
    group: "feedback",
    summary: { vi: "Hỏi lại trước một thao tác không hoàn tác được.", en: "Asks before a step that cannot be undone.", ja: "元に戻せない操作の前に確認します。" },
    examples: [
      {
        file: "confirm-dialog", title: basic, small: true,
        hint: {
          vi: "Bấm “Xóa đơn nháp”: focus nằm ở nút “Giữ lại”, nên lỡ nhấn Enter cũng không xóa gì.",
          en: "Press “Xóa đơn nháp”: the focus is on “Giữ lại”, so an accidental Enter deletes nothing.",
          ja: "「Xóa đơn nháp」を押すと、フォーカスは「Giữ lại」（残す）にあるため、誤ってEnterを押しても削除されません。",
        },
      },
    ],
    rules: {
      vi: ["Tiêu đề là câu hỏi, phần mô tả nói sẽ mất gì.", "Tên nút nói rõ việc sẽ làm: “Xóa đơn” và “Giữ lại”, không dùng “Có” và “Không”.", "Xóa dữ liệu thì đặt `tone=\"danger\"`.", "Truyền `pending` trong lúc đang xử lý: hộp thoại không đóng, bấm thêm không có tác dụng và focus vẫn ở nút. Nếu lỗi thì truyền `error`."],
      en: ["The title is the question. The text says what will be lost.", "Buttons say what they do: “Delete order” and “Keep it”, not “Yes” and “No”.", "Deleting uses `tone=\"danger\"`.", "Pass `pending` while the step runs: the dialog stays, a second press does nothing, and the focus stays on the button. When it fails pass `error`."],
      ja: [
        "タイトルは質問文にし、本文には何が失われるかを書きます。",
        "ボタンには動作を書きます。「はい」「いいえ」ではなく「注文を削除」「残す」とします。",
        "削除には`tone=\"danger\"`を使います。",
        "処理中は`pending`を渡します。ダイアログは開いたままで、もう一度押しても何も起きず、フォーカスもボタンに残ります。失敗したら`error`を渡します。",
      ],
    },
  },
  {
    id: "page-states",
    title: "Page states",
    group: "feedback",
    summary: { vi: "Khi không có nội dung để hiện: đang trống, tải lỗi, đang tải, và cả trang lỗi.", en: "When there is nothing to show: empty, failed, loading, or a whole page in error.", ja: "表示する内容がないときの画面。空の状態、読み込み失敗、読み込み中、ページ全体のエラーに対応します。" },
    examples: [
      { file: "page-states", title: { vi: "Trong một khung", en: "In a panel", ja: "パネルの中" } },
      { file: "error-page", title: { vi: "Cả trang", en: "A whole page", ja: "ページ全体" } },
    ],
    rules: {
      vi: [
        "Trống thì nói lý do và việc nên làm tiếp: chưa có đơn nào thì cho tạo đơn, lọc không ra thì cho bỏ bộ lọc.",
        "Lỗi thì nói phần nào không tải được và cho thử lại. Không hiện thông báo kỹ thuật.",
        "Chỉ một khung bị lỗi thì giữ nguyên phần còn lại của trang.",
      ],
      en: [
        "Empty: say why and what to do next. No orders yet offers to create one, no match offers to clear the filters.",
        "Failed: say what did not load and offer to try again. No technical message.",
        "When only one panel fails, keep the rest of the page.",
      ],
      ja: [
        "空のときは、理由と次にできることを伝えます。注文がまだなければ作成ボタンを、条件に一致しなければ絞り込みの解除を表示します。",
        "失敗したときは、読み込めなかった部分を伝え、再試行できるようにします。技術的なメッセージは表示しません。",
        "1つのパネルだけが失敗したときは、ページの他の部分をそのまま残します。",
      ],
    },
  },
  {
    id: "skeletons",
    title: "Skeletons",
    group: "feedback",
    summary: {
      vi: "Khung xám giữ chỗ khi đang tải dữ liệu hoặc lazy load. Khung cao bằng component thật nên trang không bị nhảy khi tải xong.",
      en: "Grey shapes that keep the place while data or lazy code loads. As high as the real component, so the page does not jump.",
      ja: "データの読み込み中や遅延読み込み中に、表示場所を確保するグレーの枠。実際のコンポーネントと同じ高さなので、読み込みが終わってもページがずれません。",
    },
    examples: [
      {
        file: "skeletons-lazy", title: { vi: "Lazy load với Suspense", en: "Lazy loading with Suspense", ja: "Suspenseによる遅延読み込み" },
        hint: {
          vi: "Bấm “Xem biểu đồ”: trong lúc tải có khung xám cao bằng biểu đồ, nên khi biểu đồ hiện ra trang không bị giật.",
          en: "Press “Xem biểu đồ”: the grey shape is as high as the chart, so nothing jumps when the chart arrives.",
          ja: "「Xem biểu đồ」を押すと、グラフと同じ高さのスケルトンが表示されるため、グラフが出てもページはずれません。",
        },
      },
      {
        file: "skeletons-data", title: { vi: "Đang tải dữ liệu", en: "While data loads", ja: "データの読み込み中" },
        hint: {
          vi: "Bấm “Tải lại”: tiêu đề của hai thẻ vẫn còn, chỉ số liệu và biểu đồ chuyển sang trạng thái đang tải.",
          en: "Press “Tải lại”: the titles of the cards stay, only the figures and the chart go back to loading.",
          ja: "「Tải lại」を押すと、カードのタイトルは残り、数値とグラフだけが読み込み中になります。",
        },
      },
      { file: "skeletons-custom", title: { vi: "Tự ghép skeleton cho layout riêng", en: "A skeleton for a layout of your own", ja: "独自レイアウトのスケルトン" } },
      { file: "skeletons", title: { vi: "Các skeleton có sẵn", en: "The ready-made ones", ja: "用意されているスケルトン" } },
    ],
    rules: {
      vi: [
        "Code của component chưa tải về (`lazy`, `Suspense`): dùng skeleton trong file này làm `fallback`. File này không import component thật, nên không kéo theo thư viện biểu đồ vào bundle.",
        "Component đã tải xong, chỉ còn chờ dữ liệu: dùng prop `loading` của `StatCard`, `ChartCard` và `DataTable`. Trong lúc chờ, tiêu đề và nút vẫn hiển thị.",
        "Trang tải theo route thì dùng `PageSkeleton`, đặt bên trong `AppShell` để menu không biến mất.",
        "Nhiều skeleton hiện cùng lúc thì bọc chung trong một `LoadingGroup`, để trình đọc màn hình chỉ báo đang tải một lần. `PageSkeleton` đã bọc sẵn `LoadingGroup`.",
        "Truyền số dòng gần với số dòng thật để trang không bị nhảy. Với bảng, đặt `rows` bằng số dòng mỗi trang.",
        "Layout riêng thì tự ghép: `SkeletonLine` cho một dòng chữ, `Skeleton` của shadcn cho ảnh và nút. Chiều cao của `SkeletonLine` tự lấy theo chiều cao dòng chữ của thẻ cha, nên chỉ cần đặt chiều rộng.",
        "`ChartCard` có sẵn skeleton dạng cột, cao bằng `TrendChart` và `BarsChart`. Với loại biểu đồ khác thì truyền skeleton riêng qua prop `skeleton`, chẳng hạn `HeatmapSkeleton`.",
        "Tải lỗi thì thay bằng `ErrorState`, không để khung xám chạy mãi.",
      ],
      en: [
        "The component's code is not there yet (`lazy`, `Suspense`): use a skeleton from this file as the `fallback`. It imports none of the components it stands in for, so it brings no chart library.",
        "The code is there and only data is missing: `StatCard`, `ChartCard` and `DataTable` take `loading`, and keep their title and buttons.",
        "For a route that loads on demand use `PageSkeleton`, inside `AppShell`, so that the menu stays.",
        "Put what loads together in one `LoadingGroup`, so that a screen reader says it once. `PageSkeleton` has one.",
        "Pass a number of rows close to the real one, such as the table's page size for `rows`.",
        "For a layout of your own: `SkeletonLine` for a line of text, shadcn's `Skeleton` for pictures and buttons. `SkeletonLine` takes its height from the line height of its parent, so it only needs a width.",
        "`ChartCard` has grey bars as high as `TrendChart` and `BarsChart`. For another kind of chart pass your own in `skeleton`, such as a `HeatmapSkeleton`.",
        "When loading fails, show an `ErrorState` instead. Never leave the grey shapes running.",
      ],
      ja: [
        "コンポーネントのコードがまだ読み込まれていないとき（`lazy`、`Suspense`）は、このファイルのスケルトンを`fallback`に使います。このファイルは実際のコンポーネントをインポートしないので、このファイルが原因でグラフのライブラリが読み込まれることはありません。",
        "コンポーネントは読み込み済みで、データだけを待つときは、`StatCard`、`ChartCard`、`DataTable`の`loading`を使います。待っている間も、タイトルとボタンは表示されたままです。",
        "ルートごとに読み込むページには`PageSkeleton`を使います。メニューが消えないように、`AppShell`の中に置きます。",
        "同時に表示するスケルトンは、1つの`LoadingGroup`で囲みます。スクリーンリーダーの読み上げが1回で済みます。`PageSkeleton`は最初から`LoadingGroup`で囲まれています。",
        "ページがずれないように、実際に近い行数を渡します。表の場合は、`rows`を1ページの行数に合わせます。",
        "独自のレイアウトは自分で組み立てます。文字の行には`SkeletonLine`、画像やボタンにはshadcnの`Skeleton`を使います。`SkeletonLine`の高さは親要素の行の高さに合うので、幅だけを指定します。",
        "`ChartCard`には、`TrendChart`や`BarsChart`と同じ高さの棒グラフ型のスケルトンが付いています。他の種類のグラフでは、`HeatmapSkeleton`などを`skeleton`に渡します。",
        "読み込みに失敗したら`ErrorState`に切り替え、スケルトンを表示したままにしません。",
      ],
    },
  },
  {
    id: "notification-center",
    title: "Notification center",
    group: "feedback",
    summary: { vi: "Nút chuông ở thanh trên và danh sách việc đang chờ người dùng.", en: "The bell in the top bar and the list of what waits for this person.", ja: "トップバーのベルのボタンと、ユーザーの対応を待つ項目の一覧。" },
    examples: [
      {
        file: "notification-center", title: basic, small: true,
        hint: {
          vi: "Bấm chuông rồi bấm thông báo PO-1042: số thông báo chưa đọc trên chuông biến mất.",
          en: "Press the bell, then the notice of PO-1042: the count of unread notices goes away.",
          ja: "ベルを押してPO-1042の通知を押すと、ベルの未読件数が消えます。",
        },
      },
    ],
    rules: {
      vi: ["Chỉ dành cho việc người dùng cần xử lý, không đưa tin tức hay mẹo dùng vào đây.", "Mở danh sách không tự đánh dấu đã đọc.", "Kết quả của việc vừa làm thì dùng Toast."],
      en: ["Only for what needs this person, not for news or tips.", "Opening the list does not mark everything as read.", "The result of what someone just did is a Toast."],
      ja: [
        "ユーザーの対応が必要なものだけを表示し、ニュースや使い方のヒントには使いません。",
        "一覧を開いただけでは既読になりません。",
        "直前の操作の結果にはToastを使います。",
      ],
    },
  },
  {
    id: "auth",
    title: "Sign-in pages",
    group: "pages",
    summary: { vi: "Khung cho các trang trước khi đăng nhập, ô mật khẩu và ô mã xác nhận.", en: "The frame for pages before signing in, a password field and a code field.", ja: "ログイン前のページの枠組み、パスワードの入力欄、確認コードの入力欄。" },
    examples: [{ file: "auth", title: basic, framed: true }],
    rules: {
      vi: ["Đăng nhập sai thì báo “Email hoặc mật khẩu không đúng”, không nói rõ sai cái nào.", "Mã xác nhận nhập trong một ô duy nhất, nên dán được cả mã.", "Yêu cầu của mật khẩu mới ghi sẵn dưới ô, không chờ nhập sai mới báo."],
      en: ["A failed sign-in never says whether the email or the password was wrong.", "A code is one field, so it can be pasted.", "The rules for a new password stand under the field from the start."],
      ja: [
        "ログインに失敗したとき、メールアドレスとパスワードのどちらが違うかは伝えません。",
        "確認コードは1つの入力欄なので、貼り付けできます。",
        "新しいパスワードの条件は、最初から入力欄の下に表示します。",
      ],
    },
  },
  {
    id: "plans",
    title: "Plans",
    group: "pages",
    summary: { vi: "Thẻ giá và bảng so sánh các gói.", en: "Price cards and a table that compares the plans.", ja: "料金プランのカードと、プランの比較表。" },
    examples: [
      { file: "plans", title: basic },
      { file: "plans-table", title: { vi: "Bảng so sánh", en: "Comparison table", ja: "比較表" } },
    ],
    rules: {
      vi: ["Nhiều nhất bốn gói, chỉ một gói được đề xuất.", "Giá ghi rõ loại tiền và kỳ thanh toán, và nói đã gồm VAT chưa."],
      en: ["Four plans at most, one of them recommended.", "A price has its currency and period. Say whether VAT is included."],
      ja: [
        "プランは4つまでにし、1つをおすすめとして示します。",
        "価格には通貨と期間を付け、税込みか税抜きかを明記します。",
      ],
    },
  },
  {
    id: "action-tile",
    title: "Action tile",
    group: "pages",
    summary: { vi: "Ô bấm cỡ lớn dẫn tới những việc chính, ví dụ tạo đơn hoặc nhập kho.", en: "A large button or link for what people come to a page to do.", ja: "そのページでよく行う操作のための、大きなボタンまたはリンク。" },
    examples: [{ file: "action-tile", title: basic }],
    rules: {
      vi: ["Từ bốn đến tám ô. Ít hơn thì đặt nút cạnh tiêu đề trang.", "Các ô trông giống nhau, không ô nào nổi hơn."],
      en: ["Four to eight tiles. With fewer, put buttons beside the page title.", "All tiles look the same; none stands out."],
      ja: [
        "4〜8個並べます。それより少ない場合は、ページタイトルの横にボタンを置きます。",
        "すべて同じ見た目にし、1つだけ目立たせることはしません。",
      ],
    },
  },
  {
    id: "callout",
    title: "Callout",
    group: "feedback",
    summary: {
      vi: "Thông báo nằm ngay trong trang, chỉ mất khi vấn đề đã được xử lý xong.",
      en: "A notice inside the page that stays until its reason is gone.",
      ja: "原因が解消されるまでページ内に表示し続けるお知らせ。",
    },
    examples: [
      { file: "callout", title: basic },
    ],
    rules: {
      vi: [
        "Tiêu đề ghi việc gì đang xảy ra, phần dưới ghi ảnh hưởng và cách xử lý.",
        "Kết quả của thao tác vừa bấm thì dùng Toast. Callout dành cho tình trạng của trang hoặc của bản ghi.",
        "Mỗi khu vực trên trang chỉ đặt một thông báo. Có nhiều việc cần chú ý thì gom vào một cái kèm link tới danh sách.",
        "Thông báo hiện ra sau thao tác của người dùng thì thêm `announce` để trình đọc màn hình đọc lên ngay.",
      ],
      en: [
        "The title says what is going on, the text below says what it affects and what to do.",
        "For the result of what was just pressed use a toast. A callout is about the state of the page or the record.",
        "One notice in one place. Put several matters into one, with a link to the list.",
        "Add `announce` to one that comes up after something the person did, so a screen reader reads it at once.",
      ],
      ja: [
        "タイトルには何が起きているかを、本文には影響と対処方法を書きます。",
        "ボタンを押した結果にはToastを使います。Calloutは、ページやデータの状態を伝えるためのものです。",
        "1か所に出すお知らせは1つです。複数ある場合は1つにまとめ、一覧へのリンクを付けます。",
        "ユーザーの操作のあとに表示されるものには`announce`を付けます。スクリーンリーダーがすぐに読み上げます。",
      ],
    },
  },
  {
    id: "live-status",
    title: "Live status",
    group: "figures",
    summary: {
      vi: "Cho biết số liệu trên trang được lấy lúc nào, kèm nút tải lại.",
      en: "Says when the figures on the page were taken, with a button to load them again.",
      ja: "ページの数値がいつの時点のものかを示し、再読み込みのボタンを付けます。",
    },
    examples: [
      { file: "live-status", title: basic, small: true },
    ],
    rules: {
      vi: [
        "Đặt cạnh tiêu đề trang tổng quan hoặc báo cáo.",
        "Ghi giờ cụ thể, như “Số liệu lúc 19:26”. Không ghi “trực tiếp” khi số liệu không tự cập nhật.",
      ],
      en: [
        "Put it beside the title of a dashboard or a report.",
        "Give the time, as in “Figures from 19:26”. Do not say “live” when they do not update by themselves.",
      ],
      ja: [
        "ダッシュボードやレポートのタイトルの横に置きます。",
        "「19:26時点の数値」のように時刻を書きます。自動で更新されない場合は「リアルタイム」と書きません。",
      ],
    },
  },
  {
    id: "segmented-control",
    title: "Segmented control",
    group: "input",
    summary: {
      vi: "Chọn một trong vài lựa chọn, tất cả đều hiện sẵn. Lọc theo trạng thái, đổi kỳ xem, hoặc chọn cho từng dòng trong bảng.",
      en: "One choice out of a few, all in view: a status filter, a period, or a choice per row of a table.",
      ja: "すべての選択肢を見せて、その中から1つを選びます。ステータスの絞り込み、期間、表の行ごとの選択に使います。",
    },
    examples: [
      { file: "segmented-control", title: basic, small: true },
      {
        file: "segmented-control-table", title: { vi: "Nhập ngay trong bảng", en: "Data entry in a table", ja: "表の中でのデータ入力" },
        hint: {
          vi: "Chọn điểm danh cho Đỗ Minh Châu: dòng đó không còn tô vàng và nút “Lưu điểm danh” bấm được.",
          en: "Choose something for Đỗ Minh Châu: the row is no longer yellow, and “Lưu điểm danh” can be pressed.",
          ja: "Đỗ Minh Châuの出欠を選ぶと、行の黄色が消え、「Lưu điểm danh」を押せるようになります。",
        },
      },
    ],
    rules: {
      vi: [
        "Hai đến năm lựa chọn, tên ngắn. Nhiều hơn thì dùng SelectInput.",
        "Con số trong ngoặc là số bản ghi sẽ thấy khi chọn mục đó.",
        "Mỗi phần của trang có địa chỉ riêng thì dùng Page tabs.",
        "Dùng trong bảng thì `label` phải có tên của dòng, ví dụ “Điểm danh Lê Quang Huy”.",
      ],
      en: [
        "Two to five choices with short names. For more use a SelectInput.",
        "The number in brackets is how many records that choice shows.",
        "When each part of the page has its own address, use Page tabs.",
        "In a table the `label` includes the name of the row, such as “Attendance of Lê Quang Huy”.",
      ],
      ja: [
        "選択肢は2〜5個で、名前は短くします。それより多い場合はSelectInputを使います。",
        "かっこ内の数字は、その選択肢で表示される件数です。",
        "ページの各部分が別々のURLを持つ場合は、Page tabsを使います。",
        "表の中では、「Lê Quang Huyさんの出勤状況」のように`label`に行の名前を含めます。",
      ],
    },
  },
  {
    id: "meter",
    title: "Meter",
    group: "figures",
    summary: {
      vi: "Meter cho biết đã dùng bao nhiêu trên tổng số. RankedBars so sánh vài mục với nhau bằng thanh ngang.",
      en: "A bar for how much of an amount is used, and a list of bars that compares a few things.",
      ja: "上限に対する使用量を示すバーと、いくつかの項目を比べる棒の一覧。",
    },
    examples: [
      { file: "meter", title: basic, small: true },
      { file: "ranked-bars", title: { vi: "So sánh nhiều mục", en: "Comparing several things", ja: "複数の項目を比較" } },
    ],
    rules: {
      vi: [
        "Luôn ghi con số cụ thể bên cạnh thanh.",
        "Chỉ đổi màu khi mức đó cần chú ý, và ghi rõ lý do trong `text`: “23 / 24 kệ, sắp đầy”.",
        "Việc đang chạy như tải file thì dùng thanh tiến độ (Progress), không dùng Meter.",
        "RankedBars dùng cho tối đa khoảng mười mục, xếp từ lớn đến nhỏ. Nhiều hơn thì dùng Data table.",
      ],
      en: [
        "The exact number always stands beside the bar.",
        "Change the colour only when the level needs attention, and say why in `text`: “23 / 24 racks, nearly full”.",
        "For work that is running, such as an upload, use a progress bar.",
        "RankedBars takes about ten things at most, largest first. For more use a Data table.",
      ],
      ja: [
        "バーの横には、必ず正確な数値を表示します。",
        "色を変えるのは注意が必要な量になったときだけにし、理由を`text`に書きます。例：「23 / 24ラック、ほぼ満杯」。",
        "アップロードなど、進行中の処理にはプログレスバーを使います。",
        "RankedBarsは10項目程度まで、大きい順に並べます。それより多い場合はData tableを使います。",
      ],
    },
  },
  {
    id: "tag-list",
    title: "Tag list",
    group: "lists",
    summary: {
      vi: "Nhiều giá trị ngắn trong một ô. Phần không đủ chỗ gom vào nút “+3”, bấm vào thì xem được.",
      en: "Several short values in one cell. What does not fit is behind “+3”.",
      ja: "1つのセルに短い値を複数表示します。入りきらないものは「+3」の中に入ります。",
    },
    examples: [
      {
        file: "tag-list", title: basic, small: true,
        hint: {
          vi: "Bấm “+3” để xem ba nhóm còn lại.",
          en: "Press “+3” to see the other three.",
          ja: "「+3」を押すと、残りの3つが表示されます。",
        },
      },
    ],
    rules: {
      vi: [
        "Dùng cho nhóm, nhãn, kỹ năng. Trạng thái của bản ghi thì dùng Status badge.",
        "Trong bảng nên hiện tối đa hai mục để các dòng cao bằng nhau.",
      ],
      en: [
        "For groups, labels and skills. The status of a record is a Status badge.",
        "In a table show two at most, so that all rows have the same height.",
      ],
      ja: [
        "グループ、ラベル、スキルなどに使います。データの状態にはStatus badgeを使います。",
        "表の中では2つまで表示し、行の高さをそろえます。",
      ],
    },
  },
  {
    id: "week-schedule",
    title: "Week schedule",
    group: "lists",
    summary: {
      vi: "Lịch một tuần theo khung giờ: ca làm, lớp học, phòng họp. Mục đã đổi lịch, mục đã hủy và sự kiện đều có biểu tượng và chữ riêng.",
      en: "A week by time slot: shifts, classes, rooms. Moved, cancelled and special entries have their own icon and word.",
      ja: "時間帯ごとの1週間の予定表。シフト、授業、部屋の予約に使います。変更、中止、イベントには専用のアイコンと文字が付きます。",
    },
    examples: [
      { file: "week-schedule", title: basic },
    ],
    rules: {
      vi: [
        "Hàng là khung giờ, cột là ngày. Lịch theo tháng thì dùng Month calendar.",
        "Mục đã hủy vẫn hiện, có gạch ngang và chữ “Đã hủy”, để ai đã xem lịch cũ biết là có thay đổi.",
        "Màn hình hẹp thì bảng cuộn ngang, cột giờ luôn đứng yên bên trái.",
        "Bấm vào một mục thì mở Detail panel, lịch vẫn hiện bên cạnh.",
      ],
      en: [
        "Rows are time slots, columns are days. For a month use the Month calendar.",
        "A cancelled entry stays, struck through and marked “Cancelled”, so whoever saw the old plan knows it changed.",
        "On a narrow screen the table scrolls sideways and the times stay at the left.",
        "Opening an entry shows a Detail panel, with the schedule still beside it.",
      ],
      ja: [
        "行が時間帯、列が曜日です。1か月分の予定にはMonth calendarを使います。",
        "中止になった予定は消さず、取り消し線と「中止」の文字を付けて残します。以前の予定を見た人にも、変更されたことが伝わります。",
        "狭い画面では表が横にスクロールし、時間帯の列は左に固定されます。",
        "予定を選ぶと、予定表の横にDetail panelを表示します。",
      ],
    },
  },
  {
    id: "media-card",
    title: "Media card",
    group: "lists",
    summary: {
      vi: "Thẻ có ảnh cho sản phẩm, khóa học, sự kiện. Nhóm này còn có Thumbnail: ảnh nhỏ để dùng trong bảng và danh sách.",
      en: "A card with a picture for products, courses and events. Thumbnail is the small picture for tables and lists.",
      ja: "商品、コース、イベント向けの画像付きカード。Thumbnailは、表や一覧に使う小さな画像です。",
    },
    examples: [
      { file: "media-card", title: basic },
    ],
    rules: {
      vi: [
        "Dùng khi người ta nhận ra bản ghi nhờ ảnh. Cần so sánh số liệu thì dùng Data table.",
        "Bấm đâu trên thẻ cũng mở bản ghi. Các nút trong `actions` vẫn bấm riêng được.",
        "Chưa có ảnh hoặc ảnh không tải được thì hiện biểu tượng, kích thước thẻ không đổi.",
        "`imageAlt` để trống khi ảnh không cho biết gì thêm ngoài tiêu đề.",
      ],
      en: [
        "For records that people know by their picture. To compare figures use a Data table.",
        "Pressing anywhere on the card opens the record. Buttons in `actions` work on their own.",
        "Without a picture, or when it does not load, an icon takes its place and the card keeps its size.",
        "Leave `imageAlt` empty when the picture says no more than the title.",
      ],
      ja: [
        "画像で見分けるデータに使います。数値を比べるときはData tableを使います。",
        "カードのどこを押しても、そのデータが開きます。`actions`内のボタンは個別に動作します。",
        "画像がない場合や読み込めない場合は、代わりにアイコンを表示し、カードの大きさは変わりません。",
        "画像がタイトル以上の情報を持たないときは、`imageAlt`を空にします。",
      ],
    },
  },
  {
    id: "period-stepper",
    title: "Period stepper",
    group: "input",
    summary: {
      vi: "Nút lùi, tiến một tuần, một tháng hoặc một năm, và nút quay về kỳ hiện tại.",
      en: "Buttons to go one week, month or year back or forward, and one back to the current period.",
      ja: "週、月、年を1つずつ前後に移動するボタンと、現在の期間に戻るボタン。",
    },
    examples: [
      {
        file: "period-stepper", title: basic, small: true,
        hint: {
          vi: "Lùi về một tháng: nút “Tháng này” hiện ra. Không chọn được tháng ở tương lai.",
          en: "Go back a month: the button “Tháng này” appears. A month after this one cannot be chosen.",
          ja: "1か月前に戻ると、「Tháng này」（今月）ボタンが表示されます。今月より後の月は選べません。",
        },
      },
    ],
    rules: {
      vi: [
        "Dùng cho trang luôn xem theo từng kỳ: lịch, bảng công, bảng lương. Lọc theo khoảng ngày bất kỳ thì dùng Date range picker.",
        "Kỳ đang xem nên nằm trên URL để gửi link cho người khác.",
        "Không còn kỳ trước hoặc kỳ sau thì không truyền `onPrevious` hoặc `onNext`, nút tương ứng sẽ bị disable.",
      ],
      en: [
        "For pages that always show one period: a calendar, a timesheet, a payroll. For any range of days use a Date range picker.",
        "Keep the period in the URL, so that it can be shared.",
        "Where there is nothing earlier or later, leave out `onPrevious` or `onNext` and the button turns grey.",
      ],
      ja: [
        "カレンダー、勤務表、給与など、常に1つの期間を表示するページに使います。任意の期間を選ぶ場合は、日付の範囲を選ぶDateRangePickerを使います。",
        "期間をURLに保存し、共有できるようにします。",
        "前後に期間がないときは`onPrevious`や`onNext`を渡しません。ボタンがグレーになります。",
      ],
    },
  },
  {
    id: "choice-cards",
    title: "Choice cards",
    group: "input",
    summary: {
      vi: "Chọn một trong vài phương án, mỗi phương án có một dòng giải thích.",
      en: "One choice out of a few, each with a line that explains it.",
      ja: "それぞれに説明が付いた選択肢から1つを選びます。",
    },
    examples: [
      {
        file: "choice-cards", title: basic,
        hint: {
          vi: "Bấm một thẻ, rồi dùng phím mũi tên để đổi lựa chọn.",
          en: "Press a card, then use the arrow keys to change the choice.",
          ja: "カードを押した後、矢印キーで選択を変えられます。",
        },
      },
    ],
    rules: {
      vi: [
        "Dùng khi người chọn cần đọc giải thích mới quyết định được. Tên đã đủ rõ thì dùng Segmented control hoặc SelectInput.",
        "Đặt trong FormField như các ô nhập khác. Truyền vào `label` đúng nhãn đã đặt ở FormField.",
        "Phương án không chọn được thì để mờ và ghi lý do ở dòng giải thích.",
      ],
      en: [
        "For a choice that needs its explanation. When the names say enough, use a Segmented control or a SelectInput.",
        "It goes in a FormField like any other. `label` has the same words as the field's label.",
        "Disable a choice that is not open, and say why in its explanation.",
      ],
      ja: [
        "説明を読まないと選べない場合に使います。名前だけでわかる場合は、Segmented controlかSelectInputを使います。",
        "他の入力欄と同じようにFormFieldの中に置きます。`label`は入力欄のラベルと同じ文言にします。",
        "選べない選択肢は無効にし、理由を説明文に書きます。",
      ],
    },
  },
  {
    id: "image-upload",
    title: "Image upload",
    group: "input",
    summary: {
      vi: "Chọn một ảnh cho bản ghi và xem trước ngay. Có hiện tiến độ tải lên, đổi hoặc bỏ ảnh được.",
      en: "One picture for a record, seen at once, with progress, change and remove.",
      ja: "データに付ける1枚の画像。選ぶとすぐに表示され、進捗の確認、変更、削除ができます。",
    },
    examples: [
      {
        file: "image-upload", title: basic, small: true,
        hint: {
          vi: "Chọn một ảnh JPG hoặc PNG: ảnh hiện ra ngay tại đây và không được gửi đi đâu.",
          en: "Choose a JPG or PNG: it shows here and is not sent anywhere.",
          ja: "JPGまたはPNGを選ぶと、ここに表示されます。どこにも送信されません。",
        },
      },
    ],
    rules: {
      vi: [
        "Chỉ dùng cho một ảnh: ảnh đại diện, ảnh sản phẩm, ảnh bìa. Nhiều file thì dùng File upload.",
        "Ghi loại ảnh và dung lượng tối đa ở `hint`, trước khi người dùng chọn.",
        "Component chỉ kiểm tra sơ bộ. Server phải kiểm tra lại loại và dung lượng.",
      ],
      en: [
        "For one picture: a portrait, a product, a cover. For several files use File upload.",
        "Say the types and the size limit in `hint`, before anyone chooses.",
        "This is only a first check. The server must check type and size again.",
      ],
      ja: [
        "顔写真、商品、カバーなど、1枚だけの画像に使います。複数のファイルにはFile uploadを使います。",
        "使える形式とサイズの上限は、選ぶ前に`hint`で伝えます。",
        "ここで行うのは最初の確認だけです。形式とサイズはサーバーでも必ず確認します。",
      ],
    },
  },
  {
    id: "line-items",
    title: "Line items",
    group: "input",
    summary: {
      vi: "Các dòng nhập trong form, thêm và xóa được: hàng hóa của một đơn, các ca trong tuần.",
      en: "Lines within a form that can be added and removed: the goods of an order, the shifts of a week.",
      ja: "フォームの中で追加・削除できる行。注文の品目や、1週間のシフトの入力に使います。",
    },
    examples: [
      {
        file: "line-items", title: basic,
        hint: {
          vi: "Đổi số lượng: thành tiền và tổng cộng tính lại ngay. Bấm “Thêm dòng” thì con trỏ vào ô đầu của dòng mới.",
          en: "Change the quantity: the amount and the total follow. “Thêm dòng” puts the cursor in the first field of the new line.",
          ja: "数量を変えると、金額と合計がすぐに再計算されます。「Thêm dòng」を押すと、カーソルが新しい行の最初の欄に入ります。",
        },
      },
    ],
    rules: {
      vi: [
        "Dữ liệu do form giữ, thường bằng `useFieldArray`. Component chỉ lo bố cục, nút thêm, nút xóa và việc chuyển focus.",
        "Thêm dòng thì con trỏ nhảy vào ô đầu của dòng mới. Xóa dòng thì focus chuyển sang dòng kế bên.",
        "`append` của react-hook-form cần `shouldFocus: false`, vì component đã tự chuyển focus.",
      ],
      en: [
        "The form holds the values, usually with `useFieldArray`. The component takes care of the frame, adding, removing and the focus.",
        "A new line gets the cursor in its first field. After removing one, the focus goes to the line next to it.",
        "Pass `shouldFocus: false` to react-hook-form's `append`, because the component moves the focus itself.",
      ],
      ja: [
        "値はフォームが持ちます。通常は`useFieldArray`を使います。コンポーネントは、枠、追加、削除、フォーカスの移動を受け持ちます。",
        "行を追加すると、最初の入力欄にカーソルが入ります。削除すると、隣の行にフォーカスが移ります。",
        "フォーカスはコンポーネントが移動するので、react-hook-formの`append`には`shouldFocus: false`を渡します。",
      ],
    },
  },
  {
    id: "secret-value",
    title: "Secret value",
    group: "record",
    summary: {
      vi: "Số tiền hoặc thông tin riêng, lúc đầu che đi, bấm nút con mắt mới hiện.",
      en: "An amount or a private detail that starts hidden and shows on request.",
      ja: "最初は隠しておき、必要なときに表示する金額や個人情報。",
    },
    examples: [
      {
        file: "secret-value", title: basic, small: true,
        hint: {
          vi: "Bấm hình con mắt để xem số tiền. Mỗi lần mở trang, số tiền lại được ẩn.",
          en: "Press the eye to read the amount. It is hidden again each time the page opens.",
          ja: "目のアイコンを押すと金額が表示されます。ページを開くたびに、また非表示になります。",
        },
      },
    ],
    rules: {
      vi: [
        "Dùng cho lương, số tài khoản, để người đứng cạnh không đọc được trên màn hình.",
        "Che trên màn hình không phải là phân quyền: ai không được xem thì server không gửi giá trị về.",
        "Mỗi lần mở trang giá trị lại được che.",
      ],
      en: [
        "For pay and account numbers, so that someone nearby cannot read them.",
        "Hiding it on screen is not access control: the server does not send the value to whoever may not see it.",
        "It is hidden again each time the page opens.",
      ],
      ja: [
        "給与や口座番号など、近くにいる人に見られたくない値に使います。",
        "画面上で隠すことは、アクセス制御ではありません。閲覧権限のない人には、サーバーから値を送らないようにします。",
        "ページを開くたびに、隠れた状態に戻ります。",
      ],
    },
  },
  {
    id: "copy-button",
    title: "Copy button",
    group: "record",
    summary: {
      vi: "Nút để sao chép mã đơn, link hoặc câu trả lời của AI. Sao chép xong, icon đổi thành dấu tích trong 2 giây.",
      en: "Copies a code, a link or an answer. The icon turns into a tick for two seconds.",
      ja: "コード、リンク、回答などをコピーするボタン。コピーすると、アイコンが2秒間チェックマークに変わります。",
    },
    examples: [
      {
        file: "copy-button", title: basic, small: true,
        hint: {
          vi: "Bấm nút sao chép: biểu tượng đổi thành dấu tích trong hai giây.",
          en: "Press the copy button: the icon is a tick for two seconds.",
          ja: "コピーボタンを押すと、アイコンが2秒間チェックマークになります。",
        },
      },
    ],
    rules: {
      vi: [
        "Đặt ngay sau giá trị cần sao chép, ví dụ mã đơn hoặc mã số thuế.",
        "Sao chép xong thì không cần `notify`: icon đã đổi, và trình đọc màn hình đọc nội dung của nhãn `copied`.",
        "Trình duyệt có thể không cho sao chép, ví dụ khi trang không chạy https. Lúc đó nút chỉ gọi `onError` chứ không tự báo lỗi: trong hàm này, hãy gọi `notify.error` và chỉ cách sao chép bằng tay.",
      ],
      en: [
        "Goes right after the value it copies, such as an order code or a tax number.",
        "No `notify` when it worked: the icon has changed, and a screen reader reads out `copied`.",
        "The browser may refuse, for example on a page without https. The button then calls `onError`: say so with `notify.error`, and how to copy by hand.",
      ],
      ja: [
        "注文番号や税務番号など、コピーする値のすぐ後ろに置きます。",
        "成功したときの`notify`は不要です。アイコンが変わり、スクリーンリーダーは`copied`を読み上げます。",
        "httpsでないページなどでは、ブラウザがコピーを拒否することがあります。そのとき`onError`が呼ばれるので、`notify.error`で失敗を伝え、手動でコピーする方法を案内します。",
      ],
    },
  },
]
