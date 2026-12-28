import type { ReactElement } from 'react';
import type { CatPose } from '../../services/catBehaviour';

export type CatCoat = 'white' | 'ginger' | 'gray' | 'black';

export const CAT_COATS: readonly CatCoat[] = ['white', 'ginger', 'gray', 'black'];

interface CoatPalette {
  outline: string;
  body: string;
  stripe: string;
  belly: string;
  pad: string;
  earInner: string;
  eyeMain: string;
  eyeTop: string;
  nose: string;
  whisker: string;
}

const PALETTES: Record<CatCoat, CoatPalette> = {
  white: {
    outline: '#121016',
    body: '#ffffff',
    stripe: '#e5e7eb',
    belly: '#f8fafc',
    pad: '#f9a8d4',
    earInner: '#f9b3cf',
    eyeMain: '#09090b',
    eyeTop: '#38bdf8',
    nose: '#09090b',
    whisker: '#121016',
  },
  ginger: {
    outline: '#120b0e',
    body: '#d4743b',
    stripe: '#a3481e',
    belly: '#f6d4b5',
    pad: '#f6b8c6',
    earInner: '#f6ccb8',
    eyeMain: '#09090b',
    eyeTop: '#ffffff',
    nose: '#09090b',
    whisker: '#120b0e',
  },
  gray: {
    outline: '#120f16',
    body: '#959499',
    stripe: '#52525b',
    belly: '#f4a9aa',
    pad: '#f9a8d4',
    earInner: '#f4a9aa',
    eyeMain: '#09090b',
    eyeTop: '#ffffff',
    nose: '#09090b',
    whisker: '#120f16',
  },
  black: {
    outline: '#4f4859',
    body: '#221f26',
    stripe: '#141218',
    belly: '#2b2830',
    pad: '#f4a9aa',
    earInner: '#f4a9aa',
    eyeMain: '#141218',
    eyeTop: '#f59e0b',
    nose: '#09090b',
    whisker: '#a1a1aa',
  },
};

type Grid = readonly string[];

/* === SHARED MODULAR HEAD (Option A — exact zoomed white cat proportions) === */
const HEAD_UP: Grid = [
  '...OOO...OOO...',
  '..OEBOOOOBEO...',
  '..OEEBBBBEEO...',
  '..OBBBBBBBBO...',
  '..OBSBBBSBBO...',
  'WWOBBBBBBBBOWW.',
  '..OBBBBBBBBO...',
  'WWOBBBBBBBBOWW.',
  '..OOOBBBBBOO...',
];

const HEAD_ALERT: Grid = [
  '..OOO.....OOO..',
  '..OEBO...OBEO..',
  '..OEEBOOOBEEO..',
  '..OBBBBBBBBBO..',
  '..OBSBBBSBBO...',
  'WWOBBBBBBBBOWW.',
  '..OBBBBBBBBO...',
  'WWOBBBBBBBBOWW.',
  '..OOOBBBBBOO...',
];

const HEAD_FLAT: Grid = [
  '...............',
  '.OOO.......OOO.',
  'OEBOOOOOOOOBEO.',
  'OEEBBBBBBBBEEO.',
  '..OBSBBBSBBO...',
  'WWOBBBBBBBBOWW.',
  '..OBBBBBBBBO...',
  'WWOBBBBBBBBOWW.',
  '..OOOBBBBBOO...',
];

/* === CLEANLY SEPARATED BOLD POSE BODIES === */
const BODY_SIT: Grid = [
  '....OBBBBBO....',
  '....OBLLLBO....',
  '....OBLLLSBO...',
  '....OBLLLBBBO..',
  '....OBLLLBBBO..',
  '....OBBBBBBBO..',
  '....OBBOBOBBO..',
  '....OOOOOOOOO..',
];

const TAIL_A: Grid = [
  '...............OOO...',
  '..............OBBO...',
  '.............OBSBO...',
  '............OBBBO....',
  '...........OBBBO.....',
  '..........OBBBO......',
];

const TAIL_B: Grid = [
  '................OOO..',
  '...............OBBO..',
  '..............OBSBO..',
  '.............OBBBO...',
  '............OBBBO....',
  '...........OBBBO.....',
];

const BODY_NAP: Grid = [
  '.....OBBBBBBBBOOOOO..',
  '....OBBBBBBSBBBBBBBO.',
  '...OBBBBLLBBBBBSBBBO.',
  '...OBBBBBBBBBBBBBBO..',
  '...OOBBBOOBBBOOBBOO..',
  '....OOOOOOOOOOOOOO...',
];

const BODY_CROUCH: Grid = [
  '....OBBBBBBBBO..OOO..',
  '...OBBLLLBBBBSOOBBO..',
  '...OBBBBBBBBBBBBSBO..',
  '...OBBOBBO.OBBOBBO...',
  '...OOOOOO...OOOOOO...',
];

const BODY_RUN_A: Grid = [
  '....OBBBBBBBBBBO..OO.',
  '...OBBBBLLBBBBBSOOBBO',
  '...OBBBBBBBBBBBBBBSO.',
  '..OBBO..OOOOO..OBBO..',
  '.OBBO...........OBBO.',
  '..OO.............OO..',
];

const BODY_RUN_B: Grid = [
  '....OBBBBBBBBBBO.OOO.',
  '...OBBBBLLBBBBBSOBBO.',
  '...OBBBBBBBBBBBBBBO..',
  '....OBBO.OOO.OBBO....',
  '.....OOO.....OOO.....',
];

const BODY_JUMP: Grid = [
  '..OO.OBBBBBBO..OO..',
  '.OBO.OBBLLLBO.OBBO.',
  '.OO..OBBBBBBOOBBBO.',
  '.....OBBBBBBBBBO...',
  '....OBBO...OBBO....',
  '...OBBO.....OBBO...',
  '...OOO.......OOO...',
];

const BODY_STRETCH: Grid = [
  '.............OOO.OOO.',
  '............OBBOOBBO.',
  '...........OBBBBSBO..',
  '.OOO..OOOOOBBBBBBO...',
  'OBBBOBBBBBBBBBBBBO...',
  'OOOO..OBBO...OBBO....',
  '......OOOO...OOOO....',
];

const BODY_BELLY: Grid = [
  '..OOBPBOOOOOOBPBOO...',
  '..OBBBLLLLLLLLBBBO...',
  '..OBBBLLLLLLLLBSBO...',
  '...OOOBOOBOOBOBOO....',
  '....OOOOOOOOOOOO.....',
];

const BODY_BELLY_B: Grid = [
  '...OOBPBOOOOBPBOO....',
  '..OBBBLLLLLLLLBBBO...',
  '..OBBBLLLLLLLLBSBO...',
  '..OOBPBOOOOOOBPBOO...',
  '....OOOOOOOOOOOO.....',
];

const PARTY_HAT: Grid = [
  '.......Y...',
  '......PPP..',
  '.....PPYPP.',
  '.....PPPPP.',
  '....OOOOOOO',
];

function drawGrid(
  prefix: string,
  grid: Grid,
  xOffset: number,
  yOffset: number,
  palette: CoatPalette,
) {
  const map: Record<string, string> = {
    O: palette.outline,
    B: palette.body,
    S: palette.stripe,
    L: palette.belly,
    E: palette.earInner,
    P: palette.pad,
    W: palette.whisker,
    Y: '#fde047',
  };
  const rects: ReactElement[] = [];
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y]!;
    for (let x = 0; x < row.length; x++) {
      const ch = row[x]!;
      const fill = ch === 'P' && prefix === 'hat' ? '#f472b6' : map[ch];
      if (!fill) continue;
      rects.push(
        <rect
          key={`${prefix}-${x}-${y}`}
          x={x + xOffset}
          y={y + yOffset}
          width={1.04}
          height={1.04}
          fill={fill}
        />,
      );
    }
  }
  return rects;
}

const px = (key: string, x: number, y: number, w: number, h: number, fill: string) => (
  <rect key={key} x={x} y={y} width={w} height={h} fill={fill} />
);

/* === CRISP 8-BIT PIXEL EMOTION PROPS === */
export function PixelZzz() {
  return (
    <g className="bcat-z" transform="translate(86 12) scale(3.2)" shapeRendering="crispEdges">
      {px('z1-1', 2, 0, 4, 1, '#fff8f0')}
      {px('z1-2', 4, 1, 1, 1, '#fff8f0')}
      {px('z1-3', 3, 2, 1, 1, '#fff8f0')}
      {px('z1-4', 2, 3, 4, 1, '#fff8f0')}
      {px('z2-1', 0, 4, 2, 0.7, '#fde68a')}
      {px('z2-2', 1, 4.7, 0.8, 0.7, '#fde68a')}
      {px('z2-3', 0, 5.4, 2, 0.7, '#fde68a')}
    </g>
  );
}

export function PixelHeart() {
  const heart: Grid = [
    '.HH.HH.',
    'HHHHHHH',
    'HHHHHHH',
    '.HHHHH.',
    '..HHH..',
    '...H...',
  ];
  return (
    <g className="bcat-heart" transform="translate(84 8) scale(3.1)" shapeRendering="crispEdges">
      {heart.flatMap((row, y) =>
        [...row].map((ch, x) =>
          ch === 'H' ? px(`ht-${x}-${y}`, x, y, 1.04, 1.04, '#f472b6') : null,
        ),
      )}
    </g>
  );
}

export function PixelAlert() {
  return (
    <g className="bcat-alert" transform="translate(45 -2) scale(3.6)" shapeRendering="crispEdges">
      {px('al-bg', 0, 0, 3, 6, '#121016')}
      {px('al-bar', 1, 0.6, 1, 3, '#fb7185')}
      {px('al-dot', 1, 4.2, 1, 1, '#fb7185')}
    </g>
  );
}

export function PixelAnger() {
  return (
    <g transform="translate(76 12) scale(3.2)" shapeRendering="crispEdges">
      {px('an-1', 0, 1, 2, 1, '#fb7185')}
      {px('an-2', 1, 0, 1, 2, '#fb7185')}
      {px('an-3', 3, 0, 1, 2, '#fb7185')}
      {px('an-4', 3, 1, 2, 1, '#fb7185')}
      {px('an-5', 1, 3, 1, 2, '#fb7185')}
      {px('an-6', 0, 3, 2, 1, '#fb7185')}
      {px('an-7', 3, 3, 2, 1, '#fb7185')}
      {px('an-8', 3, 3, 1, 2, '#fb7185')}
    </g>
  );
}

export function PixelSparkle() {
  return (
    <g className="bcat-sparkle" transform="translate(38 34) scale(3)" shapeRendering="crispEdges">
      {px('sp-c', 1, 1, 1, 1, '#fef08a')}
      {px('sp-t', 1, 0, 1, 1, '#fff8f0')}
      {px('sp-b', 1, 2, 1, 1, '#fff8f0')}
      {px('sp-l', 0, 1, 1, 1, '#fff8f0')}
      {px('sp-r', 2, 1, 1, 1, '#fff8f0')}
    </g>
  );
}

export function PixelConfetti() {
  return (
    <g shapeRendering="crispEdges">
      {px('cf-1', 14, 16, 4, 4, '#f472b6')}
      {px('cf-2', 88, 12, 4, 4, '#fde047')}
      {px('cf-3', 98, 30, 4, 4, '#38bdf8')}
      {px('cf-4', 8, 36, 4, 4, '#a78bfa')}
      {px('cf-5', 74, 4, 3, 3, '#fb7185')}
      {px('cf-6', 28, 8, 3, 3, '#34d399')}
    </g>
  );
}

export function PixelCat({
  pose = 'sit',
  frame = 0,
  closed = false,
  happy = false,
  partyHat = false,
  eyes,
  coat = 'white',
}: {
  pose?: CatPose;
  frame?: number;
  closed?: boolean;
  happy?: boolean;
  partyHat?: boolean;
  eyes: { x: number; y: number };
  coat?: CatCoat;
}) {
  const palette = PALETTES[coat];
  const dx = Math.max(-1, Math.min(1, Math.round(eyes.x / 2.2)));
  const dy = Math.max(-1, Math.min(1, Math.round(eyes.y / 2.6)));
  const alt = frame % 2 === 1;

  const headPos =
    pose === 'nap' || pose === 'loaf'
      ? { x: -1, y: 4 }
      : pose === 'crouch' || pose === 'chomp'
        ? { x: 0, y: 3 }
        : pose === 'run'
          ? { x: -1, y: alt ? 2 : 1 }
          : pose === 'jump'
            ? { x: 0, y: 0 }
            : pose === 'stretch'
              ? { x: -1, y: 3 }
              : pose === 'belly'
                ? { x: -1, y: 4 }
                : pose === 'sulk'
                  ? { x: 0, y: 1 }
                  : { x: 0, y: 0 };

  const headGrid =
    pose === 'sulk'
      ? HEAD_FLAT
      : pose === 'crouch' || pose === 'chomp' || pose === 'jump' || pose === 'chase-tail'
        ? HEAD_ALERT
        : HEAD_UP;

  const drawEyes = () => {
    const lx = headPos.x + 5;
    const rx = headPos.x + 9;
    const ey = headPos.y + 5;
    const nx = headPos.x + 7;
    const ny = headPos.y + 6.6;

    if (pose === 'sulk') {
      return (
        <>
          {px('es-l', lx - 0.5, ey + 1.2, 2, 0.9, palette.outline)}
          {px('es-r', rx, ey + 1.2, 2, 0.9, palette.outline)}
          {px('es-bl', lx + 0.5, ey + 0.2, 1, 0.8, palette.outline)}
          {px('es-br', rx, ey + 0.2, 1, 0.8, palette.outline)}
          {px('es-n', nx, ny, 1, 0.9, palette.nose)}
        </>
      );
    }

    if (pose === 'yawn') {
      return (
        <>
          {px('ey-l', lx, ey + 1, 2, 0.9, palette.outline)}
          {px('ey-r', rx, ey + 1, 2, 0.9, palette.outline)}
          {px('ey-mo', nx - 0.5, ny - 0.1, 2, 1.8, palette.outline)}
          {px('ey-m', nx, ny + 0.2, 1, 1, '#fb7185')}
        </>
      );
    }

    if (happy || pose === 'belly' || pose === 'jump') {
      return (
        <>
          {px('eh-l1', lx - 0.3, ey + 0.8, 0.9, 0.9, palette.outline)}
          {px('eh-l2', lx + 0.5, ey + 0.1, 0.9, 0.9, palette.outline)}
          {px('eh-l3', lx + 1.3, ey + 0.8, 0.9, 0.9, palette.outline)}
          {px('eh-r1', rx - 0.3, ey + 0.8, 0.9, 0.9, palette.outline)}
          {px('eh-r2', rx + 0.5, ey + 0.1, 0.9, 0.9, palette.outline)}
          {px('eh-r3', rx + 1.3, ey + 0.8, 0.9, 0.9, palette.outline)}
          {px('eh-n', nx, ny, 1.05, 0.9, palette.nose)}
        </>
      );
    }

    if (closed || pose === 'nap' || pose === 'loaf') {
      return (
        <>
          {px('ec-l', lx, ey + 1, 2, 0.9, palette.outline)}
          {px('ec-r', rx, ey + 1, 2, 0.9, palette.outline)}
          {px('ec-n', nx, ny, 1.05, 0.9, palette.nose)}
        </>
      );
    }

    if (pose === 'crouch' || pose === 'chomp') {
      return (
        <>
          {px('ew-l', lx + dx, ey + dy, 1.6, 1.8, palette.eyeMain)}
          {px('ew-lt', lx + dx, ey + dy, 1, 0.9, palette.eyeTop)}
          {px('ew-r', rx + dx, ey + dy, 1.6, 1.8, palette.eyeMain)}
          {px('ew-rt', rx + dx, ey + dy, 1, 0.9, palette.eyeTop)}
          {px('ew-n', nx, ny + 0.1, 1.05, 0.9, palette.nose)}
        </>
      );
    }

    return (
      <>
        {px('eo-lt', lx + dx, ey + dy, 1, 1, palette.eyeTop)}
        {px('eo-lm', lx + dx, ey + 1 + dy, 1, 1, palette.eyeMain)}
        {px('eo-rt', rx + dx, ey + dy, 1, 1, palette.eyeTop)}
        {px('eo-rm', rx + dx, ey + 1 + dy, 1, 1, palette.eyeMain)}
        {px('eo-n', nx, ny, 1.05, 0.9, palette.nose)}
      </>
    );
  };

  const drawGroomPaw = () => {
    const py = alt ? 6 : 7;
    return (
      <g>
        {px('gp-o1', 2, py, 3.2, 3.6, palette.outline)}
        {px('gp-b1', 2.6, py + 0.6, 2, 2.4, palette.body)}
        {px('gp-pad', 3.1, py + 1.1, 1, 1, palette.pad)}
      </g>
    );
  };

  const drawExtendedPaw = () => {
    const pxShift = alt ? -1.4 : -0.6;
    return (
      <g>
        {px('ep-o', pxShift, 9.4, 5.2, 3.2, palette.outline)}
        {px('ep-b', pxShift + 0.7, 10.1, 3.8, 1.8, palette.body)}
        {px('ep-pad', pxShift + 0.8, 10.5, 1.1, 1.1, palette.pad)}
      </g>
    );
  };

  const drawBodyAndTail = () => {
    switch (pose) {
      case 'nap':
      case 'loaf':
        return drawGrid('bnap', BODY_NAP, 0, 11, palette);
      case 'crouch':
      case 'chomp':
        return drawGrid('bcrouch', BODY_CROUCH, 0, 12, palette);
      case 'run':
        return drawGrid('brun', alt ? BODY_RUN_B : BODY_RUN_A, 0, 10, palette);
      case 'jump':
        return drawGrid('bjump', BODY_JUMP, 0, 9, palette);
      case 'stretch':
        return drawGrid('bstretch', BODY_STRETCH, 0, 10, palette);
      case 'belly':
        return drawGrid('bbelly', alt ? BODY_BELLY_B : BODY_BELLY, 0, 12, palette);
      case 'chase-tail':
      case 'yawn':
      case 'sulk':
      case 'groom':
      case 'paw':
      case 'sit':
      default:
        return (
          <>
            {drawGrid('tail', alt ? TAIL_B : TAIL_A, 0, 9, palette)}
            {drawGrid('bsit', BODY_SIT, 0, 9, palette)}
          </>
        );
    }
  };

  return (
    <g
      transform="translate(10 21) scale(5.1)"
      shapeRendering="crispEdges"
      className={coat === 'white' ? 'bcat-sprite-rim' : undefined}
    >
      {drawBodyAndTail()}
      {drawGrid('head', headGrid, headPos.x, headPos.y, palette)}
      {(partyHat || pose === 'jump') &&
        drawGrid('hat', PARTY_HAT, headPos.x, headPos.y - (pose === 'sulk' ? 3 : 4), palette)}
      {drawEyes()}
      {pose === 'groom' && drawGroomPaw()}
      {pose === 'paw' && drawExtendedPaw()}
    </g>
  );
}
