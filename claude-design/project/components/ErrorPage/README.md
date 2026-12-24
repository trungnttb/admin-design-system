# ErrorPage

Takes the place of a whole page: no such record, no permission, or the page broke.

- Shown inside AppShell, so the menu still works.
- The title says what happened, the text what the user can do. No error codes and no technical message.
- Always one way out: back to the list, or the dashboard. A broken page also offers to reload.
- When only a panel or table failed, use PageStates and keep the rest of the page.
- Class: `ui-error-page`. In code: `error-page`, installed with `page-states`.
