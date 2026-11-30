import { expect, test } from '@playwright/test';
import type { Product } from '@st/shared/contracts/catalog';
import type { Reservation, Stock } from '@st/shared/types';

const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';
const desk = process.env.ST_DESK_URL ?? 'http://127.0.0.1:5174';
const office = process.env.ST_OFFICE_URL ?? 'http://127.0.0.1:5175';
const email = 'maeve.lindgren@example.net';
const shop = 'greenpoint';
const choices = [
  { value: 'Today, after 3pm', label: /Today.*after 3pm/, count: 2 },
  { value: 'Tomorrow, from 11am', label: /Tomorrow.*from 11am/, count: 1 },
  { value: 'Later this week', label: /This week.*held 48h/, count: 1 },
] as const;

test.use({ timezoneId: 'America/Los_Angeles' });

for (const [index, choice] of choices.entries()) {
  test(
    'a customer reserves for ' + choice.value + ' and the counter sees the hold',
    async ({ page, request, browser }) => {
      const at = '2027-02-' + (16 + index) + 'T12:09';
      const api = (path: string) => web + '/api/web/' + path + '?asOf=' + at;
      const [catalogReply, stockReply] = await Promise.all([
        request.get(api('catalog')),
        request.get(api('stock')),
      ]);
      expect(catalogReply.ok()).toBe(true);
      expect(stockReply.ok()).toBe(true);
      const catalog: Product[] = await catalogReply.json();
      const { stock }: { stock: Stock } = await stockReply.json();
      const pieces = catalog.filter((piece) =>
        Object.values(stock[piece.slug]?.[shop] ?? {}).some((value) => value > 0),
      );
      const firstPage = [
        ...pieces.filter((piece) => piece.isNew),
        ...pieces.filter((piece) => !piece.isNew),
      ].slice(0, 48);
      const product = firstPage.find(
        (piece) =>
          piece.sizes.length > 1 &&
          piece.sizes.some((size) => stock[piece.slug][shop][size] >= choice.count),
      )!;
      const size = product.sizes.find((size) => stock[product.slug][shop][size] >= choice.count)!;
      const clockErrors: string[] = [];
      page.on('request', (req) => {
        const url = new URL(req.url());
        if (url.pathname.startsWith('/api/') && url.searchParams.get('asOf') !== at)
          clockErrors.push(url.pathname);
      });
      const login = page.waitForResponse(
        (res) => res.url().includes('/api/web/dev-login') && res.request().method() === 'POST',
      );
      await page.goto(web + '/account/dev-login?as=' + email + '&store=' + shop + '&now=' + at);
      expect((await login).status()).toBe(200);
      await page.waitForURL((url) => !url.pathname.endsWith('/dev-login'));
      await page.goto(web + '/shop');
      await expect(page.locator('.hdr-loc')).toContainText('Greenpoint');
      const cards = page.locator('a[data-card]');
      await expect(cards).toHaveCount(firstPage.length);
      expect(
        (
          await cards.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-slug')))
        ).sort(),
      ).toEqual(firstPage.map((piece) => piece.slug).sort());
      await page.locator('a[data-card][data-slug="' + product.slug + '"]').click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(product.name);
      await expect(page.getByText('Collect at Greenpoint', { exact: true })).toBeVisible();
      await page
        .locator('label')
        .filter({ has: page.getByRole('radio', { name: 'Size ' + size, exact: true }) })
        .click();
      const add = page.getByRole('button', { name: 'Add to pickup cart', exact: true });
      await add.click();
      const cart = page.getByRole('dialog');
      if (choice.count > 1) {
        await cart.getByRole('button', { name: 'Close pickup cart' }).click();
        await add.click();
      }
      expect(
        await cart
          .getByRole('radio')
          .evaluateAll((nodes) => nodes.map((node) => (node as HTMLInputElement).value)),
      ).toEqual(choices.map((slot) => slot.value));
      await cart.getByRole('radio', { name: choice.label }).check();
      await expect(cart.locator('input[type=email]')).toHaveValue(email);
      await cart.getByLabel('Name', { exact: true }).fill('Maeve Lindgren');
      await cart.getByLabel('Mobile, for a text').fill('+1 (929) 555-0146');
      await cart.getByRole('button', { name: 'Reserve for pickup' }).click();
      const lookupLink = cart.getByRole('link', { name: 'Check your reservation' });
      await expect(lookupLink).toBeVisible();
      const lookup = new URL((await lookupLink.getAttribute('href'))!, web);
      const ref = lookup.searchParams.get('ref')!;
      expect(ref).toMatch(/^ST-[A-Z0-9]{4}$/);
      const noun = choice.count === 1 ? 'piece' : 'pieces';
      await expect(cart.locator('.cart-done p')).toHaveText(
        'Thanks, Maeve. ' +
          choice.count +
          ' ' +
          noun +
          ' on hold for ' +
          choice.value.toLowerCase() +
          ', reference ' +
          ref +
          ". We'll text you when it's ready at the counter.",
      );
      await lookupLink.click();
      await expect(page.locator('.res-main')).toContainText(product.name);
      const guest = await browser.newPage();
      try {
        await guest.goto(lookup.href + '&now=' + at);
        await expect(guest.locator('.res-main')).toContainText(ref);
      } finally {
        await guest.close();
      }

      const details = await request.get(web + '/api/web/reservations/' + ref, {
        params: { asOf: at, code: lookup.searchParams.get('code')! },
      });
      const record: Reservation = await details.json();
      expect(record).toMatchObject({
        ref,
        email,
        when: choice.value,
        createdAt: new Date(at + ':00-05:00').toISOString(),
      });
      expect(record.items).toMatchObject([
        { slug: product.slug, size, qty: choice.count, storeId: shop, preparedAt: null },
      ]);
      const after = await (await request.get(api('stock'))).json();
      expect(after.stock[product.slug][shop][size]).toBe(
        stock[product.slug][shop][size] - choice.count,
      );
      await page.goto(desk + '/desk/dev-login?as=ines@sorenandthorne.com&now=' + at);
      const row = page
        .getByRole('table', { name: 'To prepare' })
        .getByRole('row')
        .filter({ hasText: ref });
      await expect(row).toContainText(product.name);
      await expect(row).toContainText('Maeve Lindgren');
      const session = await page.request.get(desk + '/api/desk/session?asOf=' + at);
      expect(await session.json()).toMatchObject({ name: 'Ines Holm', shopId: 'greenpoint' });
      if (index === 0) {
        await page.goto(office + '/office/dev-login?as=kat@sorenandthorne.com&now=' + at);
        await expect(page.getByRole('navigation', { name: 'Back office' })).toBeVisible();
        const params = { ref, code: record.code, asOf: at };
        await page.goto(office + '/office/messages/preview?' + new URLSearchParams(params));
        const preview = await (
          await page.request.get(office + '/api/office/messages/preview', { params })
        ).json();
        const confirmation = preview.messages.find(
          (message: { name: string }) => message.name === 'Confirmation',
        );
        await expect(page.getByText(confirmation.subject, { exact: true })).toBeVisible();
        expect(
          (
            await page.request.post(office + '/api/office/messages/run', { params: { asOf: at } })
          ).ok(),
        ).toBe(true);
        let offset = 0;
        let delivered;
        do {
          const log = await (
            await page.request.get(office + '/api/office/messages/log', {
              params: { asOf: at, offset },
            })
          ).json();
          delivered = log.rows.find(
            (row: { ref: string; name: string }) => row.ref === ref && row.name === 'Confirmation',
          );
          offset = log.next ?? -1;
        } while (!delivered && offset >= 0);
        expect(delivered).toMatchObject({
          ...confirmation,
          recipient: email,
          locale: record.locale,
          ref,
        });
      }
      expect(clockErrors).toEqual([]);
    },
  );
}

test('a Spanish account reserves in its language and signs out', async ({ page, request }) => {
  const at = '2027-03-09T12:20';
  const email = 'june.chen@example.org';
  await page.goto(web + '/account/dev-login?as=' + email + '&now=' + at);
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Tu cuenta' })).toBeVisible();
  await expect(page.getByText(email, { exact: true })).toBeVisible();

  await page.goto(web + '/shop');
  await page.locator('a[data-card]').first().click();
  const sizes = page.locator('.sizes label[data-sold="false"]');
  await expect(page.getByRole('button', { name: 'Añadir a la cesta de recogida' })).toBeEnabled();
  if (await sizes.count()) await sizes.first().click();
  await page.getByRole('button', { name: 'Añadir a la cesta de recogida' }).click();
  const cart = page.getByRole('dialog', { name: 'Cesta de recogida' });
  await expect(cart.locator('input[type=email]')).toHaveValue(email);
  await expect(cart.getByRole('combobox')).toHaveValue('es');
  await cart.getByLabel('Nombre', { exact: true }).fill('June Chen');
  await cart.getByLabel('Móvil, para enviarte un mensaje').fill('+1 (347) 555-0138');
  await cart.getByRole('button', { name: 'Reservar para recoger' }).click();
  await expect(cart).toContainText(
    'Gracias, June. Guardamos 1 prenda para hoy, después de las 15:00',
  );
  await cart.getByRole('link', { name: 'Consulta tu reserva' }).click();
  await expect(page.locator('.res-main')).toContainText('Referencia ST-');
  const lookup = new URL(page.url());
  const record = await request.get(
    web + '/api/web/reservations/' + lookup.searchParams.get('ref'),
    {
      params: { code: lookup.searchParams.get('code')!, asOf: at },
    },
  );
  expect(await record.json()).toMatchObject({ email, locale: 'es', when: choices[0].value });
  await page.goto(web + '/account');
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page.getByRole('button', { name: 'Iniciar sesión' })).toBeVisible();
  const session = await page.request.get(web + '/api/web/session?asOf=' + at);
  expect(session.status()).toBe(200);
  expect(await session.json()).toBeNull();
});
