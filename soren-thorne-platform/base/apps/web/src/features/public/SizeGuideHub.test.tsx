// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { renderWebPage } from '../../tests/page.tsx';
import i18n from '../../i18n/index.ts';
import { SizeGuideHub } from './SizeGuideHub.tsx';
import { sizeGuides } from '../../../../../server/db/queries/sizing.ts';
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  void i18n.changeLanguage('en');
});
it('keeps the general chart during a loading or failed label read and retries', async () => {
  let finish: (r: Response) => void = () => {};
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finish = resolve;
          }),
      )
      .mockResolvedValue(Response.json(sizeGuides({ brand: 'fjeld' }))),
  );
  renderWebPage(<SizeGuideHub />, '/size-guide?brand=fjeld');
  expect(screen.getByRole('status')).toBeTruthy();
  expect(screen.getByRole('rowheader', { name: 'Bust (cm)' })).toBeTruthy();
  await act(async () => finish(Response.json({}, { status: 500 })));
  fireEvent.click((await screen.findByRole('alert')).querySelector('button')!);
  expect(await screen.findByText('This label uses the general chart.')).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Chart type'), { target: { value: 'shoes' } });
  expect(screen.getByRole('rowheader', { name: 'Foot (cm)' })).toBeTruthy();
});
it('reads a seeded chart and formats the converted length in Spanish', async () => {
  await i18n.changeLanguage('es');
  vi.stubGlobal('fetch', async (path: string) =>
    Response.json(sizeGuides(Object.fromEntries(new URL(path, location.origin).searchParams))),
  );
  renderWebPage(<SizeGuideHub />, '/size-guide?brand=nord-vale');
  expect(
    await screen.findByRole('heading', { name: 'Tabla de tallas de Nord & Vale' }),
  ).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: i18n.t('product:inches') }));
  expect(screen.getByRole('rowheader', { name: 'Entrepierna (pulg.)' })).toBeTruthy();
  expect(
    screen.getByRole('cell', {
      name: new Intl.NumberFormat('es', { maximumFractionDigits: 1 }).format(79 / 2.54),
    }),
  ).toBeTruthy();
});
