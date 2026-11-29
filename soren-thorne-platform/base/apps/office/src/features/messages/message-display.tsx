import { SHOP_ZONE } from '@st/shared/time';

const time = new Intl.DateTimeFormat('en-GB', {
  timeZone: SHOP_ZONE,
  dateStyle: 'medium',
  timeStyle: 'short',
  hour12: false,
});

export function MessageTime({ at }: { at: string }) {
  return <time dateTime={at}>{time.format(new Date(at))}</time>;
}

export async function officeRead<T>(path: string, signal: AbortSignal, error: string): Promise<T> {
  const response = await fetch(path, { signal });
  if (!response.ok) throw new Error(error);
  return response.json() as Promise<T>;
}

export { LoadingSkeleton as MessageSkeleton } from '@st/ui';
