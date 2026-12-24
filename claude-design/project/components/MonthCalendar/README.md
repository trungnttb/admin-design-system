# MonthCalendar

A month of events. Weeks start on Monday.

- Each kind of event keeps one series colour, on its left edge and as a light ground. The text stays in the normal text colour. A legend goes under the calendar.
- An event for the whole day comes first, then the rest by time.
- A day shows at most three. With more it shows two and "và 2 sự kiện nữa", which opens the day in a DetailPanel.
- Pressing a day's plus opens a FormDialog with that day filled in.
- Where seven columns do not fit it becomes a list by day.
- Class: `ui-calendar`, with `data-series` on each event. In code: `month-calendar`.
