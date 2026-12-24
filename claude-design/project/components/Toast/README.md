# Toast

Confirms what just happened, at the top centre, clear of the save bar.

- Success leaves by itself: 4 seconds, or 8 when it offers "Hoàn tác".
- An error stays until it is closed. It says what failed and what to do next.
- Not for content that failed to load (PageStates) or a field that is wrong (Form).
- Slides in from the top; with reduced motion it just appears.
- Class: `ui-toast` with `data-tone`. In code: `feedback`.
