import { expect, test } from '@playwright/test';

const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';
const at = '2027-03-04T13:10';

test('Spanish editorial navigation and English body fallback keep shopping in Spanish', async ({
  page,
}) => {
  await page.goto(web + '/help?now=' + at);
  const language = page.getByRole('combobox', { name: 'Language' });
  await language.selectOption('es');

  const help = page.locator('.public-help-index');
  await expect(help.locator('li')).toHaveCount(14);
  await help.getByRole('link', { name: 'Reserva y recogida', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Reserva y recogida');
  await expect(page.locator('.public-crumbs')).toContainText('Ayuda');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.locator('.public-body')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.public-body')).toContainText('We don’t ship. Reserve a piece online');
  await page.locator('.public-help-nav').getByRole('link', { name: 'Cuentas' }).click();
  await expect(page.locator('.public-body')).toHaveAttribute('lang', 'es');
  await expect(page.locator('.public-body')).toContainText(
    'Con una cuenta puedes consultar tus reservas',
  );

  await page.getByRole('link', { name: 'Diario', exact: true }).click();
  await expect(page.locator('.public-journal-grid li')).toHaveCount(12);
  const journalNext = page
    .locator('.editorial-pager')
    .getByRole('link', { name: 'Siguiente', exact: true });
  await journalNext.click();
  await expect(page.locator('.public-journal-grid li')).toHaveCount(3);
  await page.getByRole('link', { name: /Ya abrimos/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ya abrimos');
  await expect(page.locator('.public-crumbs')).toContainText('Diario');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.locator('.public-body')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.public-body')).toContainText(
    'After eight months of sanding floors and arguing about rails',
  );
  await page.getByRole('link', { name: 'Todas las notas' }).click();
  const translatedPost = page.getByRole('link', { name: /Los abrigos de Maren/ });
  await expect(page.locator('.public-journal-grid')).toBeVisible();
  if (!(await translatedPost.count())) await journalNext.click();
  await translatedPost.click();
  await expect(page.locator('.public-body')).toHaveAttribute('lang', 'es');
  await expect(page.locator('.public-body')).toContainText(
    'Ya llegaron los abrigos sin forro de Maren.',
  );

  await page
    .getByRole('navigation', { name: 'Principal' })
    .getByRole('link', { name: 'Novedades', exact: true })
    .click();
  await expect(page).toHaveURL(/\/shop$/);
  await page.locator('a[data-card]').first().click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.getByRole('button', { name: 'Añadir a la cesta de recogida' })).toBeVisible();

  const search = page.getByRole('combobox', { name: 'Buscar en la tienda' });
  await search.fill('suéter avena');
  await expect(
    page
      .getByRole('listbox', { name: 'Resultados de búsqueda' })
      .getByRole('option', { name: /Suéter de alpaca cepillada/ }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Ver todos los resultados' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Búsqueda: «suéter avena»');
  await expect(page.locator('a[data-card][data-slug="brushed-alpaca-crewneck"]')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
});

for (const locale of ['en', 'es'] as const) {
  test('public visiting and information routes in ' + locale, async ({ page }) => {
    const headings =
      locale === 'en'
        ? [
            ['/events', 'Events'],
            ['/events/halden-denim-fitting', 'Halden denim fitting'],
            ['/shops', 'Our shops'],
            ['/shops/fort-greene', 'Fort Greene'],
            ['/bar', 'The wine bar'],
            ['/about', 'About'],
            ['/privacy', 'Privacy'],
            ['/terms', 'Terms'],
            ['/newsletter/confirm', 'You’re on the list'],
          ]
        : [
            ['/events', 'Eventos'],
            ['/events/halden-denim-fitting', 'Prueba de jeans Halden'],
            ['/shops', 'Nuestras tiendas'],
            ['/shops/fort-greene', 'Fort Greene'],
            ['/bar', 'El bar de vinos'],
            ['/about', 'Quiénes somos'],
            ['/privacy', 'Privacidad'],
            ['/terms', 'Condiciones'],
            ['/newsletter/confirm', 'Ya estás en la lista'],
          ];
    await page.addInitScript((value) => localStorage.setItem('st-language', value), locale);
    for (const [index, [path, title]] of headings.entries()) {
      await page.goto(web + path + (index === 0 ? '?now=' + at : ''));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      if (path === '/shops') await expect(page.locator('.public-grid li')).toHaveCount(3);
      if (path === '/events') {
        await expect(page.locator('.public-event-list li')).toHaveCount(12);
        await page.locator('.editorial-pager a').filter({ hasText: /^2$/ }).click();
        await expect(page.locator('.public-event-list li')).toHaveCount(6);
      }
    }
  });
}
