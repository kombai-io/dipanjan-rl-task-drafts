import { expect, test } from '@playwright/test';

const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';
const desk = process.env.ST_DESK_URL ?? 'http://127.0.0.1:5174';
const office = process.env.ST_OFFICE_URL ?? 'http://127.0.0.1:5175';
const time = '2027-02-18T12:12';
const empty = { rows: [], total: 0, unfiltered: 0, page: 1, pageSize: 25, roundDate: '2027-02-17' };
const ticket = {
  ref: 'HM-ELMA',
  customerName: 'Elma',
  phone: '2125550190',
  unit: 'cm',
  inseam: 75,
  slug: 'cotton-drill-wide-trousers',
  size: 'M',
  status: 'taken-in',
  promisedDate: '2027-02-24',
  takenAt: '2027-02-15T17:22:00Z',
  takenBy: 'maya@sorenandthorne.com',
  pinnedNote: 'Finish at pin.',
  notes: '',
  purchaseId: 'P-4',
};
const cases = [
  {
    title: 'counter queue',
    area: 'desk',
    view: '/desk/hems',
    api: '/api/desk/hems',
    done: 'No pairs have come in yet.',
    data: empty,
  },
  {
    title: 'Wednesday round',
    area: 'desk',
    view: '/desk/hems/round',
    api: '/api/desk/hems/round',
    done: 'There are no pairs on this Wednesday’s list.',
    data: empty,
  },
  {
    title: 'receipt search',
    area: 'desk',
    view: '/desk/hems/intake',
    api: '/api/desk/hems/purchases',
    done: 'No purchase linked to this customer was found.',
    data: { customer: null, items: [], promisedDate: '2027-02-24' },
  },
  {
    title: 'counter ticket',
    area: 'desk',
    view: '/desk/hems/HM-ELMA',
    api: '/api/desk/hems/HM-ELMA',
    done: 'Finish at pin.',
    data: ticket,
  },
  {
    title: 'account ticket list',
    area: 'web',
    view: '/account/hems',
    api: '/api/web/account/hems',
    done: 'When you leave a pair with us, you’ll find its ticket here.',
    data: empty,
  },
  {
    title: 'account ticket detail',
    area: 'web',
    view: '/account/hems/HM-ELMA',
    api: '/api/web/account/hems/HM-ELMA',
    done: 'Finished inseam',
    data: ticket,
  },
  {
    title: 'message preview',
    area: 'office',
    view: '/office/messages/preview?hem=HM-ELMA',
    api: '/api/office/messages/preview',
    done: 'No messages for this ticket yet. Its ready mark opens the collection text.',
    data: { ref: 'HM-ELMA', locale: 'en', messages: [] },
  },
  {
    title: 'send log',
    area: 'office',
    view: '/office/messages/log',
    api: '/api/office/messages/log',
    done: 'No messages sent at this time.',
    data: empty,
  },
] as const;
for (const screen of cases) {
  test(
    screen.title + ' loads, explains a failed request and recovers on retry',
    async ({ page }) => {
      const base = { web, desk, office }[screen.area];
      const email = {
        desk: 'maya@sorenandthorne.com',
        office: 'kat@sorenandthorne.com',
        web: 'clara.mendes@example.com',
      }[screen.area];
      expect(
        (
          await page.request.post(base + '/api/' + screen.area + '/dev-login', {
            params: { asOf: time },
            data: { email },
          })
        ).ok(),
      ).toBeTruthy();
      let unblock = () => {};
      const gate = new Promise<void>((resolve) => {
        unblock = resolve;
      });
      let first = true;
      await page.route(
        (url) => url.pathname === screen.api,
        async (route) => {
          if (first) {
            first = false;
            await gate;
            await route.fulfill({
              status: 503,
              json: { error: { code: 'SERVICE_UNAVAILABLE', message: 'Temporarily unavailable.' } },
            });
          } else await route.fulfill({ json: screen.data });
        },
      );
      const path = new URL(screen.view, base);
      path.searchParams.set('now', time);
      await page.goto(path.href);
      if (screen.title === 'receipt search') {
        await page.getByLabel('Receipt mobile').fill('2125550190');
        await page.getByRole('button', { name: 'Find purchases' }).click();
      }
      const loading =
        screen.area === 'desk'
          ? page.locator('.desk-skeleton')
          : screen.area === 'web'
            ? page.locator('.web-skeleton')
            : page.locator('[aria-busy="true"]');
      await expect(loading.last()).toBeVisible();
      unblock();
      await expect(page.getByRole('alert').first()).toBeVisible();
      await page.getByRole('button', { name: 'Try again', exact: true }).last().click();
      await expect(page.getByText(screen.done, { exact: true })).toBeVisible();
    },
  );
}
