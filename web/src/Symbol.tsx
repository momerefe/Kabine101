// Decorative UI symbols use paths, never a device's emoji or symbol font.
export function Symbol({
  name,
}: {
  name:
    | 'star'
    | 'heart'
    | 'external'
    | 'right'
    | 'left'
    | 'down'
    | 'check'
    | 'grid'
    | 'document'
    | 'user'
    | 'tag'
    | 'clock'
    | 'coffee'
    | 'ticket'
    | 'bag'
    | 'sun'
    | 'moon'
    | 'menu'
    | 'pin'
    | 'refresh';
}) {
  const paths = {
    star: 'M12 1C10 8 8 10 1 12c7 2 9 4 11 11 2-7 4-9 11-11C16 10 14 8 12 1Z',
    heart: 'M12 21 3 12a5.5 5.5 0 0 1 9-7 5.5 5.5 0 0 1 9 7Z',
    external: 'M5 19 19 5M5 5h14v14',
    right: 'M4 12h16m-6-6 6 6-6 6',
    left: 'M20 12H4m6-6-6 6 6 6',
    down: 'M12 4v16m-6-6 6 6 6-6',
    check: 'm4 12 5 5L20 6',
    grid: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
    document: 'M5 3h14v18H5ZM8 7h8M8 12h8M8 17h5',
    user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 8 0 0 1 16 0v2',
    tag: 'm12 3 9 9-9 9-9-9Z',
    clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 3',
    coffee:
      'M4 8h12v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5ZM16 9h2a3 3 0 0 1 0 6h-2M3 23h15M7 2v3M12 2v3',
    ticket: 'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4ZM15 5v3m0 3v2m0 3v3',
    bag: 'M4 7h16l1 14H3ZM8 9V6a4 4 0 0 1 8 0v3',
    sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
    moon: 'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z',
    menu: 'M4 6h16M4 12h16M4 18h16',
    pin: 'M12 2v20M2 12h20M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z',
    refresh: 'M20 5v6h-6M20 11a8 8 0 1 0-2 7',
  };
  return (
    <svg
      className="ui-symbol"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill={name === 'star' ? 'currentColor' : 'none'}
      stroke={name === 'star' ? 'none' : 'currentColor'}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
