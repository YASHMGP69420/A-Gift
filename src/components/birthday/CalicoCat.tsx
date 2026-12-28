/** An original pixel-art calico. Each letter is one pixel; the outline is worked out from the shape. */
const BODY = [
  '......................',
  '....O............D....',
  '....OO..........DD....',
  '....OPO........DPD....',
  '....OPPOFFFFFFDPPD....',
  '....OOOOFFFFFFFDDD....',
  '...FOOOFFFFFFFFFDDF...',
  '...FOOFFFFFFFFFFFFF...',
  '...FFFFFFFFFFFFFFFF...',
  '...FFFFFFFFFFFFFFFF...',
  '...FPPFFFFFFFFFFPPF...',
  '....FFFFFFFFFFFFFF....',
  '......FFFFFFFFFF......',
  '.....FFFFFFFFFOOO.....',
  'OO...FFFFFFFFFFOOO....',
  'O....FFFFFFFFFFFOO....',
  'O...FFFFFFFFFFFFFF....',
  'OO..FDDFFFFFFFFFFF....',
  '.OOOFDDFFFFFFFFFFF....',
  '..OOFFFFFFFFFFFFFF....',
];
const INK = '#2b1a22';
const COLOURS: Record<string, string> = { F: '#fbeedd', O: '#e08a4a', D: '#5a3d3a', P: '#f2a3b3' };

const filled = (x: number, y: number) => (BODY[y]?.[x] ?? '.') !== '.';
const PIXELS: { x: number; y: number; fill: string }[] = [];
for (let y = -1; y <= BODY.length; y++) {
  for (let x = -1; x <= 22; x++) {
    if (filled(x, y)) PIXELS.push({ x, y, fill: COLOURS[BODY[y]![x]!]! });
    else if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1))
      PIXELS.push({ x, y, fill: INK });
  }
}

const px = (x: number, y: number, w: number, h: number, fill: string) => (
  <rect key={`${x}-${y}-${fill}`} x={x} y={y} width={w} height={h} fill={fill} />
);

export function CalicoCat({ closed, eyes }: { closed: boolean; eyes: { x: number; y: number } }) {
  // Eyes move by whole pixels, to stay crisp.
  const dx = Math.round(eyes.x / 2);
  const dy = Math.round(eyes.y / 2);
  return (
    <g transform="translate(5 5) scale(5)" shapeRendering="crispEdges">
      {PIXELS.map((p) => px(p.x, p.y, 1.02, 1.02, p.fill))}
      {closed ? (
        <>
          {px(6, 9, 3, 1, INK)}
          {px(13, 9, 3, 1, INK)}
        </>
      ) : (
        <>
          {px(7 + dx, 8 + dy, 2, 2, INK)}
          {px(13 + dx, 8 + dy, 2, 2, INK)}
          {px(7 + dx, 8 + dy, 1, 1, '#fff')}
          {px(13 + dx, 8 + dy, 1, 1, '#fff')}
        </>
      )}
      {px(10, 10, 2, 1, '#d9687f')}
      {px(9, 11, 1, 1, INK)}
      {px(12, 11, 1, 1, INK)}
      {/* party hat */}
      {px(10, 0, 2, 2, '#e8738f')}
      {px(9, 2, 4, 2, '#e8738f')}
      {px(9, 2, 4, 1, '#ffd9a0')}
      {px(10, -1, 2, 1, '#fff')}
      {/* front paws */}
      <g className="rcat-paw">
        {px(5, 18, 5, 3, INK)}
        {px(6, 19, 3, 1, '#fff')}
      </g>
      {px(12, 18, 5, 3, INK)}
      {px(13, 19, 3, 1, '#fff')}
    </g>
  );
}
