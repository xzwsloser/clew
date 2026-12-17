import type { UiTheme } from '@clew/shared/contracts';

interface Palette {
  scheme: 'light' | 'dark';
  canvas: string;
  surface: string;
  elevated: string;
  code: string;
  line: string;
  border: string;
  text: string;
  secondary: string;
  muted: string;
  accent: string;
  verified: string;
  inferred: string;
  danger: string;
  keyword: string;
  string: string;
  comment: string;
  number: string;
  type: string;
  call: string;
}

export const themes = {
  ink: {
    scheme: 'dark',
    canvas: '#101a1b',
    surface: '#172426',
    elevated: '#243538',
    code: '#111e20',
    line: '#2c4041',
    border: '#476062',
    text: '#eff5f0',
    secondary: '#bfd1cc',
    muted: '#9eb4b0',
    accent: '#f5bd86',
    verified: '#78debe',
    inferred: '#f1c789',
    danger: '#ff9999',
    keyword: '#ffab85',
    string: '#b5db94',
    comment: '#97b5b0',
    number: '#efcd85',
    type: '#88cddd',
    call: '#f2dcac',
  },
  paper: {
    scheme: 'light',
    canvas: '#f3eddf',
    surface: '#fffbf2',
    elevated: '#eee4d1',
    code: '#fbf6ea',
    line: '#dfd6c3',
    border: '#c9bda6',
    text: '#302c23',
    secondary: '#665943',
    muted: '#796c59',
    accent: '#984422',
    verified: '#356346',
    inferred: '#945400',
    danger: '#ac3030',
    keyword: '#9c3e1f',
    string: '#356346',
    comment: '#776654',
    number: '#785100',
    type: '#84417b',
    call: '#1e6175',
  },
  sakura: {
    scheme: 'light',
    canvas: '#f6f2fa',
    surface: '#fffcff',
    elevated: '#efe8f5',
    code: '#fffaff',
    line: '#e5dbea',
    border: '#d3c2da',
    text: '#30273d',
    secondary: '#645771',
    muted: '#796984',
    accent: '#95406a',
    verified: '#6250a4',
    inferred: '#975514',
    danger: '#b3254e',
    keyword: '#983b76',
    string: '#147056',
    comment: '#796885',
    number: '#a44b25',
    type: '#7041a0',
    call: '#3557a2',
  },
  fjord: {
    scheme: 'dark',
    canvas: '#202736',
    surface: '#293244',
    elevated: '#354259',
    code: '#1e2635',
    line: '#39465b',
    border: '#526079',
    text: '#edf3fc',
    secondary: '#c3d0e5',
    muted: '#a1b0c9',
    accent: '#93c5fd',
    verified: '#8de0d6',
    inferred: '#f7c982',
    danger: '#ff9797',
    keyword: '#c5aff0',
    string: '#b6dda2',
    comment: '#9cacc3',
    number: '#f8c286',
    type: '#92dcde',
    call: '#92caff',
  },
  graphite: {
    scheme: 'dark',
    canvas: '#131616',
    surface: '#1c201f',
    elevated: '#2c3230',
    code: '#101313',
    line: '#343b38',
    border: '#4c5651',
    text: '#f1f5ef',
    secondary: '#c6d0c8',
    muted: '#9aa9a1',
    accent: '#f8cc79',
    verified: '#83daab',
    inferred: '#f6ad72',
    danger: '#ff9292',
    keyword: '#ffad85',
    string: '#addb88',
    comment: '#99aaa1',
    number: '#d1b7ff',
    type: '#82d5bc',
    call: '#ffd580',
  },
} satisfies Record<Exclude<UiTheme, 'host'>, Palette>;

export const themeStyles = Object.entries(themes)
  .map(
    ([key, p]) => `
.clew-root[data-theme="${key}"] {
 color-scheme:${p.scheme};
 --clew-bg-canvas:${p.canvas};--clew-bg-surface:${p.surface};--clew-bg-elevated:${p.elevated};--clew-bg-code:${p.code};
 --clew-border-subtle:${p.line};--clew-border-strong:${p.border};
 --clew-text-primary:${p.text};--clew-text-secondary:${p.secondary};--clew-text-muted:${p.muted};
 --clew-accent-primary:${p.accent};--clew-accent-verified:${p.verified};--clew-accent-inferred:${p.inferred};--clew-accent-danger:${p.danger};
 --clew-tok-keyword:${p.keyword};--clew-tok-string:${p.string};--clew-tok-comment:${p.comment};--clew-tok-number:${p.number};--clew-tok-type:${p.type};--clew-tok-call:${p.call};
 --clew-edge-verified:${p.verified};--clew-edge-static:${p.secondary};--clew-edge-inferred:${p.inferred};--clew-edge-dataflow:${p.call};--clew-edge-unverified:${p.muted};
}`,
  )
  .join('\n');
