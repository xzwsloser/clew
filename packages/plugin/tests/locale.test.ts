import { expect, it } from 'vitest';
import en from '../locale/en.json' with { type: 'json' };
import zh from '../locale/zh.json' with { type: 'json' };

function strings(value: unknown, path = ''): string[] {
  if (typeof value === 'string') {
    expect(value.trim(), path).not.toBe('');
    return [path];
  }
  if (!value || typeof value !== 'object') throw new Error(path);
  return Object.entries(value).flatMap(([k, v]) => strings(v, path ? path + '.' + k : k));
}

it('keeps all Clew labels and help sections available in both languages', () => {
  const keys = strings(en).sort();
  expect(strings(zh).sort()).toEqual(keys);
  for (const section of [
    'start',
    'guide',
    'layout',
    'trace',
    'selection',
    'notes',
    'language',
    'privacy',
  ]) {
    expect(keys).toContain('ui.help.' + section + 'Body');
  }
});
