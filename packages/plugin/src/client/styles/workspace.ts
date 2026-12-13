export const workspaceStyles = `
.clew-root :is(input,textarea)::placeholder {color:var(--clew-text-muted);opacity:1;}
.clew-topbar {position:relative;z-index:10;}
.clew-workbench-body {position:relative;}
.clew-side[hidden],.clew-resizer[hidden] {display:none;}
.clew-panel-controls {display:flex; align-items:center; border-inline:1px solid var(--clew-border-subtle); padding:0 4px; margin:0 3px;}
.clew-panel-toggle {display:grid;place-items:center; background:none; border:0; color:var(--clew-text-secondary); cursor:pointer; width:29px; height:29px; border-radius:5px;}
.clew-panel-toggle:hover {background:var(--clew-bg-elevated);}
.clew-panel-toggle[aria-expanded=true] {color:var(--clew-accent-verified);}
.clew-panel-scrim {position:absolute;inset:0;background:#0d142244;z-index:5;border:0;cursor:pointer;}
.clew-workbench-body[data-overlay=true] .clew-side {position:absolute;top:0;z-index:6;background:var(--clew-bg-surface);box-shadow:0 6px 18px #0002;}
.clew-side-left {left:0;}
.clew-side-right {right:0;}
.clew-workbench-body[data-overlay=true] .clew-center-pane {min-width:0;}
.clew-appearance .clew-menu-items strong {display:block;padding:6px 10px;font-size:11px;color:var(--clew-text-secondary);}
.clew-appearance .clew-menu-items button {display:grid;grid-template-columns:44px 1fr 14px;gap:10px;text-align:left;}
.clew-swatch {display:flex;align-items:center;justify-content:center;gap:3px;border:1px solid var(--clew-border-strong);height:23px;border-radius:5px;background:linear-gradient(100deg,#fbf8ee 50%,#252e40 50%);}
.clew-swatch i {height:7px;width:7px;border-radius:50%;}
.clew-root :focus-visible {outline:2px solid var(--clew-accent-verified);outline-offset:-2px;}
@container(max-width:1060px){.clew-topbar .clew-goal-form{order:3;flex-basis:100%;}}
@container(max-width:760px){.clew-topbar-right{width:100%;justify-content:space-between;}.clew-topbar .clew-menu-items{right:auto;left:0;}.clew-topbar .clew-appearance .clew-menu-items{left:auto;right:0;}.clew-topbar:not(:has(.clew-goal-form)) .clew-appearance .clew-menu-items{right:auto;left:0;}}
@container(max-width:420px){.clew-topbar-right .clew-text-btn,.clew-toolbar-menu summary{padding:5px 3px;}.clew-brand-name{display:none;}.clew-panel-controls{padding:0;margin:0;}.clew-topbar-left select{max-width:32vw;}.clew-topbar-right{flex-wrap:wrap;}}
`;
