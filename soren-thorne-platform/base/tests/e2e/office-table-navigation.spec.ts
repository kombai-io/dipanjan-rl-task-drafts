import { expect, test } from '@playwright/test';
const office = process.env.ST_OFFICE_URL ?? 'http://127.0.0.1:5175';
for (const [name, address, endpoint, label, filter, value] of [
  ['photographs', 'images', 'media', 'Photo folder', 'folder', 'products'],
  ['translations', 'translations', 'translations', 'Record type', 'kind', 'product'],
]) {
  test(
    name + ' restores the requested page and filter when navigating history',
    async ({ page }) => {
      await page.goto(office + '/office/dev-login?as=sofie@sorenandthorne.com');
      await expect(page).toHaveURL(office + '/office');
      await page.waitForLoadState('networkidle');
      const api = '/api/office/work/' + endpoint;
      const url = office + '/office/catalog/' + address + '?table.page=3';
      async function transition(action: () => Promise<unknown>, number: number, selected: string) {
        const received = page.waitForResponse((response) => {
          const request = new URL(response.url());
          return request.pathname === api && response.request().method() === 'GET';
        });
        await action();
        const response = await received;
        const requested = new URL(response.url()).searchParams;
        expect(response.ok()).toBeTruthy();
        expect(requested.get('page')).toBe(String(number));
        expect(requested.get(filter) ?? '').toBe(selected);
        const location = new URL(page.url()).searchParams;
        expect(location.get('table.page') ?? '1').toBe(String(number));
        expect(location.get(filter) ?? '').toBe(selected);
        await expect(page.getByLabel(label)).toHaveValue(selected);
        await expect(page.getByText(new RegExp('^Page ' + number + ' of '))).toBeVisible();
      }
      await transition(() => page.goto(url), 3, '');
      await transition(() => page.getByLabel(label).selectOption(value), 1, value);
      await transition(() => page.goBack(), 3, '');
      await transition(() => page.goForward(), 1, value);
    },
  );
}
