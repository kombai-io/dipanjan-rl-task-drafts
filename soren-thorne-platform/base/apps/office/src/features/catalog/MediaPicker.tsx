import { useState } from 'react';
import { Button, Dialog, Input, Select } from '@st/ui';
import type { MediaRow, MediaSheet } from '@st/shared/contracts/media';
import { useWork, WorkState } from '../work/OfficeWork.tsx';
import { officeImage } from './ProductEditor.tsx';

type Folder = 'products' | 'editorial' | 'shops';

/** Opens the media library in a dialog and returns the chosen photograph's path. */
export function MediaPicker({
  label = 'Choose from library',
  context,
  folder: start = '',
  onChoose,
  disabled = false,
}: {
  label?: string;
  /** Read after the label by assistive technology, for pages with several pickers. */
  context?: string;
  folder?: Folder | '';
  onChoose(path: string, row: MediaRow): void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" disabled={disabled} onClick={() => setOpen(true)}>
        {label}
        {context && <span className="sr-only"> for {context}</span>}
      </Button>
      {open && (
        <Dialog
          open
          heading="Media library"
          closeLabel="Close the media library"
          onClose={() => setOpen(false)}
        >
          <Library
            start={start}
            onChoose={(row) => {
              setOpen(false);
              onChoose(row.path, row);
            }}
          />
        </Dialog>
      )}
    </>
  );
}

function Library({ start, onChoose }: { start: Folder | ''; onChoose(row: MediaRow): void }) {
  const [q, setQ] = useState(''),
    [folder, setFolder] = useState<Folder | ''>(start),
    [page, setPage] = useState(1);
  const params = new URLSearchParams({ page: String(page), pageSize: '50', q: q.trim() });
  if (folder) params.set('folder', folder);
  const query = useWork<MediaSheet>('work/media?' + params, true, 'work/media');
  const pages = Math.max(1, Math.ceil((query.data?.total ?? 0) / 50));
  return (
    <div className="office-media-picker">
      <div className="office-media-picker-tools">
        <Input
          type="search"
          label="Search photographs"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.preventDefault();
          }}
        />
        <Select
          label="Folder"
          value={folder}
          onChange={(e) => {
            setFolder(e.target.value as Folder | '');
            setPage(1);
          }}
        >
          <option value="">Every folder</option>
          <option value="products">Products</option>
          <option value="editorial">Editorial</option>
          <option value="shops">Shops</option>
        </Select>
      </div>
      <WorkState query={query} label="photographs">
        {(sheet) =>
          sheet.rows.length ? (
            <>
              <ul className="office-media-grid" aria-label="Photographs">
                {sheet.rows.map((row) => (
                  <li key={row.path}>
                    <button type="button" onClick={() => onChoose(row)}>
                      <img src={officeImage(row.path)} alt="" loading="lazy" />
                      <span>{row.path.split('/').pop()}</span>
                      <small>{row.en}</small>
                    </button>
                  </li>
                ))}
              </ul>
              {pages > 1 && (
                <nav className="office-media-picker-pages" aria-label="Photograph pages">
                  <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                    Previous
                  </Button>
                  <span>
                    Page {page} of {pages}
                  </span>
                  <Button
                    variant="outline"
                    disabled={page >= pages}
                    onClick={() => setPage(page + 1)}
                  >
                    Next
                  </Button>
                </nav>
              )}
            </>
          ) : (
            <p>No photographs match this search.</p>
          )
        }
      </WorkState>
    </div>
  );
}
