import { expect, it } from 'vitest';
import { layout, initialPanels, updatePanels } from '../src/client/workspace.js';
import { themes, themeStyles } from '../src/client/styles/themes.js';

it('preserves the center while panels switch between docking and overlay', () => {
  const initial = initialPanels;
  expect(layout(initial)).toMatchObject({ leftOpen: true, rightOpen: true, overlay: false });
  const compact = updatePanels(initial, { type: 'resize', width: 820 });
  expect(layout(compact)).toMatchObject({ leftOpen: false, rightOpen: true });
  const files = updatePanels(compact, { type: 'toggle', side: 'left' });
  expect(layout(files)).toMatchObject({ leftOpen: true, rightOpen: false });
  const ask = updatePanels(files, { type: 'showRight' });
  expect(layout(ask)).toMatchObject({ leftOpen: false, rightOpen: true });
  expect(layout(updatePanels(ask, { type: 'resize', width: 580 }))).toMatchObject({
    leftOpen: false,
    rightOpen: false,
    overlay: true,
  });
  expect(layout(updatePanels(ask, { type: 'resize', width: 1200 }))).toMatchObject({
    leftOpen: true,
    rightOpen: true,
  });
});
it('keeps at least 440px for code when docked, and restores manual choices', () => {
  for (const width of [740, 840, 1040, 1100, 1200, 1440]) {
    const s = { ...initialPanels, width, leftWidth: 420, rightWidth: 480 };
    const p = layout(s);
    expect(
      width - (p.leftOpen ? p.leftWidth + 4 : 0) - (p.rightOpen ? p.rightWidth + 4 : 0),
    ).toBeGreaterThanOrEqual(440);
  }
  const state = updatePanels(initialPanels, { type: 'toggle', side: 'left' });
  expect(
    layout(
      updatePanels(updatePanels(state, { type: 'resize', width: 540 }), {
        type: 'resize',
        width: 1400,
      }),
    ).leftOpen,
  ).toBe(false);
});
it('scopes each manual theme to Clew with its own syntax colors', () => {
  for (const name of Object.keys(themes)) {
    expect(themeStyles).toContain('[data-theme="' + name + '"]');
  }
  expect(themeStyles).toContain('--clew-tok-keyword');
});
