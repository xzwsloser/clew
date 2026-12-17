export const studyStyles = `
.clew-gaps{display:grid;margin-bottom:12px}.clew-gaps button{text-align:left}
.clew-component{height:100%;box-sizing:border-box;border:1px solid var(--clew-border-strong);border-radius:10px;background:var(--clew-bg-surface);padding:4px;overflow:hidden}
.clew-component[data-current=true]{border-color:var(--clew-accent-verified)}
.clew-component button{display:block;padding:0 9px;background:none;text-align:left;border:0;color:inherit;cursor:pointer;width:100%;height:45px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:14px var(--clew-font-sans);border-radius:5px}
.clew-component button:first-child{font-weight:650;font-size:16px;height:40px;border-bottom:1px solid var(--clew-border-subtle)}
.clew-component button:is(:hover,[aria-pressed=true]){background:var(--clew-bg-elevated)}
.clew-component small{display:block;overflow:hidden;text-overflow:ellipsis;font:12px var(--clew-font-code);color:var(--clew-text-secondary)}
.clew-component b,.clew-component button.clew-payload{color:var(--clew-accent-verified);font-size:13px;height:26px}

.clew-excerpt{display:block;font:14px/1.6 var(--clew-font-code);padding:6px 10px;margin:6px 0;color:var(--clew-text-primary);background:var(--clew-bg-code);white-space:pre-wrap;}
.clew-contract .clew-transfer{display:block;background:none;color:var(--clew-text-secondary);padding:5px 0 0;border:none;cursor:pointer;text-align:left;font:inherit;}
.clew-contract .clew-transfer:hover{text-decoration:underline;color:var(--clew-accent-verified);}

.clew-code-line.selected.focused .clew-line-code{box-shadow:inset 3px 0 var(--clew-accent-verified);background:color-mix(in srgb,var(--clew-accent-verified) 14%,transparent);}
.clew-study-tabs{flex-wrap:wrap;justify-content:space-between;}
.clew-study-tabs .clew-map-modes{flex-wrap:wrap;font-size:13px;}
.clew-study-tabs button:disabled{opacity:.45;cursor:default;}
.clew-study-tabs .clew-map-modes button[aria-pressed=true]{color:var(--clew-accent-verified);}
.clew-study-list,.clew-sequence{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;}
.clew-study-list{padding:16px clamp(12px,3cqw,38px);font-size:14px;line-height:1.65;overflow-wrap:anywhere;}
.clew-study-list>*{max-width:940px;margin:auto;}
.clew-study-list header small,.clew-study-stop b,.clew-study-source b{color:var(--clew-accent-verified);font-weight:600;}
.clew-study-list h2{font-size:20px;line-height:1.45;margin:4px 0 16px;}
.clew-study-list article{border-top:1px solid var(--clew-border-subtle);display:grid;grid-template-columns:clamp(106px,21%,195px) minmax(0,1fr);padding:12px 0;gap:4px 12px;}
.clew-study-list h3{margin:5px 0;font-size:14px;line-height:1.55;}
.clew-study-stop{grid-column:2;min-width:0;padding:5px 8px 9px;border-left:2px solid var(--clew-border-subtle);}
.clew-study-stop:is(:hover,[data-active=true]){border-color:var(--clew-accent-verified);background:color-mix(in srgb,var(--clew-accent-verified) 5%,transparent);}
.clew-study-stop button{background:none;border:none;padding:0;cursor:pointer;text-align:left;font:inherit;color:inherit;overflow-wrap:anywhere;}
.clew-study-stop>button{display:flex;gap:9px;width:100%;color:var(--clew-text-secondary);}
.clew-study-stop>button>b{flex:none;white-space:nowrap;font-family:var(--clew-font-code);}
.clew-study-stop>button>span{min-width:0;}
.clew-study-zoom .clew-map-toggle:first-child{color:var(--clew-accent-verified);font-weight:600;}
.clew-study-stop .clew-inline-code,.clew-event .clew-inline-code{white-space:normal;overflow-wrap:anywhere;}
.clew-study-stop strong{color:var(--clew-text-primary);margin-right:5px;}
.clew-study-stop>div{margin:4px 0 0 25px;display:flex;flex-wrap:wrap;gap:4px 12px;}
.clew-study-stop .clew-study-source{font:12px/1.55 var(--clew-font-code);}
.clew-study-stop button:hover strong,.clew-study-source:hover{text-decoration:underline;}
.clew-study-hint{color:var(--clew-text-secondary);font-size:12px;padding:6px 12px;line-height:1.5;}
.clew-study-zoom{display:flex;align-items:center;padding:2px 10px;}
.clew-study-zoom span{margin-right:auto;}
.clew-process-info select{max-width:100%;font:13px var(--clew-font-code);color:inherit;background:var(--clew-bg-surface);border:1px solid var(--clew-border-subtle);border-radius:5px;padding:3px;}
.clew-actors,.clew-event{display:flex;position:relative;}
.clew-actors{position:sticky;top:0;z-index:1;background:var(--clew-bg-code);}
.clew-actors strong,.clew-event i{flex:1;min-width:0;text-align:center;}
.clew-actors strong{padding:9px 5px;border:1px solid var(--clew-border-subtle);background:var(--clew-bg-surface);font-size:13px;overflow-wrap:anywhere;}
.clew-event{min-height:82px;}
.clew-event i::before{content:'';display:block;height:100%;width:0;border-left:1px dashed var(--clew-border-strong);margin:auto;}
.clew-event button{background:transparent;position:absolute;inset-block:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--clew-text-primary);font-family:inherit;border:0;cursor:pointer;padding:0;}
.clew-event button:is(:hover,[aria-pressed=true]){color:var(--clew-accent-verified);}
.clew-event span{background:var(--clew-bg-code);font-size:13px;line-height:1.45;max-height:57px;overflow:auto;overflow-wrap:anywhere;padding:0 4px;}
.clew-event b{color:var(--clew-accent-verified);font-size:16px;}
.clew-event b[data-back]{width:100%;border-top:2px solid;text-align:right;line-height:0;padding-top:0;font-size:12px;margin-top:9px;}
.clew-event b[data-back=true]{text-align:left;}
.clew-process small{display:block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
@container(max-width:540px){.clew-study-list article{display:block;}.clew-study-list h3{margin:0 0 6px;}}
`;
