import { test, expect, type Page } from '@playwright/test';
const office = process.env.ST_OFFICE_URL ?? 'http://127.0.0.1:5175';
const now = '2027-02-11T14:00';
async function login(page: Page, who = 'sofie') {
  await page.goto(
    office + '/office/dev-login?' + new URLSearchParams({ as: who + '@sorenandthorne.com', now }),
  );
  await expect(page.getByRole('navigation', { name: 'Back office' })).toBeVisible();
}
test('buyer compares trading periods', async ({ page }) => {
  await login(page);
  await page
    .getByRole('navigation', { name: 'Back office' })
    .getByRole('link', { name: 'Catalog', exact: true })
    .click();
  await page.getByRole('link', { name: 'Merchandising grid' }).click();
  const table = page.getByRole('table', { name: 'Products by size' });
  await expect(table).toBeVisible();
  for (const shop of ['Red Hook', 'Fort Greene', 'Greenpoint'])
    await expect(table.getByRole('button', { name: shop, exact: true })).toBeVisible();
  const first = table.getByRole('row').nth(1);
  await expect(first.getByRole('cell').nth(4)).toHaveText(/^\$\d/);
  await expect(first.getByRole('link')).toHaveAttribute('href', /^\/office\/catalog\/products\//);
  const tools = page.getByRole('region', { name: 'Grid tools' });
  await tools.getByRole('button', { name: 'Import CSV' }).click();
  await expect(page.getByRole('heading', { name: 'Import catalog CSV' })).toBeVisible();
  const download = page.waitForEvent('download');
  await tools.getByRole('button', { name: 'Export CSV' }).click();
  expect((await download).suggestedFilename()).toBe('merchandising.csv');
  await page.goto(
    office + '/office/reports/trading?from=2026-11-16&to=2026-11-22&kind=returns-rate',
  );
  await expect(page.getByRole('heading', { name: 'Returns rate' })).toBeVisible();
  await expect(
    page.getByText('Returned units at the accepting shop', { exact: false }),
  ).toBeVisible();
  await page.getByLabel('Measure', { exact: true }).selectOption('hem-turnaround');
  await expect(page).toHaveURL(/kind=hem-turnaround/);
  await expect(page.getByRole('heading', { name: 'Hem turnaround' })).toBeVisible();
});
test('office follows a Spanish weekly note from its live-stock preview to the provider timeline', async ({
  page,
}) => {
  await login(page);
  await page.goto(office + '/office/messages/preview?digest=CU9&week=2026-04-23');
  await expect(page.getByText('De vuelta en Red Hook esta semana', { exact: true })).toBeVisible();
  await expect(page.getByText('Spanish', { exact: true })).toBeVisible();
  await page.goto(
    office + '/office/messages/delivery/' + encodeURIComponent('digest/2026-04-23/CU9'),
  );
  await expect(
    page.getByRole('heading', { name: 'De vuelta en Red Hook esta semana' }),
  ).toBeVisible();
  await expect(page.getByText('Delivered', { exact: true })).toBeVisible();
  await page.goto(office + '/office/messages/suppressions');
  await expect(page.getByRole('table', { name: 'Provider suppressions' })).toBeVisible();
});
test('opens a weekly rota, bilingual campaign and saved studio draft with a field diff', async ({
  page,
}) => {
  await login(page);
  await page.goto(office + '/office/staff/rota?shop=fort-greene&week=2026-10-21');
  await expect(
    page
      .getByRole('table', { name: 'Hours for the week' })
      .getByRole('row', { name: /^Total hours/ }),
  ).toBeVisible();
  const friday = page.getByRole('region', { name: /^Fri,? 23 Oct/ });
  await expect(friday.getByText('Cover approved', { exact: true })).toBeVisible();
  await friday.getByRole('button').first().click();
  await expect(page.getByRole('heading', { name: 'Edit shift' })).toBeFocused();
  await page.getByRole('button', { name: 'Next week' }).click();
  await expect(page).toHaveURL(/shop=fort-greene&week=2026-10-26/);
  await page.goto(office + '/office/newsletter');
  const letters = page.getByRole('table', { name: 'Letters and sends' });
  await letters.getByRole('button', { name: 'Maren’s coats' }).click();
  await expect(letters.getByRole('heading', { name: 'Los abrigos de Maren' })).toBeVisible();
  await expect(letters.getByRole('article', { name: 'English edition' })).toContainText(
    'Letter preferences:',
  );
  await letters.getByRole('link', { name: '1 failed delivery of Maren’s coats' }).click();
  await expect(page).toHaveURL(/\/office\/messages\/log\?q=letter-2026-11-19&status=failed/);
  await page.goto(office + '/office/newsletter?tab=subscribers&locale=es&state=confirmed');
  await expect(page.getByRole('table', { name: 'Subscriber register' })).toBeVisible();
  await page.getByRole('button', { name: 'Compose a letter', exact: true }).click();
  await expect(page.getByLabel('Spanish subject')).toBeVisible();
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByText('Check the marked fields.')).toBeVisible();
  await page.goto(office + '/office/content/journal/the-coat-rail');
  await page.getByLabel('Compare version with published copy').selectOption('1');
  await expect(page.getByRole('table', { name: 'Changed fields' })).toBeVisible();
  await expect(page.getByRole('cell', { name: /Maren’s coats have reached/ })).toBeVisible();
});
test('marketing is denied a deep-linked system audit and owner can read the dated changes', async ({
  page,
}) => {
  await login(page, 'kat');
  await expect(page.getByRole('link', { name: 'System', exact: true })).toHaveCount(0);
  await page.goto(office + '/office/system');
  await expect(page.getByRole('alert')).toContainText('You don’t have access to System');
  await login(page);
  await page.getByRole('link', { name: 'System', exact: true }).click();
  await page.getByRole('textbox', { name: 'Record', exact: true }).fill('HM-');
  await expect(page.getByRole('table', { name: 'Audit entries' })).toBeVisible();
  await page.getByLabel('Person', { exact: true }).selectOption({ label: 'Edda Wilson' });
  await expect(page).toHaveURL(/actor=edda%40sorenandthorne\.com/);
  await page
    .getByRole('table', { name: 'Audit entries' })
    .getByRole('row')
    .filter({ hasText: 'Edda Wilson' })
    .getByRole('button', { name: /Hem ticket · HM-/ })
    .first()
    .click();
  const changes = page.getByRole('dialog', { name: /Hem ticket · HM-/ });
  await expect(changes.getByRole('table', { name: 'Changed fields' })).toBeVisible();
  await expect(changes.getByText('Edda Wilson').first()).toBeVisible();
  await changes.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(changes).toBeHidden();
});
