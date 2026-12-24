# Kanban

Records in columns by stage, moved by dragging or from a menu.

- Three to six columns. More than about twenty cards in one: use DataTable.
- Every card has a menu that moves it, so nothing depends on dragging.
- While dragging, the card follows the pointer. Columns that take it get a dashed outline, the one under the pointer a solid one, and the others fade with a not-allowed cursor. Escape cancels. On touch screens, cards move from the menu.
- A column that does not take the card is not in its menu. If the server refuses, the app shows an error toast.
- Only where a move is a real decision. An approval that needs a reason uses its own dialog.
- Class: `ui-board`. In code: `kanban`.
