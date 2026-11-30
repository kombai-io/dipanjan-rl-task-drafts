import { useId, useRef, useState, type DragEvent } from 'react';
import { Button } from './controls.tsx';
export interface CsvPreview {
  headers: string[];
  rows: string[][];
  errors: { row: number; message: string }[];
}
export function parseCsv(text: string, expected: readonly string[]): CsvPreview {
  const records: string[][] = [];
  const errors: CsvPreview['errors'] = [];
  let record: string[] = [],
    field = '',
    quoted = false,
    closed = false,
    index = 0;
  const input = text.replace(/^\uFEFF/, '');
  function finish() {
    record.push(field);
    records.push(record);
    record = [];
    field = '';
    closed = false;
  }
  while (index < input.length) {
    const c = input[index++];
    if (quoted) {
      if (c === '"') {
        if (input[index] === '"') {
          field += '"';
          index++;
        } else {
          quoted = false;
          closed = true;
        }
      } else field += c;
      continue;
    }
    if (c === ',') {
      record.push(field);
      field = '';
      closed = false;
      continue;
    }
    if (c === '\n' || c === '\r') {
      if (c === '\r' && input[index] === '\n') index++;
      finish();
      continue;
    }
    if (c === '"' && !field && !closed) {
      quoted = true;
      continue;
    }
    if (c === '"' || closed) {
      errors.push({
        row: records.length + 1,
        message: 'Check the quotation marks in column ' + (record.length + 1) + '.',
      });
      closed = false;
    }
    field += c;
  }
  if (quoted)
    errors.push({
      row: records.length + 1,
      message: 'A quoted field is missing its closing quotation mark.',
    });
  if (field.length || record.length || closed) finish();
  const headers = records.shift() ?? [];
  const normalized = headers.map((cell) => cell.trim());
  if (normalized.length !== expected.length || expected.some((name, i) => normalized[i] !== name))
    errors.push({ row: 1, message: 'Expected columns in order: ' + expected.join(', ') + '.' });
  records.forEach((row, i) => {
    if (row.length !== expected.length)
      errors.push({
        row: i + 2,
        message: 'Expected ' + expected.length + ' fields and found ' + row.length + '.',
      });
  });
  if (!records.length) errors.push({ row: 2, message: 'Add at least one data row.' });
  return { headers: normalized, rows: records, errors };
}
export { encodeCsv } from '@st/shared/csv';
export function FileDrop({
  label,
  headers,
  onImport,
  validate,
  limitBytes = 2000000,
}: {
  label: string;
  headers: string[];
  onImport: (rows: string[][]) => Promise<void>;
  validate?: (row: string[], number: number) => string | undefined;
  limitBytes?: number;
}) {
  const id = useId(),
    input = useRef<HTMLInputElement>(null),
    revision = useRef(0);
  const [preview, setPreview] = useState<CsvPreview>(),
    [filename, setFilename] = useState(''),
    [pending, setPending] = useState(false),
    [error, setError] = useState(''),
    [notice, setNotice] = useState(''),
    [drag, setDrag] = useState(false);
  async function read(file?: File) {
    if (!file || pending) return;
    const selected = ++revision.current;
    setPreview(undefined);
    setError('');
    setNotice('');
    setFilename(file.name);
    if (file.size > limitBytes) {
      setError('This file exceeds ' + limitBytes.toLocaleString() + ' bytes.');
      return;
    }
    try {
      const contents = await file.text();
      if (revision.current !== selected) return;
      const data = parseCsv(contents, headers);
      if (validate)
        for (const [index, row] of data.rows.entries()) {
          const msg = validate(row, index + 2);
          if (msg) data.errors.push({ row: index + 2, message: msg });
        }
      setPreview(data);
    } catch {
      if (revision.current === selected) setError('This file could not be read. Choose it again.');
    }
  }
  function drop(e: DragEvent) {
    e.preventDefault();
    setDrag(false);
    void read(e.dataTransfer.files[0]);
  }
  async function accept() {
    if (!preview || preview.errors.length || pending) return;
    setPending(true);
    setError('');
    try {
      await onImport(preview.rows);
      setNotice(preview.rows.length + ' rows imported.');
      setPreview(undefined);
      setFilename('');
      if (input.current) input.current.value = '';
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'The file could not be imported. Review and retry.',
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <section className="kit-file" aria-labelledby={id}>
      <h3 id={id}>{label}</h3>
      <label
        data-dragging={drag}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={drop}
      >
        <input
          type="file"
          className="sr-only"
          ref={input}
          accept=".csv,text/csv"
          disabled={pending}
          aria-label="Choose a CSV file or drop it here"
          onChange={(e) => {
            void read(e.target.files?.[0]);
          }}
        />
        <span className="btn-outline" aria-hidden="true">
          Choose CSV
        </span>
        <span aria-hidden="true">{filename || 'or drop a file here'}</span>
      </label>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {preview && (
        <>
          <p role="status">
            {filename} · {preview.rows.length} data rows
          </p>
          {preview.errors.length > 0 && (
            <ul aria-label="Import errors">
              {preview.errors.slice(0, 50).map((issue, i) => (
                <li key={i}>
                  Row {issue.row}: {issue.message}
                </li>
              ))}
              {preview.errors.length > 50 && <li>{preview.errors.length - 50} more errors</li>}
            </ul>
          )}
          <div className="kit-scroll">
            <table>
              <caption>First {Math.min(10, preview.rows.length)} data rows</caption>
              <thead>
                <tr>
                  {headers.map((v) => (
                    <th key={v}>{v}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.rows.slice(0, 10).map((r, i) => (
                  <tr key={i}>
                    {r.map((value, j) => (
                      <td key={j}>{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button
            disabled={pending || Boolean(preview.errors.length)}
            onClick={() => void accept()}
          >
            {pending ? 'Importing…' : 'Confirm import'}
          </Button>
        </>
      )}
    </section>
  );
}
