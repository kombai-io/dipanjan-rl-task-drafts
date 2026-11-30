import { useSearchParams } from 'react-router-dom';
import { readTableView, writeTableView, type TableView } from '@st/ui';

export function useWorkParams(prefix = 'table.') {
  const [params, setParams] = useSearchParams();
  const view = readTableView(params, prefix);
  function update(changes: Record<string, string>) {
    setParams((old) => {
      const next = new URLSearchParams(old);
      next.delete('page');
      next.delete(prefix + 'page');
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      return next;
    });
  }
  function onViewChange(next: TableView) {
    setParams((old) => writeTableView(old, prefix, next));
  }
  return { params, update, view, onViewChange };
}
