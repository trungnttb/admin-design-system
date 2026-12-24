# Form

Fields to enter or change a record, with the save bar always in view.

- The label sits above the field and always shows. Fields are required; the few that are not say "không bắt buộc".
- Check a field when the user leaves it, never while they type for the first time. The message says what to enter, with an example.
- Money and quantities line up right and gain their separators on leaving the field. "1.5" is refused rather than read as 15.
- Dates can be typed (22/12/2026, 22-12-26, 22122026) or picked.
- A list of over about ten choices gets the searchable field. Search ignores tone marks. Where several can be chosen, the list stays open and the field shows each one (`ui-picked`).
- The bar says how many fields need fixing. Submitting moves to the first of them.
- Leaving with unsent changes asks first, with ConfirmDialog.
- Classes: `ui-field` (with `data-invalid`), `ui-control`, `ui-form-grid`, `ui-form-bar`. In code: `form`.
