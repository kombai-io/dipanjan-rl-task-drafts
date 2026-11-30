# Storefront search

Open `/search` and enter a piece, colour or label.

The header reads `GET /api/web/search/groups` and shows separate groups for pieces, brands, journal, help and events. Use the arrow keys to move through suggestions, Enter to follow the highlighted option and Escape to close the list. Recent searches are saved in the browser.

The full results page reads `GET /api/web/search` and applies the listing facets and sort. Both endpoints use the stock export for the selected shop. Search folds accents and matches all query words against the indexed catalogue text in English and Spanish.

The API process starts the search job in `server/search/job.ts`. On a new database it builds the index from the shop system export. After that the job checks for a new local night and rebuilds after 3 a.m. New York time, an hour after the export is scheduled. The shop system and catalogue reads complete before the database replaces the snapshot.

The API reads the most recent persisted snapshot, including during a rebuild. A new database reports search as unavailable until the first build finishes. If the shop system is temporarily unavailable, the previous search data remains available and the job tries again. Listings, product sizes and reservations read live availability.
