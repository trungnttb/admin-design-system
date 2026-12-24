# StatusBadge

Says what state a record is in, with an icon, words and one of four tones.

- `neutral`: nothing to do yet. `success`: finished well. `warning`: check before acting. `danger`: late, failed or expired.
- Icon and words are both required. Colour never carries the state alone.
- Say how much when it helps: "Quá hạn duyệt 2 ngày", not "Quá hạn".
- Tones keep their colours in every preset. Never use the project's primary colour for a state.
- Classes: `ui-badge` with `data-tone`. In code: `status-badge`.
