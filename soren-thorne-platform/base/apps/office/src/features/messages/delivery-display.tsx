import type { DeliveryOutcome } from '@st/shared/contracts/messages';

const outcomes: Record<DeliveryOutcome, string> = {
  delivered: 'Delivered',
  sent: 'Sent',
  bounced: 'Bounced',
  failed: 'Failed',
};

export function outcomeLabel(outcome: DeliveryOutcome) {
  return outcomes[outcome];
}

export function OutcomePill({ outcome }: { outcome: DeliveryOutcome }) {
  return (
    <span
      className="status-pill"
      data-tone={outcome === 'failed' || outcome === 'bounced' ? 'warn' : undefined}
    >
      {outcomes[outcome]}
    </span>
  );
}

/** Shortens a link's token so a letter's preferences link can be read without exposing it. */
export function maskTokens(text: string) {
  return text.replace(
    /([#?&]token=)([A-Za-z0-9_-]{8,})/g,
    (_, key: string, token: string) => key + '…' + token.slice(-4),
  );
}
