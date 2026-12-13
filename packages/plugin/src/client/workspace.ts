export type Side = 'left' | 'right';
interface Panels {
  width: number;
  leftWidth: number;
  rightWidth: number;
  wide: Record<Side, boolean>;
  compact: Side | null;
  drawer: Side | null;
}

export const initialPanels: Panels = {
  width: 1160,
  leftWidth: 248,
  rightWidth: 320,
  wide: { left: true, right: true },
  compact: 'right',
  drawer: null,
};

type Action =
  | { type: 'resize'; width: number }
  | { type: 'setWidth'; side: Side; width: number }
  | { type: 'toggle'; side: Side }
  | { type: 'showRight' | 'dismiss' };

function mode(width: number) {
  return width < 740 ? 'drawer' : width < 1040 ? 'compact' : 'wide';
}

export function updatePanels(s: Panels, action: Action): Panels {
  if (action.type === 'resize')
    return { ...s, width: action.width, drawer: mode(action.width) === 'drawer' ? s.drawer : null };
  if (action.type === 'setWidth')
    return action.side === 'left'
      ? { ...s, leftWidth: Math.max(200, Math.min(420, action.width)) }
      : { ...s, rightWidth: Math.max(260, Math.min(480, action.width)) };
  if (action.type === 'dismiss') return s.drawer ? { ...s, drawer: null } : s;
  const side = action.type === 'toggle' ? action.side : 'right';
  const key = mode(s.width);
  if (key === 'wide')
    return { ...s, wide: { ...s.wide, [side]: action.type === 'showRight' || !s.wide[side] } };
  return { ...s, [key]: action.type === 'toggle' && s[key] === side ? null : side };
}

export function layout(s: Panels) {
  const key = mode(s.width);
  const overlay = key === 'drawer';
  const visible = (side: Side) => (key === 'wide' ? s.wide[side] : s[key] === side);
  const leftOpen = visible('left'),
    rightOpen = visible('right');
  // Leave room for code and both 4px dividers, even after a window resize.
  const budget = s.width - 440 - (Number(leftOpen) + Number(rightOpen)) * 4;
  const leftWidth = overlay
    ? Math.min(280, s.width - 32)
    : Math.min(s.leftWidth, budget - (rightOpen ? 260 : 0));
  const rightWidth = overlay
    ? Math.min(360, s.width - 32)
    : Math.min(s.rightWidth, budget - (leftOpen ? leftWidth : 0));
  return {
    leftOpen,
    rightOpen,
    leftWidth: Math.max(0, leftWidth),
    rightWidth: Math.max(0, rightWidth),
    overlay,
  };
}
