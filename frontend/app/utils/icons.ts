/**
 * The shop's own icons, drawn on a 24-unit grid with straight edges and cut corners, like rock and gear.
 * Each has one painted part, the way a trail is marked by a dab of paint on a stone.
 *
 * body: closed outlines, line: strokes outside them, cut: strokes inside them, mark: the painted part.
 */
export interface Drawing { body?: string, line?: string, cut?: string, mark?: string }

/** How every icon of the site is drawn. `blaze`: outline and painted mark, `line`: outline only, `solid`: filled. */
export type IconStyle = 'blaze' | 'line' | 'solid'
export const ICON_STYLE: IconStyle = 'blaze'

const LENS = 'M7.500 3h6L17 6.500v6L13.500 16h-6L4 12.500v-6z'
const HANDLE = 'M17.500 18.300l1.900-1.900 3 3-1.900 1.900z'

export const ICONS = {
  // shop
  search: { body: LENS, line: 'M15.300 14.300l3.200 3.200', mark: HANDLE },
  cart: { body: 'M3.500 9h17L19 20.500H5z', line: 'M7.500 9l3-6M16.500 9l-3-6', cut: 'M9 14.500v3M12 14.500v3M15 14.500v3', mark: 'M3.500 9h17l-.4 3H3.900z' },
  user: { body: 'M9 3h6l2 3v3.500L15 12.500H9L7 9.500V6zM3.500 21v-3l4-2.500h9l4 2.500v3z', mark: 'M9 3h6l2 3v1.500H7V6z' },
  menu: { line: 'M3 5.500h18M3 18.500h18', mark: 'M21 10H9.500l-3 2 3 2H21z' },
  heart: { body: 'M12 20.500 3 11.500V7l3.500-3.500H9l3 3 3-3h2.500L21 7v4.500z', mark: 'M14.500 8.500l2-2 2 2v3h-4z' },
  compare: { body: 'M3 9h7.500v11.500H3zM13.500 3.500H21v17h-7.500z', cut: 'M3 13h7.500M13.500 8H21', mark: 'M13.500 13H21v7.500h-7.500z' },
  star: { body: 'M12 2.500l3 6.500 7 .8-5.200 4.700 1.400 7L12 18l-6.200 3.500 1.400-7L2 9.800 9 9z', mark: 'M12 2.500l3 6.500-3 5-3-5z' },
  turn: { body: 'M12 2.500l8.500 4.700v9.600L12 21.500l-8.500-4.700V7.200z', cut: 'M3.500 7.200 12 12l8.500-4.800M12 12v9.500', mark: 'M12 2.500l8.500 4.700L12 12 3.500 7.200z' },
  sale: { body: 'M3 3h9l9.500 9.500-9 9L3 12z', mark: 'M6 6h3.500v3.500H6z' },
  filter: { line: 'M3 7h18M3 17h18', mark: 'M13.500 4H18v6h-4.500zM6 14h4.500v6H6z' },
  zoomIn: { body: LENS, line: 'M15.300 14.300l3.200 3.200', cut: 'M10.500 6.500v6M7.500 9.500h6', mark: HANDLE },
  zoomOut: { body: LENS, line: 'M15.300 14.300l3.200 3.200', cut: 'M7.500 9.500h6', mark: HANDLE },

  // signs
  plus: { line: 'M12 4v16M4 12h16' },
  minus: { line: 'M4 12h16' },
  close: { line: 'M5 5l14 14M19 5 5 19' },
  check: { line: 'M4 12.500 9.500 18 20 6.500' },
  down: { line: 'M5 9l7 7 7-7' },
  back: { line: 'M9 5l7 7-7 7' },
  next: { line: 'M15 5l-7 7 7 7' },
  play: { body: 'M7 3.500 19.500 12 7 20.500z' },
  pause: { body: 'M6 4h4.500v16H6zM13.500 4H18v16h-4.500z' },
  undo: { line: 'M9 10h8.500l3 3v6.500', mark: 'M9 4.500v11L3 10z' },
  upload: { line: 'M4 15v5.500h16V15M12 16.500V9', mark: 'M12 2.500l5.500 7h-11z' },
  trash: { body: 'M5.500 8h13l-1 13h-11z', line: 'M3 8h18', cut: 'M10 12v5M14 12v5', mark: 'M9 3.500h6V8H9z' },
  copy: { body: 'M8 8h12.500v13H8z', line: 'M5.500 16H3.500V3H16v2.500', mark: 'M11 12h6.500v2.500H11z' },
  printer: { body: 'M3 9h18v8.500H3z', line: 'M7 9V3h10v6', mark: 'M7 13.500h10V21H7z' },
  pencil: { body: 'M3.500 20.500l1.200-5.700L16 3.500 20.500 8 9.200 19.300z', mark: 'M3.500 20.500l1.200-5.700 4.500 4.500z' },
  hidden: { body: 'M2 12l5-5.500h10l5 5.500-5 5.500H7z', line: 'M4 3l16 18', mark: 'M10 9.800h4v4.400h-4z' },
  exit: { body: 'M3.500 3h10v18h-10z', line: 'M9 12h8.500', mark: 'M17 7.500l5 4.500-5 4.500z' },
  phone: { body: 'M7 8h10v13.500H7z', line: 'M9.500 8V2.500', cut: 'M10 15.500h4M10 18.500h4', mark: 'M9.300 10.300h5.400v2.900H9.300z' },

  // an order's way
  truck: { body: 'M2 5.500h12V17H2zM14 9.500h4.500L22 13v4h-8z', mark: 'M5 14.500h4v5H5zM15.500 14.500h4v5h-4z' },
  orders: { body: 'M3 8.500h18V21H3z', line: 'M3 8.500 6 3h12l3 5.500', mark: 'M10 3h4v9.500h-4z' },
  card: { body: 'M2.500 5h19v14h-19z', cut: 'M6 15.500h4', mark: 'M2.500 8h19v3.500h-19z' },
  summit: { body: 'M2 20.500 9 9l3.500 5L15 11l7 9.500z', line: 'M9 9V2.500', mark: 'M9 2.500h7L14 5l2 2.500H9z' },
  clock: { body: 'M8 3h8l5 5v8l-5 5H8l-5-5V8z', cut: 'M12 6.500V12l4 2.500', mark: 'M12 6.500 16.500 9v3H12z' },
  pin: { body: 'M12 22 5 12.500V7l3-4h8l3 4v5.500z', mark: 'M9.500 6.500h5v5h-5z' },

  // the panel's sections
  shop: { body: 'M4 10h16v11H4z', cut: 'M10 21v-6h4v6', mark: 'M4 3.500h16L22 10H2z' },
  grid: { body: 'M3 3h7.500v7.500H3zM3 13.500h7.500V21H3zM13.500 13.500H21V21h-7.500z', mark: 'M13.500 3H21v7.500h-7.500z' },
  people: { body: 'M6 4h5l1.500 2.500v3L11 12H6L4.500 9.500v-3zM2 21v-3.500L5 15h7l3 2.500V21z', line: 'M15 4h3l1.500 2.500v3L18 12h-3M17.500 15l4.500 2.500V21h-4', mark: 'M6 4h5l1.500 2.500v1h-8v-1z' },
  message: { body: 'M3 4h18v13H11.500l-5 4.500V17H3z', cut: 'M7 8.500h10', mark: 'M7 11h6.500v2.500H7z' },
  book: { body: 'M12 6 9 4H3v15h6l3 2 3-2h6V4h-6z', cut: 'M12 6v15', mark: 'M15.500 4h3.500v8l-1.750-1.700L15.500 12z' },

  // categories, by the slug they have in the shop
  packs: { body: 'M6 8l2-4h8l2 4v13H6z', line: 'M10 4V2h4v2M6 12H3.500v6H6M18 12h2.500v6H18', cut: 'M6 10.500h12', mark: 'M8.700 13.500h6.600v5H8.700z' },
  tents: { body: 'M12 4.500 22 20.500H2z', line: 'M12 4.500l-1.700-2.700M12 4.500l1.700-2.700', mark: 'M12 11.500l4.500 9h-9z' },
  footwear: { body: 'M5 3h8v7l7.500 3.500V18H5z', line: 'M4 21h17.500', cut: 'M9.500 9.500H13M10.500 12.500l4-1.500', mark: 'M5 3h8v3.500H5z' },
  clothing: { body: 'M8 3h8l5.500 4.500L20 13l-3-1.200V21H7v-9.200L4 13 2.500 7.500z', cut: 'M12 8v13', mark: 'M8 3h8l-4 5.500z' },
  climbing: { body: 'M9 2.500h6l3.500 4V17L15 21.500H9L5.500 17V6.500z', cut: 'M10 6h4l1.200 1.700v8.600L14 18h-4l-1.200-1.700V7.700z', mark: 'M15.200 8.500h3.300v6h-3.300z' },
  sleep: { body: 'M7.500 3h9L19 6v15H5V6z', cut: 'M12 11v10', mark: 'M8.700 5.500h6.600V10H8.700z' },
  light: { body: 'M7 9h10v9H7z', line: 'M8.500 9V7h7v2M9.500 7l1-4h3l1 4M5.500 21h13M8.500 18v3M15.500 18v3', mark: 'M12 10.300l2.300 3.200-2.300 3.200-2.300-3.200z' },
  water: { body: 'M8 8.500 10 6h4l2 2.500v13H8z', cut: 'M8 12h8M8 17.500h8', mark: 'M9.500 2.300h5V6h-5z' },
  furniture: { body: 'M7.300 12h11.200v3H8.200z', line: 'M8.500 15 5 21.500M16 15l3.500 6.500', mark: 'M4 2.500h4.500L11 12H7.300z' },
  transport: { body: 'M5 8.500h16.500V16H5z', line: 'M5 8.500 2 2.500', cut: 'M10.500 8.500V16M16 8.500V16', mark: 'M6.500 16h4.500v4.500H6.500zM15.500 16H20v4.500h-4.500z' },
} satisfies Record<string, Drawing>

export type IconName = keyof typeof ICONS

/** The icon of a category. One the shop added later gets the general sign. */
export const categoryIcon = (slug: string): IconName => (slug in ICONS ? slug as IconName : 'grid')
