export const explorerStyles = `
.clew-rail-body.clew-rail-files { padding: 0; overflow: hidden; }
.clew-rail-files .clew-empty-hint { padding: 8px 14px; }
.clew-explorer { display:flex; flex-direction:column; height:100%; }
.clew-explorer-head,.clew-file-filter,.clew-tree-row { display:flex; align-items:center; }
.clew-explorer-head { padding: 8px 10px 6px 14px; gap:8px; }
.clew-explorer-head strong,.clew-tree-name { flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.clew-explorer-head strong { font-size:12px; font-weight:650; }
.clew-explorer-head button { display:grid; place-items:center; width:24px; height:24px; color:var(--clew-text-secondary); border:0; background:transparent; border-radius:4px; cursor:pointer; }
.clew-file-filter { flex:none; gap:6px; padding:0 8px; height:28px; margin:0 10px 8px; color:var(--clew-text-secondary); background:var(--clew-bg-surface); border:1px solid var(--clew-border-subtle); border-radius:5px; }
.clew-file-filter:focus-within { border-color:var(--clew-accent-verified); }
.clew-file-filter input { min-width:0; flex:1; background:transparent; color:var(--clew-text-primary); font:inherit; font-size:12px; outline:none; border:none; padding:0; }
.clew-tree-container { overflow:auto; min-height:0; padding-bottom:12px; }
.clew-tree-row { width:100%; background:transparent; height:26px; padding:0 10px; border:0; text-align:left; color:var(--clew-text-secondary); font:inherit; font-size:12.5px; cursor:pointer; }
.clew-tree-row > :not(.clew-tree-name) { flex-shrink:0; }
.clew-tree-row[aria-expanded] { color:var(--clew-text-primary); font-weight:500; }
.clew-tree-row:hover,.clew-explorer-head button:hover { background:var(--clew-bg-elevated); color:var(--clew-text-primary); }
.clew-tree-row.active { box-shadow:inset 2px 0 var(--clew-accent-verified); color:var(--clew-text-primary); background:color-mix(in srgb,var(--clew-accent-verified) 13%, transparent); }
.clew-tree-row:focus-visible { outline:1px solid var(--clew-accent-verified); outline-offset:-1px; }
.clew-tree-name { margin-left:7px; }
.clew-tree-caret { display:grid; place-items:center; width:16px; color:var(--clew-text-secondary); }
.clew-indent { height:100%; background:repeating-linear-gradient(to right, transparent 0 8px,var(--clew-border-subtle) 8px 9px,transparent 9px 16px); }
.clew-folder { color:var(--clew-accent-inferred); }
.clew-file-mark { width:17px; font:650 11px var(--clew-font-code); text-align:center; letter-spacing:-.4px; color:var(--clew-accent-verified); }
.clew-file-mark[data-lang=typescript],.clew-file-mark[data-lang=python],.clew-file-mark[data-lang=cpp],.clew-file-mark[data-lang=c] { color:light-dark(#1968b6,#7fb8fc); }
.clew-file-mark[data-lang=javascript],.clew-file-mark[data-lang=rust] { color:var(--clew-accent-inferred); }
`;
