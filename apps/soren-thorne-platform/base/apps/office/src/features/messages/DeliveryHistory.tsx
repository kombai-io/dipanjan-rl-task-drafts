import { OfficeDate } from '../reports/operations-ui.tsx';
import { useWorkParams } from '../work/work-params.ts';
import { useParams, Link } from 'react-router-dom';
import { Timeline, DataTable, Button } from '@st/ui';
import type { z } from 'zod';
import type { providerReport, providerSuppressions } from '@st/shared/contracts/provider';
import { useWork, WorkState, useWorkAction, officeRequest } from '../work/OfficeWork.tsx';
import { PageHeader } from '../catalog/records.tsx';
import { routes } from '../../routes.ts';
import { MessagesHeader } from './MessagesHeader.tsx';
import './messages.css';
import { languageLabel, sentence } from '../../labels.ts';
import { officeDate } from '../reports/operations-ui.tsx';
import { maskTokens } from './delivery-display.tsx';
export function DeliveryHistory() {
  const { id = '' } = useParams();
  const query = useWork<z.infer<typeof providerReport>>(
    'provider/messages/' + encodeURIComponent(id),
  );
  const action = useWorkAction();
  return (
    <>
      <PageHeader
        title="Delivery history"
        parent={{ to: routes.url('sendLog'), label: 'Send log' }}
      />
      <WorkState query={query} label="delivery history">
        {({ message, events, suppressed }) => (
          <>
            <section className="panel office-delivery">
              <h2>{message.subject || (message.kind === 'text' ? 'Text message' : 'Email')}</h2>
              <p className="office-delivery-meta">
                {message.recipient} · {languageLabel(message.locale)}
              </p>
              <p lang={message.locale} className="office-message-body">
                {maskTokens(message.body)}
              </p>
            </section>
            <section className="panel">
              {events.length ? (
                <Timeline
                  label="Provider timeline"
                  formatTime={(at) => officeDate(at, true)}
                  entries={events.map((e) => ({
                    id: e.id,
                    title: sentence(e.status),
                    at: e.at,
                    detail: e.reason ?? undefined,
                  }))}
                />
              ) : (
                <p>No provider marks have arrived.</p>
              )}
              {!suppressed && (message.status === 'failed' || message.status === 'bounced') && (
                <Button
                  disabled={action.pending}
                  onClick={() =>
                    void action.submit(
                      () =>
                        officeRequest(
                          'provider/messages/' + encodeURIComponent(message.clientId) + '/retry',
                          'POST',
                          { eventId: events.at(-1)?.id },
                        ),
                      'Retry requested.',
                    )
                  }
                >
                  Retry delivery
                </Button>
              )}
              {suppressed && (
                <Link className="link-under" to={routes.url('suppressions')}>
                  View suppressed addresses
                </Link>
              )}
              {action.feedback}
            </section>
          </>
        )}
      </WorkState>
    </>
  );
}
export function Suppressions() {
  const { view, onViewChange } = useWorkParams('table.');
  const query = useWork<z.infer<typeof providerSuppressions>>('provider/suppressions');
  return (
    <>
      <MessagesHeader title="Suppressed addresses" />
      <WorkState query={query} label="suppressions">
        {(rows) => (
          <DataTable
            view={view}
            onViewChange={onViewChange}
            label="Provider suppressions"
            hideLabel
            rows={rows}
            getKey={(r) => r.recipient}
            empty="No addresses have been suppressed."
            columns={[
              { key: 'recipient', label: 'Recipient', value: (r) => r.recipient },
              { key: 'reason', label: 'Reason', value: (r) => r.reason },
              {
                key: 'at',
                label: 'Suppressed at',
                value: (r) => r.at,
                render: (r) => <OfficeDate at={r.at} withTime />,
              },
              {
                key: 'messageId',
                label: 'Message',
                value: (r) => r.messageId,
                render: (r) => (
                  <Link to={routes.url('deliveryHistory', { id: r.messageId })}>
                    Delivery history
                  </Link>
                ),
              },
            ]}
          />
        )}
      </WorkState>
    </>
  );
}
