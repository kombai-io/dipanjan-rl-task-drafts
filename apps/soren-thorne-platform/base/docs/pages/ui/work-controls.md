# Counter and office controls

## DataTable

Give every row a stable reference and every column a text or numeric value. Pass `view` and `onViewChange`, and read and write them with `readTableView` and `writeTableView` and a prefix, to keep the search, sorting, page size, visibility and density in the link. Selecting the header selects the current page. Keep the selection in the parent when a bulk action spans pages.

Mark number, money and quantity columns `num` so their figures line up at the right. Filters go in `filters`, between the search and Table options, and an action such as an export in `action`. `toolsFrom` leaves out the search and Table options on a list shorter than that many rows, and a server-paged list leaves them out while it has no rows. `hideLabel` keeps the heading for screen readers when the page title already says it, and `footer` takes rows such as totals.

## Pagination

Supply the total after filtering. The range announces the first and last visible rows. Staff can move by one page and choose 25 or 50 rows when the view supports changing the page size. A DataTable leaves the pager out while every row fits on one page of 25.

## FilterBar

Name each active chip in the words used in the form. Remove an individual filter with its chip. Clear filters resets the controls together.

## Combobox

Type part of a piece or brand name, use the arrow keys to move between available options and press Enter to select. Escape closes the list. Callers save the option's stable value.

## DatePicker and DateRangePicker

The date picker stores a calendar date. Supply a minimum and maximum when the business rule requires them. The range picker labels both ends and flags a through date earlier than the start.

## Calendar

The weekly rota starts on Monday. Previous week, next week and a native date picker change the seven visible dates. Entries can open a shift by ID. The containing hub supplies the shop.

## Menu

Use the actions menu for a short set of commands. Arrow keys navigate the available commands. Escape returns focus to the trigger.

## Popover and Tooltip

A popover opens optional details from a named button. A tooltip supplies a short description to a focused or hovered control. Keep instructions needed to complete a form visible on the form.

## Stepper

Return intake progresses through named steps. Completed steps can reopen earlier selections. The current step is announced and future steps wait for the current form.

## Timeline

Provide events in their business order. Each entry keeps its timestamp, the action taken and optional details. Times use New York shop time; `formatTime` lets an app write them its own way.

## FileDrop

Choose CSV opens the file picker, or drop a file on the area; the chosen file's name shows beside the button. Review the header, row preview and validation messages before confirming. Rows with quoted delimiters and multiline values are supported. The import action remains unavailable until row errors are corrected.

## BarChart and LineChart

Bar charts compare discrete groups and line charts show a series over time. Name the measure and supply ordered, labelled values. Both draw a value scale; up to 16 bars carry their label and value, and a line chart labels its first, middle and last points, through `formatLabel` when they are dates. For a long list, `orientation="horizontal"` draws rows instead, grouped by each point's `group` and largest first. Bars and lines include an accessible figures table. Use the same units in the series and the accompanying figures.

## PrintPage

Place the slip or rota inside the printable section. The print action opens the browser's print dialog. Controls disappear in the print stylesheet.

## ConfirmDialog

Use a specific title, action and cancel label. Show the pending state while the server commits the change. On cancel, the surrounding page keeps the original selection.

## StaffShell and NavGroup

The Shop Desk and the back office share one frame: a top bar with the app's name, the person signed in and Sign out, a sidebar of links and the page. Pass the navigation once someone is signed in. The sign-in page has no sidebar or account. Group related links under a short label, and keep each link's text as the page it opens.

## NavIcon

Each sidebar link can carry one icon from the set. The link's text names the page, so the icon is hidden from screen readers.
