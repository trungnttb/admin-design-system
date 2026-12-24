# ConfirmDialog

Asks before a step that cannot be undone.

- If the step can be undone, do it at once and offer "Hoàn tác" in a Toast instead.
- The title is the question. The text says what will be lost. The buttons say what they do, never "Có" and "Không".
- Deleting uses the danger colour. While the step runs both buttons are off, and the dialog closes when it is done.
- Class: `ui-dialog`. In code: `confirm-dialog`.
