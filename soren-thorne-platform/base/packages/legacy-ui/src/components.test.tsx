// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { OldCard, FormRow, StoreBanner, InfoBox } from './index.tsx';
it('relates an account input to its visible label', () => {
  render(
    <OldCard title="Profile">
      <FormRow label="Mobile">{(id) => <input id={id} />}</FormRow>
      <StoreBanner name="Red Hook" address="317 Van Brunt Street" />
      <InfoBox>Pickup only</InfoBox>
    </OldCard>,
  );
  expect(screen.getByLabelText('Mobile').tagName).toBe('INPUT');
  expect(screen.getByRole('heading').textContent).toBe('Profile');
});
