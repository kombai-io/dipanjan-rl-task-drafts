import { OfficeDate, officeDate } from '../reports/operations-ui.tsx';
import { LetterTable } from './LetterTable.tsx';
import { languageLabel, sentence } from '../../labels.ts';
import { useEffect, useRef, useState } from 'react';
import { Button, Select, Input, Textarea, DataTable } from '@st/ui';
import { shopTime } from '@st/shared/time';
import {
  campaignEdit,
  type Campaign,
  type Subscriber,
} from '@st/shared/contracts/office-newsletter';
import {
  officeRequest,
  WorkState,
  useWork,
  useWorkParams,
  useWorkForm,
  useWorkAction,
} from './OfficeWork.tsx';
import { PageHeader, Tabs } from '../catalog/records.tsx';
function Composer({ campaign, done }: { campaign?: Campaign; done: () => void }) {
  const action = useWorkAction(),
    [time, setTime] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  const form = useWorkForm(
    {
      id: campaign?.id,
      version: campaign?.version ?? 0,
      title: campaign?.title ?? '',
      segment: campaign?.segment ?? 'all',
      en: campaign?.en ?? { subject: '', body: '' },
      es: campaign?.es ?? { subject: '', body: '' },
      sendAt: campaign?.sendAt ?? null,
    },
    campaignEdit,
  );
  return (
    <form
      className="work-editor panel work-composer"
      noValidate
      onSubmit={(e) =>
        form.submit(
          e,
          (data) =>
            void action.submit(
              () => officeRequest('work/newsletter/campaigns', 'POST', data),
              data.sendAt ? 'Campaign scheduled.' : 'Draft saved.',
              done,
            ),
        )
      }
    >
      <h2 ref={heading} tabIndex={-1}>
        {campaign ? 'Edit campaign' : 'Compose a letter'}
      </h2>
      {form.summary}
      <Input
        label="Campaign name"
        value={form.draft.title}
        error={form.errors.title}
        onChange={(e) => form.change('title', e.target.value)}
        onBlur={() => form.blur('title')}
      />
      <Select
        label="Send to"
        value={form.draft.segment}
        onChange={(e) => form.change('segment', e.target.value as Campaign['segment'])}
      >
        <option value="all">Both languages</option>
        <option value="en">English subscribers</option>
        <option value="es">Spanish subscribers</option>
      </Select>
      <div className="work-editions">
        {(['en', 'es'] as const).map((lang) => (
          <fieldset key={lang}>
            <legend>{lang === 'es' ? 'Spanish' : 'English'} edition</legend>
            <Input
              label={languageLabel(lang) + ' subject'}
              value={form.draft[lang].subject}
              error={form.errors[lang + '.subject']}
              onChange={(e) => form.change(lang, { ...form.draft[lang], subject: e.target.value })}
              onBlur={() => form.blur(lang)}
            />
            <Textarea
              label={languageLabel(lang) + ' body'}
              rows={8}
              value={form.draft[lang].body}
              error={form.errors[lang + '.body']}
              onChange={(e) => form.change(lang, { ...form.draft[lang], body: e.target.value })}
              onBlur={() => form.blur(lang)}
            />
          </fieldset>
        ))}
      </div>
      <Input
        type="datetime-local"
        label="Send at (New York time)"
        value={time}
        error={action.fields.sendAt}
        onChange={(e) => {
          setTime(e.target.value);
          form.change('sendAt', shopTime(e.target.value)?.toISOString() ?? null);
        }}
      />
      {form.draft.sendAt && <p>Scheduled for {officeDate(form.draft.sendAt, true)}</p>}
      <div className="work-actions">
        <Button type="submit" disabled={action.pending}>
          {form.draft.sendAt ? 'Schedule letter' : 'Save draft'}
        </Button>
        <Button type="button" variant="outline" onClick={done}>
          Close composer
        </Button>
      </div>
      {action.feedback}
    </form>
  );
}
export function NewsletterPage() {
  const { params, update, view, onViewChange } = useWorkParams(''),
    tab = params.get('tab') ?? 'campaigns';
  const campaignTable = useWorkParams();
  const selected = params.get('edit');
  const campaigns = useWork<Campaign[]>('work/newsletter/campaigns', tab === 'campaigns');
  const readers = useWork<{
    rows: Subscriber[];
    total: number;
    all: number;
    page: number;
    pageSize: number;
  }>('work/newsletter/subscribers?' + params, tab === 'subscribers', 'work/newsletter/subscribers');
  return (
    <>
      <PageHeader
        title="Newsletter"
        actions={
          <Button onClick={() => update({ tab: 'campaigns', edit: 'new' })}>
            Compose a letter
          </Button>
        }
        tabs={
          <Tabs
            label="Newsletter"
            links={[
              { to: { search: '' }, label: 'Campaigns', current: tab !== 'subscribers' },
              {
                to: { search: '?tab=subscribers' },
                label: 'Subscribers',
                current: tab === 'subscribers',
              },
            ]}
          />
        }
      />
      {tab === 'subscribers' ? (
        <>
          <WorkState query={readers} label="subscribers">
            {(s) => (
              <>
                <DataTable
                  serverTotal={s.total}
                  view={{
                    ...view,
                    sort: view.sort || 'email',
                    desc: params.has('dir') ? view.desc : false,
                  }}
                  onViewChange={onViewChange}
                  searchLabel="Find subscriber"
                  label="Subscriber register"
                  hideLabel
                  filters={
                    <div className="kit-table-filters">
                      {(['locale', 'state'] as const).map((key) => (
                        <Select
                          key={key}
                          label={key === 'locale' ? 'Subscriber language' : 'Subscription state'}
                          value={params.get(key) ?? ''}
                          onChange={(e) => update({ [key]: e.target.value })}
                        >
                          <option value="">All</option>
                          {(key === 'locale'
                            ? ['en', 'es']
                            : ['confirmed', 'pending', 'unsubscribed']
                          ).map((v) => (
                            <option key={v} value={v}>
                              {key === 'locale' ? languageLabel(v) : sentence(v)}
                            </option>
                          ))}
                        </Select>
                      ))}
                    </div>
                  }
                  rows={s.rows}
                  getKey={(r) => r.email}
                  empty={
                    s.all ? 'No subscribers match these filters.' : 'There are no subscribers yet.'
                  }
                  columns={[
                    { key: 'email', label: 'Email', value: (r) => r.email },
                    { key: 'locale', label: 'Language', value: (r) => languageLabel(r.locale) },
                    {
                      key: 'topics',
                      label: 'Topics',
                      value: (r) => r.topics.map(sentence).join(', '),
                    },
                    { key: 'state', label: 'Subscription', value: (r) => sentence(r.state) },
                    {
                      key: 'subscribedAt',
                      label: 'Joined',
                      value: (r) => r.subscribedAt,
                      render: (r) => <OfficeDate at={r.subscribedAt} />,
                    },
                  ]}
                />
              </>
            )}
          </WorkState>
        </>
      ) : (
        <WorkState query={campaigns} label="campaigns">
          {(rows) => (
            <>
              {selected &&
                (selected === 'new' ||
                  rows.some((r) => r.id === selected && r.state !== 'sent')) && (
                  <Composer
                    key={selected}
                    campaign={rows.find((r) => r.id === selected)}
                    done={() => update({ edit: '' })}
                  />
                )}
              <LetterTable
                rows={rows}
                view={campaignTable.view}
                onViewChange={campaignTable.onViewChange}
                onEdit={(id) => update({ edit: id })}
              />
            </>
          )}
        </WorkState>
      )}
    </>
  );
}
