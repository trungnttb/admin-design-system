# DetailPanel

One record beside the list it came from, for a look or a quick decision.

- From 1024px wide it stands beside the page, which stays usable. Below that it covers the page and is modal.
- Opens from the right in 0.2s and closes with Escape. Focus goes back to the row's button. While an InlineEdit inside it is open, Escape cancels that edit only.
- Four to eight facts, then the actions at the bottom. More than that belongs on the record's own page: the first button opens it.
- For reading and deciding. Long forms get a page.
- Classes: `ui-detail`, `ui-details`. In code: `detail-panel`.
