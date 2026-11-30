import { afterEach, it, expect, vi } from 'vitest';
import { ProviderStore } from '../../../messaging/store.ts';
import { createProvider } from '../../../messaging/app.ts';
import { openDatabase } from '../index.ts';
import { sendCampaign, editCampaign, campaigns } from './office-newsletter.ts';
import { acceptReceipt } from './provider-receipts.ts';
import { messageDeliveries } from '../schema.ts';
import { eq } from 'drizzle-orm';
import { sendEventReminders } from '../../routes/office/office-jobs.ts';
import { events } from '../schema.ts';
import { reserveSeats } from './office-events.ts';
afterEach(() => vi.unstubAllGlobals());
it('retries a failed submission with the original preferences token and counts the delivered webhook', async () => {
  const conn = await openDatabase('memory://', ''),
    provider = new ProviderStore(':memory:'),
    app = createProvider(provider, () => new Date('2027-05-19T17:00:00Z'));
  const db = conn.db,
    at = new Date('2024-05-13T15:00:00Z'),
    future = new Date(+at + 3600000),
    after = new Date(+future + 60000);
  try {
    let down = true;
    vi.stubGlobal('fetch', async (url: URL, init: RequestInit) => {
      if (down) throw new Error('Connection refused');
      const response = await app.inject({
        url: url.pathname,
        method: 'POST',
        headers: Object.fromEntries(new Headers(init.headers)),
        payload: String(init.body),
      });
      return Response.json(response.json(), { status: response.statusCode });
    });
    const campaign = await editCampaign(
      db,
      {
        title: 'Workshop notes',
        version: 0,
        segment: 'es',
        en: { subject: 'Studio notes', body: 'The rails are ready.' },
        es: { subject: 'Notas del taller', body: 'Los percheros están listos.' },
        sendAt: future.toISOString(),
      },
      'editor',
      at,
    );
    await expect(sendCampaign(db, campaign.value.id, campaign.version, future)).rejects.toThrow(
      'Retry',
    );
    const pending = await db
      .select()
      .from(messageDeliveries)
      .where(eq(messageDeliveries.ref, campaign.value.id));
    expect(pending.length).toBeGreaterThan(0);
    expect(pending.every((r) => r.status === 'failed')).toBe(true);
    down = false;
    await sendCampaign(db, campaign.value.id, campaign.version, future);
    const submitted = await db
      .select()
      .from(messageDeliveries)
      .where(eq(messageDeliveries.ref, campaign.value.id));
    expect(submitted).toHaveLength(pending.length);
    for (const row of submitted) {
      expect(row.body).toBe(pending.find((p) => p.id === row.id)!.body);
      expect(row.locale).toBe('es');
      expect(row.body).toContain('/newsletter/preferences#token=');
      expect(row.body).toContain(
        'Ver en el navegador: https://sorenandthorne.com/newsletter/archive/' +
          campaign.value.id +
          '?lang=es',
      );
      const timeline = provider.report(row.id, after);
      expect(timeline.message.status).toBe('delivered');
      for (const event of timeline.events) await acceptReceipt(db, event, after);
    }
    expect((await campaigns(db, after)).find((c) => c.id === campaign.value.id)).toMatchObject({
      delivered: submitted.length,
      failed: 0,
      audience: submitted.length,
    });
    const slug = 'early-summer-repairs',
      reminder = new Date('2027-05-18T13:00:00Z');
    await db.insert(events).values({
      position: 1200,
      record: {
        slug,
        date: '2027-05-19',
        time: '3pm',
        title: 'Repairs',
        shopId: 'fort-greene',
        note: 'Bring a shirt.',
        spanish: { title: 'Arreglos', note: 'Trae una camisa.', time: '15:00' },
      },
    });
    const booking = await reserveSeats(
      db,
      slug,
      { name: 'Eva Santos', email: 'eva.santos@example.net', locale: 'es', guests: 2 },
      new Date(+reminder - 86400000),
    );
    await sendEventReminders(db, reminder);
    const [message] = await db
      .select()
      .from(messageDeliveries)
      .where(eq(messageDeliveries.ref, booking.entry.id));
    expect(message.subject).toBe('Mañana: Arreglos');
    expect(message.body).toContain('Fort Greene');
    await sendEventReminders(db, reminder);
    expect(
      await db.select().from(messageDeliveries).where(eq(messageDeliveries.ref, booking.entry.id)),
    ).toHaveLength(1);
  } finally {
    await app.close();
    provider.close();
    await conn.close();
  }
});
