export const logicStyles = `
.clew-logic {flex:1;min-height:0;overflow:auto;background:var(--clew-bg-code);padding:0 12px 12px;scrollbar-width:thin;}
.clew-logic-caption {font-size:11px;color:var(--clew-text-secondary);padding:10px 9px 5px;}
.clew-logic ol {padding:0;margin:0 auto;list-style:none;max-width:900px;}
.clew-logic li {position:relative;}
.clew-logic li:not(:last-child)::after {content:'';position:absolute;top:34px;bottom:-8px;left:20px;width:1px;background:var(--clew-border-strong);pointer-events:none;}
.clew-logic button {display:flex;gap:12px;text-align:left;width:100%;padding:9px;border:0;border-radius:7px;cursor:pointer;background:none;color:var(--clew-text-secondary);font:12px/1.6 var(--clew-font-sans);}
.clew-logic button:hover {background:var(--clew-bg-elevated);}
.clew-logic button[aria-current] {background:color-mix(in srgb,var(--clew-accent-verified) 9%,transparent);}
.clew-logic-number {width:23px;height:23px;flex:none;border-radius:50%;display:grid;place-items:center;font:600 12px var(--clew-font-code);background:color-mix(in srgb,var(--clew-accent-verified) 13%,var(--clew-bg-surface));color:var(--clew-accent-verified);}
.clew-logic [aria-current] .clew-logic-number {color:var(--clew-bg-surface);background:var(--clew-accent-verified);}
.clew-logic-copy {flex:1;min-width:0;overflow-wrap:anywhere;}
.clew-logic-heading {display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin-bottom:2px;}
.clew-logic-heading strong {font-size:14px;color:var(--clew-text-primary);}
.clew-logic-heading code {font:12px var(--clew-font-code);color:var(--clew-tok-call);background:var(--clew-bg-elevated);border-radius:4px;padding:2px 5px;}
.clew-logic-heading small {font:11px var(--clew-font-code);margin-left:auto;color:var(--clew-text-secondary);}
.clew-graph-shell[data-logic=true] :is(.clew-graph-viewport,.clew-map-footer){display:none;}
.clew-graph-shell[data-logic=true] .clew-map-toggle {margin-left:auto;}
.clew-map-toggle[hidden]{display:none;}
.clew-node-action {font-size:12px;fill:var(--clew-text-primary);}
.clew-graph-shell .clew-node-title {fill:var(--clew-tok-call);}
@container(max-width:580px){.clew-graph-toolbar strong {display:none;}.clew-map-modes button {padding-inline:5px;}}
@container(max-width:420px){.clew-graph-toolbar{flex-wrap:wrap;}.clew-map-modes{max-width:100%;overflow-x:auto;}.clew-map-toggle{padding-inline:3px;}}
`;
