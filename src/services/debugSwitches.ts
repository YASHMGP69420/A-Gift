/**
 * Crash-hunting switches: ?off=glass,grid,flowers,webgl (or ?off=all, ?off=none).
 * Remembered for the tab, so they survive reloads and mode changes.
 */
const NAMES = ['glass', 'grid', 'flowers', 'webgl'] as const;
type Switch = (typeof NAMES)[number];

function read(): ReadonlySet<string> {
  if (typeof window === 'undefined') return new Set();
  let value: string | null = new URLSearchParams(window.location.search).get('off');
  try {
    if (value === null) value = window.sessionStorage.getItem('sip_off');
    else window.sessionStorage.setItem('sip_off', value);
  } catch {
    // storage blocked: the URL value still applies
  }
  const list = (value ?? '').split(',');
  return new Set(list.includes('all') ? NAMES : list);
}

const off = read();

export const isOff = (name: Switch) => off.has(name);

export function applyDebugSwitches() {
  if (off.has('glass')) {
    const style = document.createElement('style');
    style.textContent = '*{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}';
    document.head.appendChild(style);
  }
  if (off.has('webgl')) {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: unknown) {
      return /webgl/i.test(type) ? null : original.call(this, type, options);
    } as typeof original;
  }
  const active = NAMES.filter((name) => off.has(name));
  if (active.length) console.info(`Switched off: ${active.join(', ')}`);
}
