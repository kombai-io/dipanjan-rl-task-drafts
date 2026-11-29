import { test, expect } from '@playwright/test';
import type { ReservationChangeView } from '@st/shared/contracts/customer-reservation';

const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';

for (const locale of ['en', 'es'] as const) {
  test(
    'an editable hold changes its collection option and removes a line in ' + locale,
    async ({ page }) => {
      const at = '2027-03-10T12:00';
      const ref = 'ST-AA21';
      const labels =
        locale === 'en'
          ? {
              heading: 'Change reservation ',
              collectAt: 'Collect at Red Hook',
              reviewWhen: 'Review collection change',
              tomorrow: /Tomorrow/,
              confirm: 'Confirm change',
              saved: 'Your collection option has changed.',
              remove: 'Review removal',
              removed: 'We’ve released the pieces you selected.',
              prepared: /started preparing your pieces/,
            }
          : {
              heading: 'Cambiar reserva ',
              collectAt: 'Recoge en Red Hook',
              reviewWhen: 'Revisar el cambio de recogida',
              tomorrow: /Mañana/,
              confirm: 'Confirmar el cambio',
              saved: 'Cambiamos tu opción de recogida.',
              remove: 'Revisar las prendas que vas a quitar',
              removed: 'Quitamos de tu reserva las prendas seleccionadas.',
              prepared: /empezamos a preparar tus prendas/,
            };
      await page.addInitScript((language) => localStorage.setItem('st-language', language), locale);
      const profile = {
        id: 'cu-test',
        name: 'Nora Berg',
        email: 'nora@example.net',
        phone: '7185550128',
        locale,
        homeShop: 'red-hook',
      };
      const base = {
        qty: 1,
        size: 'S',
        preparedAt: null,
        collectedAt: null,
        releasedAt: null,
        cancelledAt: null,
      };
      const view: ReservationChangeView = {
        reservation: {
          ref,
          createdAt: '2027-03-10T16:50:00Z',
          name: profile.name,
          phone: profile.phone,
          email: profile.email,
          when: 'Today, after 3pm',
          locale,
          items: [
            { ...base, id: 'line-one', slug: 'rail-knit', storeId: 'red-hook' },
            { ...base, id: 'line-two', slug: 'linen-shirt', storeId: 'red-hook' },
          ],
        },
        collectBy: '2027-03-12T20:00:00Z',
        eligibility: 'open',
        choices: [
          { when: 'Today, after 3pm', collectBy: '2027-03-12T20:00:00Z' },
          { when: 'Tomorrow, from 11am', collectBy: '2027-03-13T16:00:00Z' },
          { when: 'Later this week', collectBy: '2027-03-12T18:00:00Z' },
        ],
      };
      await page.route(
        (url) => url.pathname === '/api/web/session',
        (route) => route.fulfill({ json: profile }),
      );
      await page.route(
        (url) => url.pathname === '/api/web/catalog',
        (route) => route.fulfill({ json: [] }),
      );
      let ready = () => {};
      const pending = new Promise<void>((resolve) => {
        ready = resolve;
      });
      let block = false;
      let failedRemoval = false;
      await page.route(
        (url) => url.pathname === '/api/web/account/reservations/' + ref + '/change',
        async (route) => {
          expect(new URL(route.request().url()).searchParams.get('asOf')).toBe(at);
          if (route.request().method() === 'GET') {
            await pending;
            return route.fulfill({ json: { ...view, eligibility: block ? 'prepared' : 'open' } });
          }
          const input = route.request().postDataJSON();
          if (input.action === 'when') {
            expect(input).toEqual({ action: 'when', when: 'Tomorrow, from 11am' });
            view.reservation.when = input.when;
            view.collectBy = view.choices[1].collectBy;
          } else {
            expect(input).toEqual({ action: 'remove', lineIds: ['line-two'] });
            if (!failedRemoval) {
              failedRemoval = true;
              return route.fulfill({
                status: 503,
                json: { error: { code: 'UNAVAILABLE', message: 'Try again' } },
              });
            }
            view.reservation.items[1].cancelledAt = '2027-03-10T17:00:00Z';
          }
          return route.fulfill({ json: view });
        },
      );
      await page.goto(web + '/account/reservations/' + ref + '/change?now=' + at);
      await expect(page.getByRole('heading', { name: labels.heading + ref })).toBeVisible();
      await expect(page.locator('.account-main .web-skeleton')).toBeVisible();
      ready();
      await expect(page.getByText(labels.collectAt, { exact: true })).toBeVisible();
      const hold = page.locator('.old-info-box');
      const oldDate = await hold.textContent();
      await page.getByRole('radio', { name: labels.tomorrow }).check();
      await page.getByRole('button', { name: labels.reviewWhen }).click();
      await page
        .getByRole('dialog')
        .getByRole('button', { name: labels.confirm, exact: true })
        .click();
      await expect(page.getByText(labels.saved)).toBeVisible();
      await expect(hold).not.toHaveText(oldDate!);
      const line = page.getByRole('checkbox', { name: /linen-shirt/ });
      await line.check();
      await page.getByRole('button', { name: labels.remove }).click();
      const confirm = page
        .getByRole('dialog')
        .getByRole('button', { name: labels.confirm, exact: true });
      await confirm.click();
      await expect(page.getByRole('dialog').getByRole('alert')).toBeVisible();
      await confirm.click();
      await expect(page.getByText(labels.removed)).toBeVisible();
      await expect(line).toBeDisabled();
      block = true;
      await page.reload();
      await expect(page.getByText(labels.prepared)).toBeVisible();
      await expect(page.getByRole('button', { name: labels.reviewWhen })).toBeDisabled();
    },
  );
}
