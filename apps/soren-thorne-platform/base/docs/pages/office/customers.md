# Customers

Use `/office/customers` to find an account by name, email or phone. The directory includes accounts joined by the request time. Search accepts a name or email fragment and ignores punctuation in phone numbers.

The table lists contact details, the account's home shop and when it joined, with a count of the accounts found. Sort by name, email or join date, and show 25 or 50 rows a page. Select a name to open the profile. Coming back from a profile returns to the same search and page.

The directory reads `GET /api/office/customers` with the search phrase, offset and request clock. Updates to customer details are handled through the account.

## Checks

- Find an account using its name, then its formatted phone number.
- Page through results, open a name and return to the same page.
- Search for a missing name, then clear the search to return to all accounts.
