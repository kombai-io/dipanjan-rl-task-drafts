import { useId, useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Button, Textarea } from '@st/ui';
import { now } from '@st/shared/browser-clock';
import { deskNoteBody } from '@st/shared/contracts/desk';
import { DeskRequestError, writeDesk, type Staff } from './api.ts';
import { DeskTime } from './DeskParts.tsx';
import { EmptyDesk, Pager, pageOf, pageSettings, useDeskParams } from './DeskLists.tsx';
import type { DeskNote } from './desk-data.ts';

export function DeskNotes({
  path,
  notes,
  user,
  onChange,
  at,
}: {
  path: string;
  notes: DeskNote[];
  user: Staff;
  onChange: (notes: DeskNote[]) => void;
  at: string;
}) {
  const heading = useId();
  const [value, setValue] = useState('');
  const [editing, setEditing] = useState<DeskNote>();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const { params, update } = useDeskParams();
  const { page, limit } = pageSettings(params, 'notes');
  const shown = pageOf(notes, page, limit);
  const mutation = useMutation({
    mutationFn: ({ body, id, version }: { body: string; id?: DeskNote['id']; version?: number }) =>
      writeDesk<DeskNote>(
        id === undefined ? path : path + '/' + id,
        now(),
        'Could not save the note. Try again.',
        id === undefined ? { body } : { body, version },
        id === undefined ? 'POST' : 'PATCH',
      ),
    onMutate: ({ body, id }) => {
      const before = notes;
      onChange(
        id === undefined
          ? [
              ...notes,
              {
                id: 'pending',
                version: 1,
                body,
                author: user.name,
                authorEmail: user.email,
                editedAt: null,
                createdAt: at,
              },
            ]
          : notes.map((note) => (note.id === id ? { ...note, body, editedAt: at } : note)),
      );
      setNotice('');
      return { before };
    },
    onError: (problem, _variables, state) => {
      if (state) onChange(state.before);
      setError(problem instanceof DeskRequestError ? (problem.fields?.body ?? '') : '');
    },
    onSuccess: (saved, { id }, state) => {
      if (!state) return;
      onChange(
        id === undefined
          ? [...state.before, saved]
          : state.before.map((note) => (note.id === id ? saved : note)),
      );
      setNotice(id === undefined ? 'Note saved.' : 'Note updated.');
      setValue('');
      setEditing(undefined);
      setError('');
      if (id === undefined && state.before.length >= limit)
        update({ notespage: Math.ceil((state.before.length + 1) / limit) });
    },
  });

  function validate() {
    const parsed = deskNoteBody.safeParse({ body: value });
    setError(
      parsed.success ? '' : !value.trim() ? 'Enter a note.' : 'Keep the note to 1,000 characters.',
    );
    return parsed;
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = validate();
    if (parsed.success)
      mutation.mutate({ body: parsed.data.body, id: editing?.id, version: editing?.version });
  }

  const focusField = () => document.getElementById(heading + '-field')?.focus();

  return (
    <section className="desk-section" aria-labelledby={heading}>
      <h2 id={heading} className="h-section">
        Notes
      </h2>
      {notes.length ? (
        <ol className="desk-notes" start={(shown.current - 1) * limit + 1}>
          {shown.rows.map((entry) => (
            <li key={entry.id}>
              <p className="desk-note-body">{entry.body}</p>
              <p className="desk-meta">
                {entry.author} · <DeskTime at={entry.createdAt} />
                {entry.editedAt && (
                  <>
                    {' '}
                    · Edited <DeskTime at={entry.editedAt} />
                  </>
                )}
                {entry.id !== 'pending' && entry.authorEmail === user.email && (
                  <button
                    type="button"
                    className="desk-inline-action"
                    disabled={mutation.isPending}
                    aria-label="Edit note"
                    onClick={() => {
                      mutation.reset();
                      setValue(entry.body);
                      setEditing(entry);
                      setError('');
                      focusField();
                    }}
                  >
                    Edit
                  </button>
                )}
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyDesk>No notes yet.</EmptyDesk>
      )}
      {notes.length > limit && (
        <Pager
          total={notes.length}
          page={shown.current}
          limit={limit}
          update={update}
          prefix="notes"
          label="Notes"
        />
      )}
      <form className="desk-note-form" onSubmit={submit} noValidate>
        {(error || mutation.error) && (
          <p role="alert">{error ? 'Check the note below.' : mutation.error?.message}</p>
        )}
        <Textarea
          id={heading + '-field'}
          label={editing === undefined ? 'Add a note' : 'Edit your note'}
          value={value}
          rows={3}
          required
          maxLength={1000}
          disabled={mutation.isPending}
          error={error || undefined}
          onBlur={validate}
          onChange={(event) => {
            setValue(event.target.value);
            setError('');
          }}
        />
        <div className="desk-form-row">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? 'Saving…' : 'Save note'}
          </Button>
          {editing !== undefined && (
            <Button
              variant="outline"
              disabled={mutation.isPending}
              onClick={() => {
                mutation.reset();
                setValue('');
                setEditing(undefined);
                setError('');
              }}
            >
              Cancel edit
            </Button>
          )}
        </div>
        <p role="status" className={notice ? 'desk-toast' : undefined}>
          {notice}
        </p>
      </form>
    </section>
  );
}
