// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Accordion, Button, Input } from './controls.tsx';
import { ProductCard } from './ProductCard.tsx';
import products from '../../../server/db/seed/products.json';
afterEach(cleanup);
it('names fields and associates the inline error', () => {
  render(<Input label="Mobile" error="Enter a number" />);
  const field = screen.getByRole('textbox', { name: 'Mobile' });
  expect(field.getAttribute('aria-describedby')).toBe(screen.getByRole('alert').id);
});
it('uses native disclosure and button semantics', () => {
  render(
    <>
      <Accordion heading="Care">Dry flat</Accordion>
      <Button>Done</Button>
    </>,
  );
  fireEvent.click(screen.getByText('Care'));
  expect(screen.getByText('Care').closest('details')!.open).toBe(true);
  expect(screen.getByText('Done').getAttribute('type')).toBe('button');
});
it('renders available sizes and hides an unavailable card', () => {
  const product = products[0];
  const props = {
    product,
    labels: {
      image: product.name,
      price: '$285',
      newTag: 'New',
      colour: 'Oat',
      stock: '2 left in shop',
    },
  };
  const view = render(<ProductCard {...props} quantities={{ S: 2 }} />);
  expect(screen.getByRole('link').getAttribute('data-sizes')).toBe('S');
  expect(screen.getByText('2 left in shop').previousElementSibling?.textContent).toBe('$285');
  view.rerender(<ProductCard {...props} quantities={{ S: 0 }} />);
  expect(screen.queryByRole('link')).toBeNull();
});
