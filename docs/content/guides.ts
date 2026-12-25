import type { Both } from "../text"

export interface GuidePage {
  slug: string
  title: Both
  summary: Both
  /** A whole page from docs/examples, shown above the text. */
  example?: string
}

export const GUIDES: GuidePage[] = [
  {
    slug: "introduction",
    title: { vi: "Giới thiệu", en: "Introduction", ja: "概要" },
    summary: {
      vi: "Một bộ nền dùng chung cho các trang quản trị: màu, sáng tối, panel tùy chỉnh giao diện và 48 nhóm component.",
      en: "One base for admin apps: colours, light and dark, a Theme Customizer and 48 groups of components.",
      ja: "管理画面のための共通の土台。色、ライト / ダーク、テーマの設定パネルと、48種類のコンポーネントがあります。",
    },
  },
  {
    slug: "installation",
    title: { vi: "Cài đặt", en: "Installation", ja: "インストール" },
    summary: { vi: "Đưa design system vào một dự án React mới hoặc đang có.", en: "Add the design system to a new or an existing React project.", ja: "新規または既存のReactプロジェクトに、デザインシステムを追加します。" },
  },
  {
    slug: "list-page",
    title: { vi: "Mẫu trang danh sách", en: "A complete list page", ja: "一覧ページの完成例" },
    summary: { vi: "Một trang đầy đủ: lọc trên URL, xử lý nhiều dòng có hoàn tác, xem nhanh, và mọi trường hợp bảng trống.", en: "One whole page: filters in the URL, a bulk action with undo, a quick look, and every reason for an empty table.", ja: "1ページ分の完成例です。URLに保存する絞り込み、元に戻せる一括操作、詳細のクイック表示、表が空になるすべてのケースを含みます。" },
    example: "list-page",
  },
  {
    slug: "theming",
    title: { vi: "Màu và giao diện", en: "Theming", ja: "色とテーマ" },
    summary: { vi: "Chọn giao diện mặc định, các gam màu cho người dùng chọn và màu thương hiệu của dự án.", en: "Choose the starting look, the colours on offer and a brand colour.", ja: "最初の見た目、選択できる色、プロジェクトのブランドカラーを決めます。" },
  },
  {
    slug: "languages",
    title: { vi: "Nhiều ngôn ngữ", en: "Languages", ja: "多言語対応" },
    summary: { vi: "Chữ hiển thị được truyền vào component qua props. Có sẵn bộ nhãn tiếng Việt, tiếng Anh và tiếng Nhật.", en: "Words come into the components as props. Vietnamese, English and Japanese labels are ready to pass.", ja: "表示する文言はpropsでコンポーネントに渡します。ベトナム語、英語、日本語のラベルを用意しています。" },
  },
  {
    slug: "base-ui",
    title: { vi: "Base UI", en: "Base UI", ja: "Base UI" },
    summary: { vi: "Những điểm khác Radix khi dùng thẳng các file trong `components/ui`: link, trigger, menu, select và focus.", en: "What differs from Radix when you use the parts in `components/ui` directly: links, triggers, menus, selects and focus.", ja: "`components/ui`を直接使うときにRadixと異なる点。リンク、トリガー、メニュー、セレクト、フォーカスについて説明します。" },
  },
  {
    slug: "testing",
    title: { vi: "Automation test và accessibility", en: "Automated tests and accessibility", ja: "自動テストとアクセシビリティ" },
    summary: { vi: "Quy tắc đặt tên `data-testid`, những gì đã được kiểm tra về accessibility và phần dự án phải tự lo.", en: "How `data-testid` names are made, what is checked for accessibility, and what is left to the project.", ja: "`data-testid`の命名規則、アクセシビリティについて確認済みの内容、プロジェクト側で対応すること。" },
  },
  {
    slug: "ai",
    title: { vi: "Dùng với AI", en: "Using it with AI", ja: "AIと使う" },
    summary: { vi: "Tài liệu để Claude Code và các công cụ AI khác viết giao diện đúng component, đúng props.", en: "Documentation that lets Claude Code and other AI tools use the right component with the right props.", ja: "Claude Codeなどのツールが、正しいコンポーネントとpropsを使えるようにするAI向けドキュメント。" },
  },
  {
    slug: "page-agent",
    title: { vi: "Cho AI thao tác trên app", en: "Let an AI use the app", ja: "AIにアプリを操作させる" },
    summary: {
      vi: "AI điền form, lọc bảng, bấm nút trong app của bạn qua các công cụ có sẵn. Bước quan trọng thì phải hỏi người dùng.",
      en: "Tools with which an AI fills in forms, filters tables and presses buttons in your app, and asks a person before the steps that matter.",
      ja: "AIがアプリのフォーム入力、表の絞り込み、ボタン操作を行うためのツールです。重要な操作の前には人に確認します。",
    },
  },
  {
    slug: "updating",
    title: { vi: "Cập nhật bản mới", en: "Updating", ja: "アップデート" },
    summary: { vi: "Lấy bản mới của design system về dự án mà không mất phần đã viết riêng.", en: "Bring a new version into a project without losing the project's own code.", ja: "プロジェクト独自のコードを失わずに、新しいバージョンを取り込みます。" },
  },
  {
    slug: "contributing",
    title: { vi: "Thêm component", en: "Adding a component", ja: "コンポーネントの追加" },
    summary: { vi: "Khi nào nên thêm component mới, các bước làm và cách phát hành.", en: "When to add a component, the steps, and how to release.", ja: "新しいコンポーネントを追加する基準、手順、リリース方法。" },
  },
  {
    slug: "changelog",
    title: { vi: "Changelog", en: "Changelog", ja: "変更履歴" },
    summary: { vi: "Những thay đổi trong từng phiên bản.", en: "What changed in each version.", ja: "各バージョンの変更点。" },
  },
]
