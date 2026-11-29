import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button, Input, Table } from '@st/ui';
import { DeskDate, DeskSkeleton, PageHead, RequestFeedback, StatusPill } from '../../DeskParts.tsx';
import { EmptyDesk, Pager, pageSettings, useDeskParams } from '../../DeskLists.tsx';
import { readDesk } from '../../api.ts';
import { pieceColours, pieceName, useCatalog, useDeskData } from '../../desk-data.ts';
import { HemIntake } from './HemIntake.tsx';
import { HemDetail } from './HemDetail.tsx';
import { hemApi, hemPath, stageLabels, stages, type HemPage } from './hem-data.ts';
import './hems.css';

const columns = [
  ['ref', 'Ticket'],
  ['customerName', 'Customer'],
  ['slug', 'Piece'],
  ['size', 'Size'],
  ['promisedDate', 'Promised'],
  ['status', 'Stage'],
] as const;

export function HemStage({ status }: { status: keyof typeof stageLabels }) {
  return (
    <StatusPill tone={status === 'ready' ? 'note' : undefined}>{stageLabels[status]}</StatusPill>
  );
}

function Queue({ at, round }: { at: Date; round: boolean }) {
  const { params, update } = useDeskParams();
  const [printRows, setPrintRows] = useState<HemPage['rows'] | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [printError, setPrintError] = useState('');
  const status = params.get('status') || (round ? '' : 'taken-in');
  const sort = params.get('sort') || (round ? 'promisedDate' : 'open');
  const { page, limit } = pageSettings(params);
  const filters = new URLSearchParams({
    q: params.get('q') ?? '',
    sort,
    dir: params.get('dir') === 'desc' ? 'desc' : 'asc',
    page: String(page),
    pageSize: String(limit),
  });
  if (status && status !== 'all') filters.set('status', status);
  const path = hemApi + (round ? '/round?' : '?') + filters;
  const list = useDeskData<HemPage>(path, at, 'Could not open the ticket list.');
  const catalog = useCatalog(at);
  const names = new Map(catalog.data?.map((piece) => [piece.slug, piece.name]));
  const colours = pieceColours(catalog);
  const data = list.data;
  useEffect(() => {
    if (!printRows) return;
    window.print();
    setPrintRows(null);
  }, [printRows]);
  async function printRound() {
    if (!data) return;
    setPreparing(true);
    setPrintError('');
    try {
      const all: HemPage['rows'] = [];
      const query = new URLSearchParams(filters);
      query.set('pageSize', '50');
      const controller = new AbortController();
      for (let next = 1; ; next++) {
        query.set('page', String(next));
        const result = await readDesk<HemPage>(
          hemApi + '/round?' + query,
          at,
          'Could not prepare the round for printing.',
          controller.signal,
        );
        all.push(...result.rows);
        if (next * result.pageSize >= result.total) break;
      }
      setPrintRows(all);
    } catch {
      setPrintError('The full round could not be loaded. Try printing again.');
    } finally {
      setPreparing(false);
    }
  }
  const sortedBy = sort === 'open' ? 'promisedDate' : sort;
  const nextSort = (key: string) =>
    update({
      sort: key,
      dir: sortedBy === key && params.get('dir') !== 'desc' ? 'desc' : null,
      page: null,
    });
  const piece = (slug: string) =>
    pieceName(slug, names) + (colours.get(slug) ? ' · ' + colours.get(slug) : '');
  return (
    <>
      <PageHead title={round ? 'Tailor’s round' : 'Hem tickets'}>
        <div className="hem-actions desk-no-print">
          <Link to={hemPath + '/intake'}>Take in a pair</Link>
          <Link to={round ? hemPath : hemPath + '/round'}>
            {round ? 'All tickets' : 'Tailor’s round'}
          </Link>
          {round && (
            <Button disabled={!data?.total || preparing} onClick={() => void printRound()}>
              Print this round
            </Button>
          )}
        </div>
      </PageHead>
      {printError && <p role="alert">{printError}</p>}
      {round && data && (
        <p className="desk-hint hem-round-date">
          Round on <DeskDate day={data.roundDate} />
        </p>
      )}
      {!round && (
        <nav aria-label="Ticket stages" className="desk-tabs">
          {['all', ...stages].map((key) => {
            const count =
              key === 'all'
                ? data?.stages && Object.values(data.stages).reduce((sum, value) => sum + value, 0)
                : data?.stages?.[key as keyof typeof stageLabels];
            return (
              <button
                type="button"
                key={key}
                aria-pressed={status === key}
                onClick={() => update({ status: key, page: null })}
              >
                {key === 'all' ? 'All stages' : stageLabels[key as keyof typeof stageLabels]}
                {count !== undefined && <span>{count}</span>}
              </button>
            );
          })}
        </nav>
      )}
      <div className="desk-list">
        <div className="desk-form-row desk-list-tools">
          <Input
            label="Search tickets"
            type="search"
            data-desk-search
            maxLength={160}
            value={params.get('q') ?? ''}
            onChange={(event) => update({ q: event.target.value, page: null }, true)}
          />
        </div>
        {list.isPending && <DeskSkeleton label="Loading hem tickets…" />}
        <RequestFeedback error={list.error} retry={list.refetch} label="Hem tickets" />
        {data &&
          (data.total ? (
            <>
              <div className="desk-table-scroll">
                <Table
                  caption={round ? 'Pairs on the round' : 'Hem tickets at the counter'}
                  density="compact"
                  className="desk-table"
                >
                  <thead>
                    <tr>
                      {columns.map(([key, title]) => (
                        <th
                          scope="col"
                          key={key}
                          aria-sort={
                            sortedBy === key
                              ? params.get('dir') === 'desc'
                                ? 'descending'
                                : 'ascending'
                              : undefined
                          }
                        >
                          <button type="button" className="desk-sort" onClick={() => nextSort(key)}>
                            {title}
                          </button>
                        </th>
                      ))}
                      {round && <th scope="col">Pin note</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {(printRows ?? data.rows).map((ticket) => (
                      <tr key={ticket.ref}>
                        <th scope="row" className="mono">
                          <Link
                            className="link-under"
                            data-desk-row
                            to={hemPath + '/' + ticket.ref}
                          >
                            {ticket.ref}
                          </Link>
                        </th>
                        <td>{ticket.customerName}</td>
                        <td>{piece(ticket.slug)}</td>
                        <td>{ticket.size}</td>
                        <td>
                          <DeskDate day={ticket.promisedDate} />
                        </td>
                        <td>
                          <HemStage status={ticket.status} />
                        </td>
                        {round && (
                          <td>
                            {ticket.inseam} {ticket.unit} · {ticket.pinnedNote}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
              <Pager
                total={data.total}
                page={data.page}
                limit={data.pageSize}
                update={update}
                label="Hem tickets"
              />
            </>
          ) : (
            <EmptyDesk
              action={
                data.unfiltered ? (
                  <Button
                    variant="outline"
                    onClick={() => update({ status: 'all', q: null, page: null })}
                  >
                    Clear filters
                  </Button>
                ) : (
                  <Link className="btn-outline" to={hemPath + '/intake'}>
                    Take in a pair
                  </Link>
                )
              }
            >
              {data.unfiltered
                ? 'No pairs match these filters.'
                : round
                  ? 'There are no pairs on this Wednesday’s list.'
                  : 'No pairs have come in yet.'}
            </EmptyDesk>
          ))}
      </div>
    </>
  );
}

export function HemsPage({ at }: { at: Date }) {
  const { pathname } = useLocation();
  const section = pathname.slice(hemPath.length).replace(/^\/|\/$/g, '');
  if (section === 'intake') return <HemIntake at={at} />;
  if (section === 'round' || !section)
    return <Queue key={section} at={at} round={section === 'round'} />;
  return <HemDetail key={section} at={at} reference={section} />;
}
