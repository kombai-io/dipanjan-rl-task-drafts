# Desk sign-in

`/desk/dev-login` signs an employee into the counter using their work address when development sign-in is enabled. The session carries the employee’s assigned shop. A refused address is told why under the field: a company address that has no Desk access says so, and any other address gets the general refusal. The back office does the same for its own access.

Once signed in, the top bar shows the employee's name, Staff or Manager, and **Sign out**. A Desk session ends after ten hours of inactivity. Reading a record or acting in the Desk renews activity. Automatic queue and session checks leave the idle limit in place. After expiry, staff can sign in again from the page they were using.

## Checks

Open the desk with no session, sign in with a work address, then confirm the employee name appears in the top bar.
