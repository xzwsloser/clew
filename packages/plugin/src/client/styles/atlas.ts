export const atlasStyles = `
.clew-workbench-body:has(.clew-center-full:not([hidden]) .clew-atlas[data-expanded=true]) > :not(.clew-center-pane) {display:none}
.clew-center-full[hidden]{display:none}
.clew-atlas{height:100%;display:flex;flex-direction:column;container-type:inline-size;overflow:auto;--rule:1px solid var(--clew-border-subtle)}
.clew-atlas header,.atlas-tabs,.atlas-controls,.atlas-pager{display:flex;flex-wrap:wrap;gap:5px;align-items:center}
.clew-atlas header{padding:10px 14px 6px;background:var(--clew-bg-surface)}
.clew-atlas header strong{margin-right:auto;font-size:15px}
.clew-atlas button,.clew-atlas select{font:inherit;font-size:12px;color:var(--clew-text-primary);border:var(--rule);border-radius:6px;background:var(--clew-bg-surface);padding:5px 8px;cursor:pointer;max-width:100%;overflow-wrap:anywhere}
.clew-atlas button:disabled{opacity:.48;cursor:default}
.clew-atlas button:hover:enabled,.clew-atlas button[aria-pressed=true]{background:var(--clew-bg-elevated);color:var(--clew-accent-verified)}
.clew-atlas button[aria-pressed=true]{border-color:currentColor}
.atlas-coverage,.atlas-status,.atlas-caption,.clew-atlas small,.atlas-pager,.clew-atlas p{color:var(--clew-text-secondary);font-size:12px}
.atlas-coverage{border-bottom:var(--rule);padding:0 14px 9px;background:var(--clew-bg-surface)}
.atlas-coverage summary{cursor:pointer}
.atlas-coverage strong{color:var(--clew-accent-inferred)}
.atlas-body{display:grid;grid-template-columns:minmax(0,1fr) clamp(320px,30%,410px);grid-template-rows:100%;min-height:380px;flex:1}
.atlas-stage{min-height:0;display:flex;flex-direction:column}
.atlas-status,.atlas-caption{padding:8px 14px;text-align:center;overflow-wrap:anywhere}
.atlas-controls{justify-content:center;padding-bottom:12px}
.atlas-sector,.atlas-route{cursor:pointer}
.atlas-sector text{fill:var(--clew-text-primary);font:500 15px var(--clew-font-code)}
.atlas-route:hover,.atlas-sector:hover{opacity:1;filter:contrast(135%)}
.atlas-route:hover path:last-of-type,.atlas-sector:hover path:nth-child(2){stroke:var(--clew-accent-primary)}
.clew-atlas aside{min-height:0;min-width:0;display:flex;flex-direction:column;overflow:auto;overflow-wrap:anywhere;border-left:var(--rule);background:var(--clew-bg-surface)}
.atlas-nav{padding:12px;display:flex;align-items:start;flex-direction:column;gap:8px;border-bottom:var(--rule)}
.atlas-nav strong,.atlas-item strong{font:600 13px/1.5 var(--clew-font-code);overflow-wrap:anywhere}
.atlas-tabs button{padding:5px 7px}
.atlas-results{padding:8px 12px;overflow:auto;min-height:150px}
.atlas-results button.atlas-item{width:100%;text-align:left;border:none;border-bottom:var(--rule);border-radius:0;display:grid;gap:3px;padding:10px 4px}
.atlas-record{padding-bottom:8px}
.atlas-record button.atlas-item{border-bottom:none}
.atlas-record+.atlas-record{border-top:var(--rule)}
.atlas-pager{justify-content:space-between;position:sticky;top:0;background:var(--clew-bg-surface);padding-bottom:5px}
@container(max-width:760px){
 .atlas-body{grid-template-columns:100%;grid-template-rows:minmax(310px,1fr) minmax(280px,1fr);min-height:590px}
 .clew-atlas aside{border-left:none;border-top:var(--rule)}
}
`;
