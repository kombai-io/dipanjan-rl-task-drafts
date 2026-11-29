import { writeDesk } from '../../api.ts';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Button, Dialog } from '@st/ui';
import type { HemTicket } from '@st/shared/contracts/hems';
import {
  DeskDate,
  DeskTime,
  DeskSkeleton,
  FactsPanel,
  PageHead,
  RequestFeedback,
} from '../../DeskParts.tsx';
import { deskDataKey, pieceColours, pieceName, useCatalog, useDeskData } from '../../desk-data.ts';
import { routes } from '../../routes.ts';
import { hemApi, hemPath, stageLabels, stages, type Stage } from './hem-data.ts';
import { HemStage } from './HemsPage.tsx';

const entries = [
  ['taken', 'Taken in'],
  ['out', 'With the tailor'],
  ['back', 'Back in the shop'],
  ['ready', 'Ready'],
  ['collected', 'Collected'],
] as const;

export function HemDetail({ at, reference }: { at: Date; reference: string }) {
  const path = hemApi + '/' + encodeURIComponent(reference);
  const record = useDeskData<HemTicket & { names?: Record<string, string> }>(
    path,
    at,
    'Could not open this hem ticket.',
  );
  const catalog = useCatalog(at);
  const names = new Map(catalog.data?.map((piece) => [piece.slug, piece.name]));
  const colours = pieceColours(catalog);
  const cache = useQueryClient();
  const { state } = useLocation();
  const [notice, setNotice] = useState<string>(state?.notice || '');
  const [problem, setProblem] = useState('');
  const [confirm, setConfirm] = useState<Stage | null>(null);
  const [pending, setPending] = useState<Stage | null>(null);
  const data = record.data;
  const next = data ? stages[stages.indexOf(data.status) + 1] : undefined;

  async function advance(stage: Stage) {
    setConfirm(null);
    setPending(stage);
    setProblem('');
    setNotice('');
    try {
      await writeDesk<HemTicket>(path + '/status', at, 'Could not save the new stage.', {
        status: stage,
      });
      await cache.invalidateQueries({ queryKey: deskDataKey });
      setNotice(stageLabels[stage] + ' recorded.');
    } catch (error) {
      setProblem(error instanceof Error ? error.message : 'The change could not be saved.');
    } finally {
      setPending(null);
    }
  }
  return (
    <>
      <PageHead
        title={'Hem ticket ' + reference + (data ? ' · ' + data.customerName : '')}
        back={{ to: hemPath, label: 'Back to hem tickets' }}
      />
      {record.isPending && <DeskSkeleton label="Loading the ticket…" />}
      <RequestFeedback error={record.error} retry={record.refetch} label="Hem ticket" />
      {!record.isPending && record.isError && (
        <Link className="link-under" to={hemPath}>
          Find another ticket
        </Link>
      )}
      {data && (
        <>
          <div className="desk-details">
            <FactsPanel
              title="Customer"
              facts={[
                ['Name', data.customerName],
                [
                  'Mobile',
                  <span className="desk-contact" key="phone">
                    <a className="link-under" href={'tel:' + data.phone}>
                      Call {data.phone}
                    </a>
                    <a className="link-under" href={'sms:' + data.phone}>
                      Text {data.phone}
                    </a>
                  </span>,
                ],
                [
                  'Purchase',
                  data.customerId ? (
                    <Link
                      className="link-under"
                      to={routes.url('customer', { id: data.customerId }) + '?tab=purchases'}
                    >
                      {data.purchaseId}
                    </Link>
                  ) : (
                    data.purchaseId
                  ),
                ],
              ]}
            />
            <FactsPanel
              title="Alteration"
              facts={[
                ['Stage', <HemStage key="stage" status={pending ?? data.status} />],
                [
                  'Piece',
                  pieceName(data.slug, names) +
                    (colours.get(data.slug) ? ' · ' + colours.get(data.slug) : '') +
                    ' · ' +
                    data.size,
                ],
                ['Inseam', data.inseam + ' ' + data.unit],
                ['Pinned length', data.pinnedNote],
                ['Promised date', <DeskDate key="promised" day={data.promisedDate} />],
                ...(data.notes ? [['Handoff notes', data.notes] as [string, string]] : []),
              ]}
            />
          </div>
          <section className="desk-section" aria-labelledby="hem-history">
            <h2 id="hem-history" className="h-section">
              Counter history
            </h2>
            <ol className="desk-notes">
              {entries.map(([key, title]) => {
                const stamp = data[(key + 'At') as 'takenAt'];
                const by = data[(key + 'By') as 'takenBy'];
                return (
                  stamp && (
                    <li key={key}>
                      <strong>{title}</strong>
                      <p className="desk-meta">
                        {(by && data.names?.[by]) ?? by} · <DeskTime at={stamp} />
                      </p>
                    </li>
                  )
                );
              })}
            </ol>
            {next && (
              <div className="desk-form-row desk-actions">
                <Button disabled={Boolean(pending)} onClick={() => setConfirm(next)}>
                  {stageLabels[next]}
                </Button>
              </div>
            )}
          </section>
          <Dialog
            open={Boolean(confirm)}
            heading={
              confirm ? 'Record ' + stageLabels[confirm].toLowerCase() + '?' : 'Record stage'
            }
            closeLabel="Close"
            onClose={() => setConfirm(null)}
          >
            <div className="desk-confirm">
              <p>
                {confirm === 'ready'
                  ? 'Mark this pair ready and send the customer a text.'
                  : 'Update the counter history for ' + data.ref + '.'}
              </p>
              <div className="desk-form-row">
                <Button variant="outline" onClick={() => setConfirm(null)}>
                  Keep current stage
                </Button>
                <Button onClick={() => confirm && void advance(confirm)}>Confirm</Button>
              </div>
            </div>
          </Dialog>
        </>
      )}
      {notice && (
        <p role="status" className="desk-toast">
          {notice}
        </p>
      )}
      {problem && <p role="alert">{problem}</p>}
    </>
  );
}
