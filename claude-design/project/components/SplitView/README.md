# SplitView

A list and the open item side by side: mail, conversations, tickets.

- Each side scrolls on its own, and together they fill the window's height.
- With room for three columns, folders or channels go at the far left. Under about 770px the list and the item take turns, with "Về danh sách".
- An unread item has a dot and a heavier title. Opening it marks it as read.
- Messages: the other person at the left on grey, one's own at the right in the primary colour. New ones stay in view unless the reader has scrolled up.
- Enter sends, Shift+Enter starts a new line. Long answers from an assistant have no coloured ground.
- Classes: `ui-split`, `ui-chat`, `ui-avatar`. In code: `split-view`, `chat`, `person`.
