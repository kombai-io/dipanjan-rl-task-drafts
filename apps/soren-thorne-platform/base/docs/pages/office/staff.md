# Staff directory

`/office/staff` lists staff accounts with their email, current shop assignment and role. Select a shop or Head office, and filter further by role. The table sorts by name, email, shop or role. Choose a name for the staff member's detail.

`GET /api/office/staff` requires an office session and returns directory entries alongside the shop labels.

## Checks

- Filter to one shop and the Manager role. Open the manager and return to the filtered list.
- Choose Head office and compare its roles with the shop roles.
- Sort the directory by shop, then return to the default order.
