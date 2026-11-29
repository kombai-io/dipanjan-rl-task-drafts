# Products

At `/office/catalog/products`, one table lists every piece with its photo, brand, colour, swatch, sizes and price in USD. Choose the columns to show in Table options. Filter the catalog by product name, colour, brand, size or slug, and sort on any column except the photo. Open a product name to edit it, or a brand name to open the brand.

`GET /api/office/catalog/products` supplies the list in catalog order. An empty catalog and a filter with no matches have separate messages. A failed request can be retried from the page.
