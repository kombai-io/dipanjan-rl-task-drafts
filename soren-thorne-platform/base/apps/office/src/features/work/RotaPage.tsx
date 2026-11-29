import { useEffect, useId, useRef, useState } from 'react';
import { Button, Input, Select, Textarea, weekDays } from '@st/ui';
import {
  shiftEdit,
  templates,
  coverEdit,
  monday,
  type RotaSheet,
} from '@st/shared/contracts/office-rota';
import {
  officeRequest,
  useWork,
  useWorkParams,
  WorkState,
  useWorkForm,
  useWorkAction,
} from './OfficeWork.tsx';
import { PageHeader } from '../catalog/records.tsx';
import { officeShops, shopLabel } from '../../labels.ts';
import { officeDate, officeToday } from '../reports/operations-ui.tsx';

type Slot = RotaSheet['shifts'][number];
type Cover = NonNullable<Slot['cover']>;

/** "09:30" as "9:30am", "19:00" as "7pm". */
export function clockLabel(time: string) {
  const [h, m] = time.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return time;
  const hour = h % 12 || 12;
  return hour + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? 'am' : 'pm');
}
const hours = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });
const coverLabel: Record<Cover['state'], string> = {
  requested: 'Cover requested',
  approved: 'Cover approved',
  declined: 'Cover declined',
};
function CoverPill({ cover }: { cover: Cover }) {
  return (
    <span
      className="status-pill"
      data-tone={
        cover.state === 'requested' ? 'warn' : cover.state === 'approved' ? 'note' : undefined
      }
    >
      {coverLabel[cover.state]}
    </span>
  );
}
function ShiftEditor({
  slot,
  sheet,
  path,
  done,
}: {
  slot?: Slot;
  sheet: RotaSheet;
  path: string;
  done: () => void;
}) {
  const action = useWorkAction();
  const headingId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  const name = (email: string) => sheet.staff.find((r) => r.email === email)?.name ?? email;
  const form = useWorkForm(
    {
      id: slot?.id,
      version: slot?.version ?? 0,
      date: slot?.date ?? sheet.week,
      email: slot?.email ?? sheet.staff[0]?.email ?? '',
      start: slot?.start ?? '11:00',
      end: slot?.end ?? '19:00',
      role: slot?.role ?? 'Shop floor',
    },
    shiftEdit,
  );
  const cover = useWorkForm(
    { id: slot?.id ?? '', version: slot?.version ?? 0, substitute: '', note: '' },
    coverEdit,
  );
  function save(op: string, data: unknown, message: string) {
    void action.submit(
      () => officeRequest(path.replace('rota?', 'rota/' + op + '?'), 'POST', data),
      message,
      done,
    );
  }
  return (
    <section className="panel work-shift-editor work-no-print" aria-labelledby={headingId}>
      <header className="work-panel-head">
        <h2 id={headingId} ref={heading} tabIndex={-1}>
          {slot ? 'Edit shift' : 'Add shift'}
        </h2>
        {slot && (
          <p>
            {name(slot.email)} · {officeDate(slot.date)}
          </p>
        )}
        <Button variant="outline" onClick={done}>
          Close shift editor
        </Button>
      </header>
      <form
        className="work-editor"
        noValidate
        onSubmit={(e) => form.submit(e, (data) => save('shift', data, 'Shift saved.'))}
      >
        {form.summary}
        <div className="work-fields">
          <Select
            label="Shift template"
            defaultValue=""
            onChange={(e) => {
              const item = templates[e.target.value as keyof typeof templates];
              if (item)
                form.setDraft((v) => ({
                  ...v,
                  start: item.start,
                  end: item.end,
                  role: item.label,
                }));
            }}
          >
            <option value="">Choose a template</option>
            {Object.entries(templates).map(([key, t]) => (
              <option key={key} value={key}>
                {t.label} · {clockLabel(t.start)}–{clockLabel(t.end)}
              </option>
            ))}
          </Select>
          <Select
            label="Staff member"
            error={form.errors.email || action.fields.email}
            value={form.draft.email}
            onChange={(e) => form.change('email', e.target.value)}
          >
            {sheet.staff.map((r) => (
              <option key={r.email} value={r.email}>
                {r.name}
              </option>
            ))}
          </Select>
          {(['date', 'start', 'end', 'role'] as const).map((key, i) => (
            <Input
              key={key}
              label={['Shift date', 'Start time', 'End time', 'Duty'][i]}
              type={['date', 'time', 'time', 'text'][i]}
              error={form.errors[key] || action.fields[key]}
              value={form.draft[key]}
              onBlur={() => form.blur(key)}
              onChange={(e) => form.change(key, e.target.value)}
            />
          ))}
        </div>
        <div className="work-actions">
          <Button disabled={action.pending} type="submit">
            Save shift
          </Button>
        </div>
      </form>
      {slot && (
        <section className="work-cover">
          <h3>Shift cover</h3>
          {slot.cover && (
            <div className="work-cover-state">
              <p>
                <CoverPill cover={slot.cover} /> {name(slot.cover.substitute)} to cover · requested
                by {name(slot.cover.requestedBy)}
              </p>
              <blockquote>{slot.cover.note}</blockquote>
            </div>
          )}
          {slot.cover?.state === 'requested' ? (
            <div className="work-actions">
              {(['approve', 'decline'] as const).map((decision) => (
                <Button
                  key={decision}
                  variant={decision === 'approve' ? 'solid' : 'outline'}
                  disabled={action.pending}
                  onClick={() =>
                    save(
                      'decision',
                      { id: slot.id, version: slot.version, decision },
                      'Cover decision saved.',
                    )
                  }
                >
                  {decision === 'approve' ? 'Approve cover' : 'Decline cover'}
                </Button>
              ))}
            </div>
          ) : (
            <form
              className="work-editor"
              noValidate
              onSubmit={(e) => cover.submit(e, (data) => save('cover', data, 'Cover requested.'))}
            >
              {cover.summary}
              <div className="work-fields">
                <Select
                  label="Covering staff member"
                  value={cover.draft.substitute}
                  error={cover.errors.substitute || action.fields.substitute}
                  onBlur={() => cover.blur('substitute')}
                  onChange={(e) => cover.change('substitute', e.target.value)}
                >
                  <option value="">Choose cover</option>
                  {sheet.staff
                    .filter((r) => r.email !== slot.email)
                    .map((r) => (
                      <option value={r.email} key={r.email}>
                        {r.name}
                      </option>
                    ))}
                </Select>
                <Textarea
                  label="Reason for cover"
                  value={cover.draft.note}
                  error={cover.errors.note || action.fields.note}
                  onBlur={() => cover.blur('note')}
                  onChange={(e) => cover.change('note', e.target.value)}
                />
              </div>
              <div className="work-actions">
                <Button disabled={action.pending} type="submit">
                  Request cover
                </Button>
              </div>
            </form>
          )}
        </section>
      )}
      {action.feedback}
    </section>
  );
}
function Week({
  sheet,
  today,
  selected,
  onShift,
}: {
  sheet: RotaSheet;
  today: string;
  selected: string | null;
  onShift: (id: string) => void;
}) {
  const headingId = useId();
  const name = (email: string) => sheet.staff.find((r) => r.email === email)?.name ?? email;
  return (
    <section className="panel work-week" aria-labelledby={headingId}>
      <h2 id={headingId}>{'Week of ' + officeDate(sheet.week) + ' · ' + shopLabel(sheet.shop)}</h2>
      <div className="work-week-grid">
        {weekDays(sheet.week).map((date) => {
          const list = sheet.shifts.filter((s) => s.date === date);
          return (
            <section
              key={date}
              aria-label={officeDate(date)}
              aria-current={date === today ? 'date' : undefined}
            >
              <h3>
                <time dateTime={date}>{officeDate(date)}</time>
              </h3>
              {list.length ? (
                <ul>
                  {list.map((s) => (
                    <li
                      key={s.id}
                      className="work-shift"
                      data-selected={s.id === selected || undefined}
                    >
                      <button
                        type="button"
                        className="work-link-button"
                        onClick={() => onShift(s.id)}
                      >
                        {name(s.email)}
                      </button>
                      <span className="work-shift-time">
                        {clockLabel(s.start)}–{clockLabel(s.end)}
                      </span>
                      <span className="work-shift-duty">{s.role}</span>
                      {s.cover && <CoverPill cover={s.cover} />}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="work-week-empty">No shifts</p>
              )}
            </section>
          );
        })}
      </div>
      {!sheet.shifts.length && (
        <p>No shifts scheduled for this week. Add a shift to start the rota.</p>
      )}
    </section>
  );
}
function Hours({ sheet }: { sheet: RotaSheet }) {
  return (
    <aside className="panel work-hours">
      <table>
        <caption>Hours for the week</caption>
        <thead>
          <tr>
            <th scope="col">Staff member</th>
            <th scope="col" className="num">
              Hours
            </th>
          </tr>
        </thead>
        <tbody>
          {sheet.hours.map((r) => (
            <tr key={r.email}>
              <th scope="row">{sheet.staff.find((s) => s.email === r.email)?.name ?? r.email}</th>
              <td className="num">{hours(r.hours)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total hours</th>
            <td className="num">{hours(sheet.totalHours)}</td>
          </tr>
        </tfoot>
      </table>
    </aside>
  );
}
export function RotaPage() {
  const { params, update } = useWorkParams();
  const [selected, select] = useState<string | null>(null);
  const today = officeToday();
  const shop = params.get('shop') || 'red-hook',
    week = params.get('week') || today;
  const path = 'work/rota?' + new URLSearchParams({ shop, week });
  const query = useWork<RotaSheet>(path);
  const start = monday(week);
  function goTo(date: string) {
    select(null);
    update({ week: date });
  }
  function move(n: number) {
    const first = weekDays(start)[0];
    if (first)
      goTo(
        new Date(Date.parse(first + 'T12:00:00Z') + n * 7 * 86400000).toISOString().slice(0, 10),
      );
  }
  return (
    <>
      <PageHeader
        title="Staff rota"
        actions={
          <>
            <Button className="work-no-print" onClick={() => select('new')}>
              Add shift
            </Button>
            <Button className="work-no-print" variant="outline" onClick={() => window.print()}>
              Print rota
            </Button>
          </>
        }
      />
      <div className="work-controls work-rota-tools">
        <Select
          label="Rota location"
          value={shop}
          onChange={(e) => {
            select(null);
            update({ shop: e.target.value });
          }}
        >
          {officeShops.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </Select>
        <div className="work-week-nav" role="group" aria-label="Rota week">
          <Button variant="outline" onClick={() => move(-1)}>
            Previous week
          </Button>
          <Input
            label="Week containing"
            type="date"
            value={start}
            onChange={(e) => {
              if (e.target.value) goTo(e.target.value);
            }}
          />
          <Button variant="outline" onClick={() => move(1)}>
            Next week
          </Button>
        </div>
      </div>
      <WorkState query={query} label="rota">
        {(sheet) => (
          <>
            <div className="work-rota">
              <Week sheet={sheet} today={today} selected={selected} onShift={select} />
              <Hours sheet={sheet} />
            </div>
            {selected && (
              <ShiftEditor
                key={selected + '/' + shop + '/' + week}
                slot={sheet.shifts.find((s) => s.id === selected)}
                sheet={sheet}
                path={path}
                done={() => select(null)}
              />
            )}
          </>
        )}
      </WorkState>
    </>
  );
}
