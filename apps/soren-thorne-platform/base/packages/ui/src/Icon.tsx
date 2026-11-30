import { shopIcons } from './icons/shop.tsx';

const shapes = {
  search: (
    <>
      <circle cx="9" cy="9" r="5.5" />
      <path d="m13 13 4 4" />
    </>
  ),
  pin: (
    <>
      <path d="M10 17.5s-5.5-5-5.5-9a5.5 5.5 0 0 1 11 0c0 4-5.5 9-5.5 9Z" />
      <circle cx="10" cy="8.5" r="1.8" />
    </>
  ),
  heart: (
    <>
      <path d="M10 16.5s-6.5-3.9-6.5-8.4A3.4 3.4 0 0 1 10 6.2a3.4 3.4 0 0 1 6.5 1.9c0 4.5-6.5 8.4-6.5 8.4Z" />
    </>
  ),
  bag: (
    <>
      <path d="M4 7h12l-.8 10H4.8L4 7Z" />
      <path d="M7 7V5.8a3 3 0 0 1 6 0V7" />
    </>
  ),
  plus: (
    <>
      <path d="M10 4v12M4 10h12" />
    </>
  ),
  minus: (
    <>
      <path d="M4 10h12" />
    </>
  ),
  arrowRight: (
    <>
      <path d="M3.5 10h12.5M11.5 5.5 16 10l-4.5 4.5" />
    </>
  ),
  arrowLeft: (
    <>
      <path d="M16.5 10H4M8.5 5.5 4 10l4.5 4.5" />
    </>
  ),
  chevronDown: (
    <>
      <path d="m5 8 5 5 5-5" />
    </>
  ),
  chevronRight: (
    <>
      <path d="m8 5 5 5-5 5" />
    </>
  ),
  close: (
    <>
      <path d="m5 5 10 10M15 5 5 15" />
    </>
  ),
  menu: (
    <>
      <path d="M3 6.5h14M3 13.5h14" />
    </>
  ),
  sort: (
    <>
      <path d="M3 6h14M3 10h14M3 14h14" />
    </>
  ),
  grid: (
    <>
      <rect x="3.5" y="3.5" width="5" height="5" />
      <rect x="11.5" y="3.5" width="5" height="5" />
      <rect x="3.5" y="11.5" width="5" height="5" />
      <rect x="11.5" y="11.5" width="5" height="5" />
    </>
  ),
  ruler: (
    <>
      <rect x="2.5" y="7" width="15" height="6" rx=".5" />
      <path d="M5.5 7v2.5M8.5 7v1.5M11.5 7v2.5M14.5 7v1.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="10" cy="10" r="7" />
      <path d="M10 6v4.2l2.8 1.8" />
    </>
  ),
  check: (
    <>
      <path d="m4.5 10.5 3.5 3.5 7.5-8" />
    </>
  ),
  store: (
    <>
      <path d="M3.5 8.5V17h13V8.5" />
      <path d="M2.5 4h15l-1 4.5h-13L2.5 4Z" />
      <path d="M8 17v-4.5h4V17" />
    </>
  ),
  ...shopIcons,
};

export type IconName = keyof typeof shapes;
export function Icon({
  name,
  size = 20,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="square"
      aria-hidden="true"
    >
      {shapes[name]}
    </svg>
  );
}
