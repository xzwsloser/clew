export const toolbarStyles = `
.clew-import-fields{display:grid;min-width:0;border:0;margin:0;padding:0;gap:7px;}
.clew-transfer{display:grid;gap:9px;padding:12px;border-radius:7px;background:var(--clew-bg-elevated);font-variant-numeric:tabular-nums;}
.clew-transfer progress{accent-color:var(--clew-accent-verified);width:100%;height:6px;}
.clew-import-status{display:flex;align-items:center;gap:9px;font-size:13px;font-variant-numeric:tabular-nums;flex-wrap:wrap;}
.clew-import-status span{color:var(--clew-accent-verified);}
.clew-import-status small,.clew-transfer small{color:var(--clew-text-secondary);font-size:12px;}
.clew-topbar { container-type: inline-size; }
.clew-qa-intro { padding: 14px 6px; color: var(--clew-text-secondary); line-height: 1.7; }
.clew-qa-intro p { margin: 0 0 8px; }
.clew-qa-intro small { font-size: 12px; }
.clew-topbar-left { min-width: 0; }
.clew-topbar-left select { max-width: min(20vw, 220px); }
.clew-topbar-right { margin-left: auto; gap: 2px; }
.clew-brand-inline img, .clew-welcome img, .clew-help img { border-radius: 21%; }
.clew-toolbar-menu { position: relative; }
.clew-toolbar-menu summary, .clew-topbar-right .clew-text-btn {
  display: flex; align-items: center; gap: 5px; padding: 7px 9px;
  cursor: pointer; border-radius: 5px; color: var(--clew-text-secondary);
  font: 500 12px/1.4 var(--clew-font-sans); white-space: nowrap; list-style: none;
}
.clew-toolbar-menu summary::-webkit-details-marker { display: none; }
.clew-toolbar-menu[open] summary, .clew-toolbar-menu summary:hover,
.clew-topbar-right .clew-text-btn:hover, .clew-menu-items button:enabled:hover {
  background: var(--clew-bg-elevated); color: var(--clew-text-primary);
}
.clew-menu-items {
  position: absolute; z-index: 50; right: 0; top: calc(100% + 5px);
  background: var(--clew-bg-surface); padding: 5px; border-radius: 9px;
  border: 1px solid var(--clew-border-subtle); min-width: 193px;
  box-shadow: 0 10px 32px #0002;
}
.clew-menu-items button {
  width: 100%; display: flex; align-items: center; gap: 24px; justify-content: space-between;
  border: none; background: transparent; color: inherit; border-radius: 5px;
  padding: 8px 10px; font: inherit; white-space: nowrap; cursor: pointer;
}
.clew-menu-items button:disabled { opacity: .55; cursor: default; }
.clew-menu-items button[aria-pressed=true] { color: var(--clew-accent-verified); font-weight: 600; }
.clew-menu-items hr { border: none; border-top: 1px solid var(--clew-border-subtle); margin: 4px; }
.clew-root kbd { font: 12px var(--clew-font-code); color: var(--clew-text-secondary); }
.clew-welcome { margin: auto; text-align: center; padding: 24px; }
.clew-welcome h1 { font-size: 22px; margin: 16px 0 6px; }
.clew-welcome p { margin: 0 0 24px; color: var(--clew-text-secondary); }
.clew-welcome .clew-btn-row { justify-content: center; gap: 10px; }
.clew-help:not([open]) { display: none; }
.clew-help[open] {
  position: fixed; inset: 0; margin: auto; padding: 0; color: inherit;
  max-width: min(580px, 92vw); max-height: 84vh; box-shadow: 0 20px 80px #0003;
}
.clew-help::backdrop { background: #0b10235c; }
.clew-help h2 { flex: 1; }
.clew-help .clew-modal-body { padding: 18px 24px; }
.clew-help section { margin-bottom: 16px; }
.clew-help h3 { margin: 0 0 4px; font-size: 14px; font-weight: 600; }
.clew-help p { color: var(--clew-text-secondary); line-height: 1.7; margin: 0; }
.clew-help dl { margin: 0; }
.clew-help dl div, .clew-help-footer { display: flex; align-items: center; justify-content: space-between; padding: 4px 0; }
.clew-help-footer { padding: 10px 16px; border-top: 1px solid var(--clew-border-subtle); }
.clew-code-scroll .clew-line-code { cursor:text; user-select:text; }
.clew-gutter-dot { user-select:none; }
.clew-line-code::highlight(clew-source) { background-color:color-mix(in srgb,var(--clew-accent-verified) 32%,transparent); }
.clew-selection-toolbar { flex-wrap: wrap; }
@container (max-width: 600px) {
  .clew-topbar-right { width: 100%; }
  .clew-topbar-left select { max-width: 36vw; }
  .clew-menu-items { left: 0; right: auto; }
}
`;
