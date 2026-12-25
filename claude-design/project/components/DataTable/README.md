# DataTable

A list people work through: sort, page, select, act on several rows.

- Numbers are right-aligned in tabular figures. The cell that names the row has medium weight and is never cut off.
- Rows are 52px, or 36px with `data-density="compact"` for people who work in the table all day.
- Selecting rows swaps the filter tabs for the actions, in the same bar, so the table does not move. Without tabs the bar says “Chưa chọn dòng nào”. The count is at the left, then “Bỏ chọn”, then the actions with the main one last. In code: `SelectionBar`.
- A row that was just added or changed has a `success-soft` ground that fades within 1.6 seconds. A toast says what happened.
- Every table needs an empty state that says why it is empty and offers the way out, such as clearing the filters.
- With more than about eight columns, start with the ones most people need and let each person choose the rest with "Chọn cột" in FilterBar. The name and the row's buttons always show. In code: `ColumnPicker`.
- Filters, sorting and page live in the URL, so a view can be shared.
- Under 768px the table scrolls sideways inside its own frame; the page does not.
- The footer shows the range, rows per page, and page numbers: first, last and the ones around the current page. From 8 pages there is also a "Đến trang" box. In a narrow table the numbers become "Trang 3 / 12".
- Rows that can be reordered have a grip with a grab cursor. While dragging, the row follows the pointer and a line shows where it will land.
- Classes: `ui-table`, `ui-table-bar`, `ui-table-foot`, `ui-pager`, `num`. In code: `data-table`.
