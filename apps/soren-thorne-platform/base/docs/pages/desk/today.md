# Today

Staff open `/desk` to see reservation lines that need work and the lines collected on the current New York date. Select a reference to open its reservation.

The page reads the open queue from `/api/desk/queue`. `/api/desk/today` returns hold ends and the day's collection marks, including those from fully collected reservations. The counter block shows Red Hook's name, address and hours, including closures or special hours.

An open line goes to **Past their hold** once its hold end passes. Before then, it goes to **On the rail** if marked prepared and **To prepare** otherwise. Released and cancelled lines leave the queue. **Collected today** is ordered newest first. The other sections are ordered by hold end. Each count is a line count.

## Working the queue

Use the tabs to switch queues, search by customer or reference, and sort by ready time, hold end or a table column. The current search and sort are part of the URL. Lists open with 25 lines per page and can show 50. The queue updates every minute and shows the age of its last successful refresh. A catalog failure can leave piece names unavailable while the queue remains usable.

Select lines in To prepare and choose Mark prepared, which asks for confirmation and then marks all open lines on each selected reservation. If some of them fail to save, the Desk lists each failed reference and leaves it selected to try again.

Press `/` to focus search, `j` or `k` to move between rows, and Enter to open the focused reservation. Printable pick list opens the full list of open lines.

## Checks

- Use a reservation with two lines. Confirm both open lines appear with their quantities.
- Compare an overdue line with its hold end. Check that a collection made today appears after every line on the reservation is closed.
- On a closed counter day, check that the counter block says **Closed today** and the queue loads.
