export const officeShops = [
  ['red-hook', 'Red Hook'],
  ['fort-greene', 'Fort Greene'],
  ['greenpoint', 'Greenpoint'],
] as const;

export function shopLabel(id: string) {
  return officeShops.find(([shop]) => shop === id)?.[1] ?? id;
}

export function languageLabel(locale: string) {
  return locale === 'es' ? 'Spanish' : locale === 'en' ? 'English' : locale;
}

const words: Record<string, string> = {
  journal: 'Journal post',
  'new-arrivals': 'New arrivals',
  checkedIn: 'Checked in',
};

/** A stored value such as `taken-in` or `waitlisted`, shown as `Taken in` or `Waitlisted`. */
export function sentence(value: string) {
  if (words[value]) return words[value];
  const text = value.replace(/[-_]+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function plural(count: number, one: string, many = one + 's') {
  return count.toLocaleString('en-US') + ' ' + (count === 1 ? one : many);
}
