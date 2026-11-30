# Customer lookup

At `/desk/customers`, search by mobile number, name or email. Results follow the search box as you type. Numbers match with spaces, punctuation or a US country code. A number with fewer than three digits shows a field error.

The URL records the search, sort and page, so Back returns to the same results. Guests are grouped by mobile number and the latest reservation supplies the contact if there is no customer account.

## Checks

- Search for a known number with and without punctuation.
- Open a match and check that the name and mobile number carry across.
- Try a search with no match and one with two digits.
