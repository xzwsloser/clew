export const graphStyles = `
.clew-graph-shell {container-type:inline-size;}
.clew-workbench-body:has(.clew-graph-shell[data-expanded=true]) > :not(.clew-center-pane),
.clew-center-pane:has(.clew-graph-shell[data-expanded=true]) > .clew-center-bottom,
.clew-root:has(.clew-graph-shell[data-expanded=true]) > .clew-topbar {display:none;}
.clew-center-top:has(.clew-graph-shell[data-expanded=true]) {flex:1; min-height:0;}
.clew-graph-toolbar,.clew-map-footer,.clew-map-filters {
 display:flex; align-items:center; gap:6px; flex-shrink:0; padding:6px 10px;
 background:var(--clew-bg-surface); font-size:12px; border-bottom:1px solid var(--clew-border-subtle);
}
.clew-map-filters { flex-wrap:wrap; padding-top:4px; }
.clew-map-filters input {flex:1; min-width:100px;}
.clew-graph-toolbar strong {margin-right:6px; font-size:13px;}
.clew-map-modes {display:flex; padding:2px; background:var(--clew-bg-elevated); border-radius:7px;}
.clew-map-modes button,.clew-map-toggle {
 display:flex; align-items:center; gap:4px; cursor:pointer; background:transparent; color:var(--clew-text-secondary);
 border:1px solid transparent; padding:4px 8px; font:inherit; line-height:16px; border-radius:5px; white-space:nowrap;
}
.clew-map-modes button:hover,.clew-map-toggle:hover,.clew-map-toggle[aria-expanded=true]{color:var(--clew-accent-verified);}
.clew-map-modes button[aria-pressed=true]{color:var(--clew-text-primary);font-weight:600;background:var(--clew-bg-surface);border-color:var(--clew-border-subtle);box-shadow:0 1px 2px #0001;}
.clew-map-modes + button { margin-left:auto; }
.clew-map-footer {border-top:1px solid var(--clew-border-subtle);border-bottom:0;padding:4px 9px;color:var(--clew-text-secondary);}
.clew-edge-key {display:inline-flex; gap:5px; align-items:center; font-size:11px; white-space:nowrap; padding-right:7px; border-right:1px solid var(--clew-border-subtle);}
.clew-edge-key i {width:12px;height:2px;}
.clew-graph-svg .clew-link[role=button]:focus-visible {outline:none;}
.clew-link:focus-visible path:first-of-type {stroke:var(--clew-accent-primary);stroke-opacity:.24;stroke-width:10;}
.clew-map-hint {overflow:hidden; white-space:nowrap; text-overflow:ellipsis; font-size:11px;}
.clew-zoom-controls {flex-shrink:0;}
.clew-zoom-controls .clew-mono {min-width:42px;font-size:11px;}
.clew-graph-viewport {background-size:20px 20px;background-position:center;}
.clew-symbol,.clew-link[role=button]{cursor:pointer;}
.clew-node-box {fill:var(--clew-bg-surface); stroke:var(--clew-border-strong);stroke-width:1.2;}
.clew-symbol:hover .clew-node-box,.clew-node-box.selected {stroke:var(--clew-accent-verified);stroke-width:2;}
.clew-node-box.selected {fill:color-mix(in srgb,var(--clew-accent-verified) 6%,var(--clew-bg-surface));}
.clew-node-title,.clew-node-meta,.clew-symbol text {font-family:var(--clew-font-code);}
.clew-node-title {font-size:13px; font-weight:600; fill:var(--clew-text-primary);}
.clew-node-meta {font-size:11px;fill:var(--clew-text-secondary);}
.clew-kind rect {fill:var(--clew-bg-elevated);}
.clew-kind text {fill:var(--clew-text-secondary);font-size:14px;font-weight:600;}
.clew-step rect {fill:var(--clew-accent-verified);}
.clew-step text {fill:var(--clew-bg-surface);font-size:13px;font-weight:700;}
@container(max-width:490px){.clew-edge-key{display:none;}.clew-graph-toolbar strong{display:none;}.clew-map-toggle,.clew-map-modes button{padding:4px 5px;}}
@container(max-width:355px){.clew-graph-toolbar{gap:2px;padding:4px;}.clew-map-modes button,.clew-map-toggle {padding:3px;font-size:11px;}}
.clew-arch-map{height:100%;min-height:0;display:flex;flex-direction:column;color:var(--clew-text-primary);background:var(--clew-bg-canvas);}
.clew-arch-map-head{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:14px 18px;border-bottom:1px solid var(--clew-border-subtle);}
.clew-arch-map-head>div:first-child{display:grid;gap:4px}.clew-arch-map-head small,.clew-arch-inspector small{color:var(--clew-text-secondary)}
.clew-arch-map-stats{font-size:12px;color:var(--clew-text-secondary);text-align:right}
.clew-arch-map-body{display:flex;flex:1;min-height:0}.clew-arch-map-canvas{flex:1;overflow:auto;padding:14px}
.clew-arch-map-canvas svg{min-width:100%;min-height:100%;color:var(--clew-text-secondary)}
.clew-arch-edge{fill:none;stroke:currentColor;stroke-width:1.5;opacity:.45;cursor:pointer;pointer-events:stroke}
.clew-arch-edge.is-selected{stroke:var(--clew-accent-verified);stroke-width:3;opacity:1}
.clew-arch-node{cursor:pointer}.clew-arch-node rect{fill:var(--clew-bg-surface);stroke:var(--clew-border-subtle);stroke-width:1.2}
.clew-arch-node.is-selected rect{stroke:var(--clew-accent-verified);stroke-width:2.5}
.clew-arch-node text{fill:var(--clew-text-secondary);font-size:12px}.clew-arch-node .clew-arch-node-title{fill:var(--clew-text-primary);font-size:13px;font-weight:600}
.clew-arch-inspector{width:280px;max-width:32%;overflow:auto;border-left:1px solid var(--clew-border-subtle);padding:16px;display:flex;flex-direction:column;gap:10px}
.clew-arch-evidence{border:1px solid var(--clew-border-subtle);background:var(--clew-bg-surface);color:var(--clew-text-primary);text-align:left;padding:9px;border-radius:5px;cursor:pointer;font:12px var(--clew-font-code)}
.clew-arch-evidence small{display:block;margin-top:5px;overflow-wrap:anywhere}
@media(max-width:760px){.clew-arch-map-body{flex-direction:column}.clew-arch-inspector{width:auto;max-width:none;max-height:35%;border-left:0;border-top:1px solid var(--clew-border-subtle)}.clew-arch-map-head{align-items:flex-start;flex-direction:column}.clew-arch-map-stats{text-align:left}}
`;
