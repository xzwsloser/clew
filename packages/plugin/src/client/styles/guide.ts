export const guideStyles = `
.clew-right-drawer .clew-tab-btn { flex:1 1 auto; }
.clew-guide { padding:5px 3px 12px; font-size:12px; }
.clew-guide header,.clew-guide-nav { display:flex; align-items:center; gap:6px; justify-content:space-between; }
.clew-guide header strong { font-size:14px; }
.clew-guide p { color:var(--clew-text-secondary); line-height:1.65; margin:7px 0 12px; }
.clew-guide ol { padding:0; list-style:none; margin:10px 0; }
.clew-guide li { position:relative; }
.clew-guide li:not(:last-child)::after { content:''; width:1px; background:var(--clew-border-strong); position:absolute; left:17px; top:34px; bottom:-13px; pointer-events:none; }
.clew-guide li button { display:flex; align-items:center; gap:10px; color:inherit; background:transparent; width:100%; border:0; font:inherit; text-align:left; padding:9px 7px; border-radius:6px; cursor:pointer; }
.clew-guide li button:hover { background:var(--clew-bg-elevated); }
.clew-guide li button[aria-current] { background:color-mix(in srgb,var(--clew-accent-verified) 10%,transparent); }
.clew-guide li span { border:1px solid var(--clew-border-strong); border-radius:50%; display:grid; place-items:center; width:21px; height:21px; flex-shrink:0; font:11px var(--clew-font-code); }
.clew-guide [aria-current] span { background:var(--clew-accent-verified); color:var(--clew-bg-surface); border-color:transparent; }
.clew-guide li div { min-width:0; }
.clew-guide li strong,.clew-guide code { display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.clew-guide code { margin-top:3px; font:11px var(--clew-font-code); color:var(--clew-text-secondary); }
.clew-lesson { margin:12px 0; border-left:2px solid var(--clew-accent-verified); padding:3px 10px; }
.clew-lesson .clew-text-btn { padding:0; color:var(--clew-accent-verified); }
.clew-guide-nav { justify-content:flex-end; }
.clew-guide details { border-top:1px solid var(--clew-border-subtle); margin-top:18px; }
.clew-guide summary { padding:12px 0; cursor:pointer; font-weight:600; }
.clew-reader-empty .clew-btn { margin-top:14px; }
`;
