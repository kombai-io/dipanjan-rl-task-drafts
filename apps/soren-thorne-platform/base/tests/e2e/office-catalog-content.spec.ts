import { expect, test, type Page } from '@playwright/test';
import type { Product } from '@st/shared/contracts/catalog';
import type {
  OfficeBrand,
  OfficeCollection,
  OfficeEvent,
  OfficePost,
  OfficeProductEdit,
  OfficeRecord,
} from '@st/shared/contracts/office-catalog';

const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';
const office = process.env.ST_OFFICE_URL ?? 'http://127.0.0.1:5175';
const asOf = '2027-02-09T11:30';
const params = { asOf };

async function signIn(page: Page, person = 'sofie') {
  await page.goto(
    office +
      '/office/dev-login?' +
      new URLSearchParams({ as: person + '@sorenandthorne.com', now: asOf }),
  );
  await expect(page).toHaveURL(office + '/office');
  await expect(page.getByRole('navigation', { name: 'Back office' })).toBeVisible();
}

async function read<T>(page: Page, path: string): Promise<T> {
  const response = await page.request.get(office + '/api/office/' + path, { params });
  expect(response.status()).toBe(200);
  return response.json();
}

async function restore(page: Page, path: string, ...records: unknown[]) {
  for (const record of records) {
    const { revision } = await read<OfficeRecord<unknown>>(page, path);
    const response = await page.request.put(office + '/api/office/' + path, {
      params,
      data: { revision, record },
    });
    expect(response.status(), await response.text()).toBe(200);
  }
}

async function save(page: Page) {
  const saving = page.waitForResponse((response) => response.request().method() === 'PUT');
  await page.getByRole('button', { name: 'Save changes' }).click();
  const response = await saving;
  expect(response.status(), await response.text()).toBe(200);
  expect(new URL(response.url()).searchParams.get('asOf')).toBe(asOf);
  await expect(page.getByText('Changes saved.', { exact: true })).toBeVisible();
}

function originalEdits(piece: Product): OfficeProductEdit[] {
  const spanish = piece.spanish as Product;
  const copy = ({ name, description, details, materials, care, origin }: Product) => ({
    name,
    description,
    details,
    materials,
    care,
    origin,
  });
  return [
    {
      section: 'details',
      ...copy(piece),
      spanish: copy(spanish),
      brand: piece.brand,
      category: piece.category,
      price: piece.price,
      isNew: piece.isNew,
    },
    { section: 'variant', color: piece.color, swatch: piece.swatch, spanishColor: spanish.color },
    { section: 'sizes', sizes: piece.sizes },
    { section: 'images', image: piece.image, gallery: piece.gallery ?? [] },
  ];
}

test('staff edit a product from its catalog tabs', async ({ browser, page, request }) => {
  const slug = 'straight-raw-selvedge-jeans';
  const detailPath = '/office/catalog/products/' + slug;
  const apiPath = 'catalog/products/' + slug;
  const denied = await request.get(office + '/api/office/' + apiPath, { params });
  expect(denied.status()).toBe(401);
  await signIn(page);
  const { record: original } = await read<OfficeRecord<Product>>(page, apiPath);
  const context = await browser.newContext();
  try {
    await page
      .getByRole('navigation', { name: 'Back office' })
      .getByRole('link', { name: 'Catalog', exact: true })
      .click();
    const filter = page.getByRole('searchbox', { name: 'Filter catalog' });
    await filter.fill('no product has this name');
    await expect(page.getByText('No records match that filter.')).toBeVisible();
    await filter.fill(slug);
    const row = page
      .getByRole('row')
      .filter({ has: page.getByRole('cell', { name: original.color, exact: true }) });
    await row.getByRole('link', { name: original.name, exact: true }).click();
    await expect(page).toHaveURL(office + detailPath);
    await page.getByLabel('English product name').fill('Straight Selvedge Jeans');
    await page.getByLabel('Spanish product name').fill('Vaqueros selvedge rectos');
    await page.getByLabel('Price (USD)').fill('240');
    await save(page);

    await page.getByRole('link', { name: 'Variant', exact: true }).click();
    await page.getByLabel('English colour name').fill('Deep Indigo');
    await page.getByLabel('Spanish colour name').fill('Índigo intenso');
    await page.getByLabel('Swatch hex value').fill('blue');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(
      page.getByText('Enter a six-digit colour such as #948477.', { exact: true }),
    ).toBeVisible();
    await expect(page.getByLabel('Swatch hex value')).toBeFocused();
    await page.getByLabel('Swatch hex value').fill('#1b2637');
    await save(page);
    await expect(page.getByRole('link', { name: 'Pewter', exact: true })).toBeVisible();

    await page
      .getByRole('navigation', { name: 'Product editor' })
      .getByRole('link', { name: 'Sizes' })
      .click();
    const sizes = [...original.sizes].reverse();
    const order = [...original.sizes];
    for (const [index, size] of sizes.entries())
      for (let at = order.indexOf(size); at > index; at--) {
        await page.getByRole('button', { name: 'Move ' + size + ' earlier' }).click();
        [order[at - 1], order[at]] = [order[at], order[at - 1]];
      }
    const chips = page.getByRole('list', { name: 'Sizes in display order' }).getByRole('listitem');
    await expect(chips).toHaveText(sizes);
    await save(page);
    await page
      .getByRole('navigation', { name: 'Product editor' })
      .getByRole('link', { name: 'Images' })
      .click();
    await page.getByRole('button', { name: 'Add image' }).click();
    const image = '/images/editorial/editorial-hands.jpg';
    await page.getByRole('button', { name: 'Choose from library for gallery image 1' }).click();
    const library = page.getByRole('dialog', { name: 'Media library' });
    await library.getByRole('searchbox', { name: 'Search photographs' }).fill('editorial-hands');
    await library.getByRole('button', { name: /editorial-hands\.jpg/ }).click();
    await expect(library).toBeHidden();
    await expect(page.getByLabel('Gallery image 1 path')).toHaveValue(image);
    await page
      .getByLabel('Gallery image 1 English alternative text')
      .fill('Hands at the studio table');
    await page
      .getByLabel('Gallery image 1 Spanish alternative text')
      .fill('Manos en la mesa del taller');
    await save(page);
    await page.reload();
    await expect(page.getByLabel('Gallery image 1 path')).toHaveValue(image);

    await context.addInitScript(() => localStorage.setItem('st-language', 'es'));
    const other = await context.newPage();
    await signIn(other, 'kat');
    await other.goto(office + detailPath + '?tab=sizes');
    await expect(
      other.getByRole('list', { name: 'Sizes in display order' }).getByRole('listitem'),
    ).toHaveText(sizes);
    await other.goto(web + '/product/' + slug + '?now=' + asOf);
    await expect(
      other.getByRole('heading', { name: 'Vaqueros selvedge rectos', exact: true }),
    ).toBeVisible();
    await expect(other.getByText('Índigo intenso', { exact: true })).toBeVisible();
    await other.getByRole('button', { name: 'Imagen 2' }).click();
    await expect(other.getByRole('img', { name: 'Manos en la mesa del taller' })).toBeVisible();
  } finally {
    await context.close();
    await restore(page, apiPath, ...originalEdits(original));
  }
});

test('a stale brand editor reloads before saving and collection changes reach listings', async ({
  browser,
  page,
}) => {
  await signIn(page);
  const brandPath = 'catalog/brands/halden';
  const collectionPath = 'catalog/collections/winter-edit';
  const { record: brand } = await read<OfficeRecord<OfficeBrand>>(page, brandPath);
  const { record: collection } = await read<OfficeRecord<OfficeCollection>>(page, collectionPath);
  const context = await browser.newContext();
  try {
    const second = await context.newPage();
    await signIn(second, 'theo');
    await page.goto(office + '/office/' + brandPath);
    await second.goto(office + '/office/' + brandPath);
    await expect(second.getByLabel('English brand note')).toHaveValue(brand.note);
    await page
      .getByLabel('English brand note')
      .fill('Denim woven in Okayama, cut for everyday wear.');
    await page
      .getByLabel('Spanish brand note')
      .fill('Denim tejido en Okayama para llevar a diario.');
    await save(page);
    await second.getByLabel('English brand note').fill('Raw denim from Okayama.');
    await second.getByRole('button', { name: 'Save changes' }).click();
    await expect(second.getByRole('alert')).toHaveText(
      'Someone saved a newer version. Reload the record before editing again.',
    );
    await second.getByRole('button', { name: 'Reload record' }).click();
    await expect(second.getByLabel('English brand note')).toHaveValue(
      'Denim woven in Okayama, cut for everyday wear.',
    );

    await page.goto(office + '/office/' + collectionPath);
    await page.getByLabel('English collection title').fill('Winter layers');
    await page.getByLabel('Spanish collection title').fill('Capas de invierno');
    const selected = page.getByRole('checkbox', { checked: true });
    while (await selected.count()) await selected.first().uncheck();
    await save(page);

    await second.addInitScript(() => localStorage.setItem('st-language', 'es'));
    await second.goto(web + '/collections/winter-edit?now=' + asOf);
    await expect(second.getByRole('heading', { name: 'Capas de invierno' })).toBeVisible();
    await expect(second.getByText('No encontramos prendas con esos filtros.')).toBeVisible();
    await second.goto(web + '/product/straight-raw-selvedge-jeans?now=' + asOf);
    const note = second
      .locator('details')
      .filter({ hasText: 'Denim tejido en Okayama para llevar a diario.' });
    await expect(note).toHaveCount(1);
    await note.locator('summary').click();
    await expect(note.getByText('Denim tejido en Okayama para llevar a diario.')).toBeVisible();
  } finally {
    await context.close();
    await restore(page, collectionPath, collection);
    await restore(page, brandPath, brand);
  }
});

async function publish(page: Page) {
  const saving = page.waitForResponse((response) => response.request().method() === 'PUT');
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  const response = await saving;
  expect(response.status(), await response.text()).toBe(200);
  expect(new URL(response.url()).searchParams.get('asOf')).toBe(asOf);
  await expect(page.getByText('Published.', { exact: true })).toBeVisible();
}

test('journal and event edits publish in Spanish with a journal body fallback', async ({
  browser,
  page,
}) => {
  await signIn(page);
  const postPath = 'content/journal/folding-the-knitwear';
  const { record: post } = await read<OfficeRecord<OfficePost>>(page, postPath);
  const calendar = await read<{ rows: OfficeRecord<OfficeEvent>[] }>(page, 'content/events');
  const event = calendar.rows.find((row) => row.record.slug === 'records-with-hanne-vik')!;
  const eventPath = 'content/events/' + event.id;
  const context = await browser.newContext();
  try {
    const buyer = await context.newPage();
    await buyer.addInitScript(() => localStorage.setItem('st-language', 'es'));
    await page.goto(office + '/office/content/journal');
    await page.getByRole('link', { name: post.title, exact: true }).click();
    await page.getByLabel('Spanish title').fill('Doblar las prendas de punto');
    await page.getByLabel('Spanish summary').fill('Papel de seda para los jerséis.');
    await page.getByLabel('Spanish body').fill('');
    await page
      .getByLabel('English body')
      .fill('We fold the knits with a sheet of tissue.\n\nGive damp wool time to dry.');
    await publish(page);
    await buyer.goto(web + '/journal/' + post.slug + '?now=' + asOf);
    await expect(buyer.getByRole('heading', { name: 'Doblar las prendas de punto' })).toBeVisible();
    await expect(buyer.getByText('Papel de seda para los jerséis.')).toBeVisible();
    await expect(buyer.locator('.public-body')).toHaveAttribute('lang', 'en');
    await expect(buyer.getByText('Give damp wool time to dry.')).toBeVisible();
    await expect(buyer.getByRole('link', { name: 'Todas las notas' })).toBeVisible();

    await page.goto(office + '/office/content/events');
    await page.getByRole('button', { name: /^Past/ }).click();
    await page.getByRole('link', { name: event.record.title, exact: true }).click();
    await expect(page).toHaveURL(office + '/office/content/events/' + event.record.slug);
    await page.getByLabel('English event title').fill('An evening of ambient records');
    await page.getByLabel('Spanish event title').fill('Una noche de discos ambient');
    await page.getByLabel('Spanish event note').fill('Hanne trae sus vinilos de ambient.');
    await page.getByLabel('Shop', { exact: true }).selectOption('greenpoint');
    await publish(page);
    await buyer.goto(web + '/events/' + event.record.slug + '?now=' + asOf);
    await expect(buyer.getByRole('heading', { name: 'Una noche de discos ambient' })).toBeVisible();
    await expect(buyer.getByText('Hanne trae sus vinilos de ambient.')).toBeVisible();
    await expect(buyer.getByRole('link', { name: 'Visita Greenpoint' })).toBeVisible();
  } finally {
    await context.close();
    await restore(page, eventPath, event.record);
    await restore(page, postPath, post);
  }
});

test('a new post and a new event stay drafts until published, and event numbers lead to slugs', async ({
  page,
}) => {
  await signIn(page);
  const mark = Date.now().toString(36);
  const title = 'Window notes ' + mark;
  await page.goto(office + '/office/content/journal');
  await page.getByRole('link', { name: 'New post' }).click();
  await expect(page).toHaveURL(office + '/office/content/journal/new');
  await page.getByLabel('Author').fill('Kat Ruiz');
  await page.getByLabel('Image', { exact: true }).fill('/images/editorial/the-coat-rail.jpg');
  await page.getByLabel('English title').fill(title);
  await page.getByLabel('English summary').fill('New linen in the window.');
  await page.getByLabel('English image alternative text').fill('Coats on a rail');
  await page.getByLabel('English body').fill('The linen arrived this morning.');
  await page.getByLabel('Spanish title').fill('Notas del escaparate ' + mark);
  await page.getByLabel('Spanish summary').fill('Lino nuevo en el escaparate.');
  await page.getByLabel('Spanish image alternative text').fill('Abrigos en un perchero');
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page).toHaveURL(office + '/office/content/journal/window-notes-' + mark);
  await expect(page.getByText('Draft saved. Publish it when it is ready.')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await expect(page.getByText('Draft', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Publish', exact: true })).toBeVisible();
  const journal = await page.request.get(web + '/api/web/journal', { params });
  const posts: OfficePost[] = await journal.json();
  expect(posts.map((row) => row.slug)).not.toContain('window-notes-' + mark);

  await page.goto(office + '/office/content/journal/new');
  await page.getByLabel('English title').fill(title);
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(
    page.getByText('This title is already in use. Choose another title.', { exact: true }),
  ).toBeVisible();

  await page.goto(office + '/office/content/events');
  await page.getByRole('link', { name: 'New event' }).click();
  await page.getByLabel('Event date').fill('2027-03-11');
  await page.getByLabel('Shop', { exact: true }).selectOption('fort-greene');
  await page.getByLabel('English time').fill('6pm');
  await page.getByLabel('English event title').fill('Linen fitting ' + mark);
  await page.getByLabel('English event note').fill('Try the spring linen with Jonas.');
  await page.getByLabel('Spanish event title').fill('Prueba de lino ' + mark);
  await page.getByLabel('Spanish event note').fill('Prueba el lino de primavera con Jonas.');
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page).toHaveURL(office + '/office/content/events/linen-fitting-' + mark);
  await expect(page.getByRole('link', { name: 'Guest list' })).toHaveCount(0);
  const calendar = await page.request.get(web + '/api/web/events', { params });
  const listed: OfficeEvent[] = await calendar.json();
  expect(listed.map((row) => row.title)).not.toContain('Linen fitting ' + mark);
  await page.goto(office + '/office/content/events');
  const row = page.getByRole('row').filter({ hasText: 'Linen fitting ' + mark });
  await expect(row.getByText('Draft', { exact: true })).toBeVisible();
  await expect(row.getByRole('link', { name: 'Guest list' })).toHaveCount(0);

  const events = await read<{ rows: OfficeRecord<OfficeEvent>[] }>(page, 'content/events');
  const hanne = events.rows.find((r) => r.record.slug === 'records-with-hanne-vik')!;
  await page.goto(office + '/office/content/events/' + hanne.id);
  await expect(page).toHaveURL(office + '/office/content/events/records-with-hanne-vik');
  await page.getByRole('link', { name: 'Guest list' }).click();
  await expect(page).toHaveURL(office + '/office/content/events/records-with-hanne-vik/attendance');
  await page.getByRole('link', { name: hanne.record.title }).click();
  await expect(page).toHaveURL(office + '/office/content/events/records-with-hanne-vik');
});
