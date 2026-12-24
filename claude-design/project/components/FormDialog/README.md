# FormDialog

A short form over the list or record it belongs to.

- Up to about ten fields about one thing. A longer form, or one with lines to add, gets its own page with Form.
- The title and the submit button say the same thing: "Thêm nhà cung cấp". Never "OK".
- Only the fields scroll. The title and the buttons stay in view on a small screen.
- Closing with something entered asks first, with ConfirmDialog. An untouched form closes at once.
- While saving, both buttons are off. A save that fails keeps the dialog open, with what was entered and the reason beside the buttons.
- Classes: `ui-form-dialog`, with `ui-form-grid` and `ui-field` inside. In code: `form-dialog`.
