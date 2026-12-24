# PageStates

What a panel or table shows when it has no content: empty, failed or still loading.

- Empty: say why, then offer the way out. "Nothing yet" offers to create the first one; "no match" offers to clear the filters.
- Failed: say what did not load and offer to retry. No technical message.
- Loading: grey bars where the text will be, in the final layout, so nothing jumps.
- Class: `ui-state`. In code: `page-states`; tables take `loading`. Other shapes: Skeletons.
