import { expect, it } from 'vitest';
import { maskTokens } from './delivery-display.tsx';

it('shortens a preferences token and leaves the rest of the letter as written', () => {
  const body =
    'Maren’s coats are on the journal.\n\nLetter preferences: https://sorenandthorne.com/newsletter/preferences#token=e50b3f88bfa0faf85c6b649cb91694aa0002727db42b37348e5eab5b64333e9d';
  expect(maskTokens(body)).toBe(
    'Maren’s coats are on the journal.\n\nLetter preferences: https://sorenandthorne.com/newsletter/preferences#token=…3e9d',
  );
  expect(maskTokens('See https://example.com/a?page=2&token=abc')).toBe(
    'See https://example.com/a?page=2&token=abc',
  );
});
