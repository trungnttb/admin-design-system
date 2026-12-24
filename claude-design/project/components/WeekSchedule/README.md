# WeekSchedule

A week by time slot: shifts, classes, rooms.

- Rows are time slots, columns are days. Today is marked.
- A cancelled entry stays, struck through and marked in words.
- On a narrow screen it scrolls sideways and the times stay at the left.
- Class: `ui-schedule`, `ui-entry` with `data-state="moved"`, `"cancelled"` or `"special"`. In code: `week-schedule`.
