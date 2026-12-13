export const panelStyles = `
.clew-root { color-scheme:light; }
body[data-ds-dark-theme] .clew-root[data-theme=host] { color-scheme:dark; }
.clew-left-rail,.clew-right-drawer { background:color-mix(in srgb,var(--clew-bg-canvas) 70%,var(--clew-bg-surface)); }
.clew-tab-strip { padding:0 8px; gap:4px; background:transparent; }
.clew-tab-btn { min-width:0; font-size:12px; height:36px; padding:0 3px; white-space:nowrap; }
.clew-tab-btn:hover { color:var(--clew-text-primary); background:var(--clew-bg-elevated); }
.clew-tab-btn.active { border-bottom-color:var(--clew-accent-verified); font-weight:600; }
.clew-rail-body { scrollbar-width:thin; }
.clew-rail-body .clew-section { padding:4px 3px; }
.clew-rail-body .clew-section-title { margin-bottom:8px; }
.clew-rail-qa .clew-qa-scroll { padding:0 4px; }
.clew-qa-scroll .clew-section-title { font-size:14px; line-height:1.55; }
.clew-qa-scroll .clew-md-list { line-height:1.7; }
.clew-qa-scroll .clew-md-list li+li { margin-top:7px; }
.clew-qa-form { background:var(--clew-bg-surface); padding:10px; gap:8px; border:1px solid var(--clew-border-strong); border-radius:10px; }
.clew-qa-form:focus-within { border-color:var(--clew-accent-verified); }
.clew-qa-form .clew-textarea { border:none; background:transparent; resize:vertical; max-height:25vh; min-height:52px; padding:2px; outline:0; font:inherit; line-height:1.55; }
.clew-qa-form .clew-item-sub { color:var(--clew-accent-verified); }
.clew-composer-controls { display:flex; gap:6px; align-items:center; border-top:1px solid var(--clew-border-subtle); padding-top:8px; }
.clew-composer-controls .clew-btn-row { flex:1; min-width:0; gap:3px; }
.clew-composer-controls select { border:0; background:var(--clew-bg-elevated); padding:5px 2px; }
.clew-composer-controls .clew-btn-xs { border:0; color:var(--clew-text-secondary); font-size:16px; padding:2px 4px; }
.clew-composer-controls .clew-btn-primary { border:0; background:var(--clew-accent-verified); color:var(--clew-bg-surface); padding:6px 9px; white-space:nowrap; }
.clew-composer-controls .clew-btn-primary:disabled { background:var(--clew-bg-elevated); color:var(--clew-text-secondary); opacity:1; }
.clew-modal-backdrop { background:rgba(10,15,22,.38); }
.clew-modal { max-width:506px; border-radius:12px; box-shadow:0 16px 56px rgba(0,0,0,.22),0 3px 10px rgba(0,0,0,.09); }
.clew-modal-lg { max-width:680px; }
.clew-modal-header { padding:14px 20px; }
.clew-modal-header h2 { font-size:15px; letter-spacing:-.01em; }
.clew-modal-header .clew-text-btn { font-size:19px; display:grid; place-items:center; width:26px; height:26px; line-height:1; border-radius:5px; }
.clew-modal-header .clew-text-btn:hover { background:var(--clew-bg-elevated); }
.clew-modal-body { padding:18px 20px; }
.clew-modal .clew-segmented { width:100%; border-radius:7px; padding:3px; gap:3px; background:var(--clew-bg-elevated); border:none; }
.clew-modal .clew-seg-btn { flex:1; padding:7px; border-radius:5px; font-size:12px; background:transparent; }
.clew-modal .clew-seg-btn.active { background:var(--clew-bg-surface); box-shadow:0 1px 3px rgba(0,0,0,.12); color:var(--clew-accent-verified); }
.clew-modal .clew-field-label { margin:12px 0 6px; font-weight:550; }
.clew-modal .clew-input-full,.clew-modal .clew-input-sm { padding:8px 11px; font-size:13px; min-width:0; }
.clew-modal .clew-btn { padding:7px 14px; white-space:nowrap; }
.clew-modal .clew-empty-hint { line-height:1.65; color:var(--clew-text-secondary); margin:12px 2px; }
.clew-modal-footer { margin:18px -20px -18px; padding:12px 20px; background:var(--clew-bg-canvas); border-top:1px solid var(--clew-border-subtle); }
.clew-modal-list:empty { display:none; }
.clew-palette-row { gap:10px; padding:8px; }
.clew-palette-row .clew-mono { text-overflow:ellipsis; overflow:hidden; white-space:nowrap; }
.clew-palette-row .clew-item-sub { margin-left:auto; }
.clew-palette-row.active { background:color-mix(in srgb,var(--clew-accent-verified) 12%, transparent); }
[data-testid=clew-palette-modal] { align-items:flex-start; padding-top:12vh; }
[data-testid=clew-palette-modal] .clew-modal-header { padding:12px; }
`;
