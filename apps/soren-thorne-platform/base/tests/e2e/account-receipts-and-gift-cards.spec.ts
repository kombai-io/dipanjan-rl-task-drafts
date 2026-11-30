import { expect, test, type Page, type Route } from '@playwright/test';

const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';
const at = '2027-05-12T12:00';
const profile = {
  id: 'cu-nora',
  name: 'Nora Ellis',
  phone: '+1 (718) 555-0931',
  email: 'nora@example.net',
  locale: 'en',
  homeShop: 'red-hook',
};
const receipt = {
  id: 'P-499',
  at: '2027-05-08T17:24:00Z',
  payments: [],
  items: [{ id: 'one', slug: 'rail-knit', size: 'M', qty: 1, price: 180, sale: false }],
};
const event = {
  date: '2027-06-10',
  time: '6pm–8pm',
  title: 'Denim fitting',
  shopId: 'fort-greene',
  note: 'A fitting with the maker.',
  slug: 'denim-fitting',
  spanish: { title: 'Prueba de vaqueros', note: 'Una prueba con la diseñadora.' },
};

function route(page: Page, suffix: string, respond: (request: Route) => Promise<void>) {
  return page.route(
    (url) => url.pathname === '/api/web/' + suffix,
    (request) => {
      expect(new URL(request.request().url()).searchParams.get('asOf')).toBe(at);
      return respond(request);
    },
  );
}
const bad = (request: Route, status: number, code: string, fields?: Record<string, string>) =>
  request.fulfill({
    status,
    json: { error: { code, message: 'This request could not be completed', fields } },
  });

async function visit(page: Page, path: string) {
  const url = new URL(path, web);
  url.searchParams.set('now', at);
  await page.goto(url.href);
}
async function spanish(page: Page) {
  await page.addInitScript(() => localStorage.setItem('st-language', 'es'));
}

test('a receipt shows the shop that took the return', async ({ page }) => {
  await spanish(page);
  await route(page, 'session', (request) => request.fulfill({ json: profile }));
  await route(page, 'catalog', (request) => request.fulfill({ json: [] }));
  let unlocked = () => {};
  const pending = new Promise<void>((resolve) => {
    unlocked = resolve;
  });
  await route(page, 'account/purchases/' + receipt.id, async (request) => {
    await pending;
    return request.fulfill({ json: receipt });
  });
  let fails = true;
  await route(page, 'account/purchases/' + receipt.id + '/returns', (request) => {
    if (fails) return bad(request, 503, 'RETURNS');
    const known = new URL(request.request().url()).searchParams.get('kind');
    const rows =
      known === 'refund'
        ? []
        : [
            {
              id: 'RT-10',
              at: '2027-05-10T18:24:00Z',
              shopId: 'greenpoint',
              purchaseId: receipt.id,
              lines: [
                {
                  lineId: 'one',
                  slug: 'rail-knit',
                  size: 'M',
                  qty: 1,
                  reason: 'Fit',
                  condition: 'as-new',
                  unitPrice: 180,
                },
              ],
              outcome: { kind: 'credit' },
              amountCents: 18000,
              creditCard: '0456',
            },
          ];
    return request.fulfill({
      json: { rows, total: rows.length, unfilteredTotal: 1, page: 1, pageSize: 25 },
    });
  });
  await visit(page, '/account/purchases/' + receipt.id);
  const root = page.locator('.account-main');
  await expect(root.locator('.web-skeleton').first()).toBeVisible();
  unlocked();
  await expect(root.getByRole('heading', { name: 'Recibo ' + receipt.id })).toBeVisible();
  await expect(root.getByRole('list', { name: 'Prendas del recibo' })).toContainText('rail-knit');
  await expect(root.getByText('No pudimos cargar las devoluciones de este recibo.')).toBeVisible();
  fails = false;
  await root.getByRole('button', { name: 'Volver a intentar' }).click();
  await expect(root.getByText('Saldo en una tarjeta regalo que termina en 0456.')).toBeVisible();
  await expect(root.getByText(/Greenpoint/)).toBeVisible();
  await root.getByRole('combobox', { name: 'Resultado de la devolución' }).selectOption('refund');
  await expect(page).toHaveURL(/kind=refund/);
  await expect(root.getByText('No hay coincidencias con esos filtros.')).toBeVisible();
});

test('a gift card names the shop where it was used', async ({ page }) => {
  let tries = 0;
  await route(page, 'gift-cards/balance', (request) => {
    expect(request.request().postDataJSON()).toEqual({ number: 'GC-0912344321', pin: '0001' });
    if (++tries === 1) return bad(request, 404, 'CARD_NOT_FOUND');
    if (tries === 2) return bad(request, 429, 'RATE_LIMITED');
    return request.fulfill({
      json: {
        ending: '4321',
        balanceCents: 5500,
        status: 'active',
        history: [
          {
            id: 'use',
            at: '2027-05-08T14:00:00Z',
            shopId: 'fort-greene',
            kind: 'used',
            amountCents: 4500,
          },
        ],
      },
    });
  });
  await visit(page, '/gift-cards');
  const balance = page.getByRole('region', { name: 'Check your balance' });
  await balance.getByRole('button', { name: 'Check balance' }).click();
  await expect(balance.getByLabel('PIN')).toHaveAttribute('aria-invalid', 'true');
  await balance.getByLabel('Card number').fill('GC-0912344321');
  await balance.getByLabel('PIN').fill('0001');
  const lookup = balance.getByRole('button', { name: 'Check balance' });
  await lookup.click();
  await expect(balance.getByRole('alert')).toContainText(/couldn’t find a card/);
  await lookup.click();
  await expect(balance.getByRole('alert')).toContainText(/fifteen minutes/);
  await lookup.click();
  await expect(balance.getByRole('status')).toContainText('$55');
  await expect(balance.getByText(/Fort Greene/)).toBeVisible();
  await expect(balance.getByLabel('PIN')).toHaveValue('');
});

test('a full event takes a waitlist request and its email link supports whole-party cancellation', async ({
  page,
}) => {
  await spanish(page);
  await route(page, 'events', (request) => request.fulfill({ json: [event] }));
  await route(page, 'session', (request) => bad(request, 401, 'SIGN_IN_REQUIRED'));
  await route(page, 'events/' + event.slug + '/rsvp', (request) => {
    if (request.request().method() === 'GET')
      return request.fulfill({
        json: { capacity: 12, confirmed: 12, waiting: 2, remaining: 0, open: true },
      });
    expect(request.request().postDataJSON()).toEqual({
      name: profile.name,
      email: profile.email,
      guests: 2,
      locale: 'es',
    });
    return request.fulfill({
      status: 201,
      json: { id: 'booking-1', status: 'waitlisted', guests: 2 },
    });
  });
  const booking = {
    ...profile,
    id: 'booking-1',
    eventSlug: event.slug,
    eventTitle: event.title,
    eventDate: event.date,
    shopId: event.shopId,
    status: 'waitlisted',
    guests: 2,
    checkedAt: null,
  };
  await route(page, 'events/booking', (request) => request.fulfill({ json: booking }));
  await route(page, 'events/booking/cancel', (request) =>
    request.fulfill({ json: { ...booking, status: 'cancelled' } }),
  );
  await visit(page, '/events/' + event.slug);
  const form = page.getByRole('region', { name: 'Reserva tu plaza' });
  await expect(form.getByText(/evento está completo/)).toBeVisible();
  const submit = form.getByRole('button', { name: 'Apuntarme a la lista de espera' });
  await submit.click();
  await expect(form.getByLabel('Nombre')).toHaveAttribute('aria-invalid', 'true');
  await form.getByLabel('Nombre').fill(profile.name);
  await form.getByLabel('Correo electrónico de la reserva').fill(profile.email);
  await form.getByLabel('Personas en el grupo').fill('2');
  await submit.click();
  await expect(form.getByRole('status')).toContainText('Estás en la lista de espera.');
  await visit(page, '/events/booking#token=' + 'a'.repeat(64));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gestiona tu reserva');
  await page.getByRole('button', { name: 'Cancelar reserva' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancelar estas plazas' }).click();
  await expect(page.getByRole('status')).toContainText('Tu reserva se canceló.');
});

test('account notification changes roll back, then a privacy request yields a private download', async ({
  page,
}) => {
  let reject = true;
  const prefs = { reminders: true, digest: true, newsletter: false, events: true };
  await route(page, 'session', (request) => request.fulfill({ json: profile }));
  await route(page, 'account/notifications', (request) => {
    if (request.request().method() === 'GET') return request.fulfill({ json: prefs });
    if (reject) return bad(request, 503, 'OFFLINE');
    Object.assign(prefs, request.request().postDataJSON());
    return request.fulfill({ json: prefs });
  });
  let exportRequested = false;
  await route(page, 'account/exports', (request) => {
    const base = {
      id: 'export-one',
      requestedAt: '2027-05-12T16:00:00Z',
      readyAt: '2027-05-12T16:00:00Z',
    };
    if (request.request().method() === 'POST') {
      exportRequested = true;
      return request.fulfill({ status: 201, json: { ...base, status: 'queued' } });
    }
    return request.fulfill({ json: exportRequested ? { ...base, status: 'ready' } : null });
  });
  await route(page, 'account/delete', (request) => request.fulfill({ status: 204 }));
  await visit(page, '/account/notifications');
  const digest = page.getByRole('checkbox', { name: /Wishlist digest/ });
  await expect(digest).toBeChecked();
  await digest.click();
  await expect(page.getByText('We couldn’t save these preferences.')).toBeVisible();
  await expect(digest).toBeChecked();
  reject = false;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(digest).not.toBeChecked();
  await page.getByRole('link', { name: 'Privacy', exact: true }).first().click();
  await expect(page).toHaveURL(/tab=privacy/);
  await page.getByRole('button', { name: 'Request a copy' }).click();
  await expect(page.getByRole('link', { name: 'Download JSON' })).toHaveAttribute(
    'href',
    /exports\/export-one\/download\?asOf=/,
  );
  await page.getByRole('button', { name: 'Request account deletion' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Send confirmation link' }).click();
  await expect(page.getByText('Check your inbox for a confirmation link.')).toBeVisible();
});

test('newsletter confirmation, preferences and resubscribe follow the emailed token', async ({
  page,
}) => {
  const current = { subscribed: false, locale: 'en', topics: ['journal'] };
  const token = 'b'.repeat(64);
  await route(page, 'newsletter/confirm', (request) => {
    expect(request.request().postDataJSON()).toEqual({ token });
    current.subscribed = true;
    return request.fulfill({ json: current });
  });
  await route(page, 'newsletter/preferences', (request) => {
    const { token: proof, ...draft } = request.request().postDataJSON();
    expect(proof).toBe(token);
    if (request.request().method() === 'PATCH') Object.assign(current, draft);
    return request.fulfill({ json: current });
  });
  await visit(page, '/newsletter/confirm#token=' + token);
  await page.getByRole('button', { name: 'Confirm my email' }).click();
  await expect(page.getByText('You’re subscribed to the newsletter.')).toBeVisible();
  await page.getByRole('button', { name: 'Unsubscribe', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Unsubscribe', exact: true }).click();
  await expect(page.getByText('You’re unsubscribed from the newsletter.')).toBeVisible();
  await page.getByRole('button', { name: 'Resubscribe' }).click();
  await expect(page.getByText('You’re subscribed to the newsletter.')).toBeVisible();
});
