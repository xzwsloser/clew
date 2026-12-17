export const readingStyles = `
.clew-root{--clew-font-code:"JetBrains Mono","Cascadia Code","Noto Sans Mono CJK SC",ui-monospace,monospace;--clew-font-sans:system-ui,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif;}
.clew-root :is(.clew-study-list,.clew-study-list h3,.clew-map-modes button,.clew-tab-btn){font-size:var(--clew-reading-size);line-height:1.65;}
.clew-quick-asks,.clew-line-form{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.clew-line-form{background:var(--clew-bg-elevated);padding:6px 10px;color:var(--clew-accent-verified)}
.clew-line-form input{flex:1;min-width:100px;font:var(--clew-reading-size)/1.6 var(--clew-font-code);border:none;background:var(--clew-bg-code);color:var(--clew-text-primary);padding:4px 8px}
.clew-code-scroll .clew-gutter-dot{height:var(--clew-row-height)}
.clew-add-line{opacity:0;position:absolute;inset:0;cursor:pointer;color:var(--clew-accent-verified);background:var(--clew-bg-surface);border:0;font-size:18px;padding:0}
.clew-code-line:hover .clew-add-line,.clew-add-line:focus-visible{opacity:1}
.clew-code-line:has(.clew-note-pin) .clew-add-line{display:none}
.clew-root .clew-quick{position:absolute;top:var(--clew-row-height);left:calc(6ch + 36px);font-size:var(--clew-reading-size);max-width:calc(100% - 120px);background:none;color:var(--clew-accent-verified);height:var(--clew-row-height)}
.clew-code-line:has(.clew-quick){align-items:flex-start}

.clew-root {--clew-ui-size:clamp(13px,calc(var(--clew-reading-size) - 1px),16px);}
.clew-root .clew-code-scroll,.clew-root .clew-compare-scroll{font-size:var(--clew-reading-size); line-height:var(--clew-row-height);}
.clew-code-scroll :is(.clew-gutter-dot,.clew-line-num){position:sticky;z-index:1;left:0;background:var(--clew-bg-code);}
.clew-code-scroll .clew-line-num{left:22px;}
.clew-code-scroll :is(.focused,.selected) .clew-line-num{color:var(--clew-accent-primary);font-weight:650;}
.clew-root .clew-line-num {font-size:var(--clew-ui-size);width:6ch;box-sizing:content-box;}
.clew-root .clew-tree-row {font-size:var(--clew-ui-size);height:calc(var(--clew-ui-size) + 15px);}
.clew-root :is(.clew-file-filter input,.clew-reader-breadcrumb,.clew-tab-label,.clew-tab-btn,.clew-btn-xs,.clew-select-xs,.clew-input-xs,.clew-ann-reply,.clew-text-btn,.clew-inline-code){font-size:13px;}
.clew-root .clew-selection-toolbar {padding:6px 9px;gap:6px;}
.clew-root .clew-selection-toolbar :is(button,summary){min-height:26px;white-space:nowrap;}
.clew-root .clew-reader-breadcrumb>span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;direction:rtl;text-align:left;}
.clew-root .clew-outline-wrap{max-width:63%;}
.clew-root .clew-outline-wrap select{min-width:0;}
.clew-root :is(.clew-qa-scroll .clew-prose,.clew-qa-form .clew-textarea,.clew-ann-pane textarea,.clew-note .clew-prose,.clew-question,.clew-process-info){font-size:var(--clew-reading-size);line-height:1.65;overflow-wrap:anywhere;}
.clew-root .clew-qa-scroll .clew-md-p{line-height:1.7;}
.clew-root .clew-size-control{display:flex;justify-content:space-between;align-items:center;padding:9px 10px;gap:15px;border-bottom:1px solid var(--clew-border-subtle);font-size:13px;}
.clew-size-control select {font:inherit;color:var(--clew-text-primary);background:var(--clew-bg-elevated);border:1px solid var(--clew-border-strong);padding:4px;border-radius:5px;}
.clew-root .clew-resume{display:grid;text-align:left;gap:6px;background:var(--clew-bg-surface);color:var(--clew-text-primary);padding:16px 20px;max-width:90%;margin:10px 0 18px;border-radius:10px;border:1px solid var(--clew-border-strong);cursor:pointer;}
.clew-root .clew-resume strong{font-size:15px;color:var(--clew-accent-verified);}
.clew-resume code{overflow-wrap:anywhere;font-size:14px;}
.clew-ann-pane fieldset{min-inline-size:0;border:0;padding:0;margin:0;}
.clew-ann-pane :is(.clew-input-sm,.clew-textarea,.clew-input-xs){width:100%;font-size:14px;padding:8px;}
.clew-ann-pane .clew-section-header{align-items:center;gap:5px;flex-wrap:wrap;}
.clew-ann-pane .clew-status-pill{font-size:12px;}
.clew-ann-pane .clew-link-row{min-width:0;flex:1;text-align:left;white-space:normal;overflow-wrap:anywhere;font:13px/1.5 var(--clew-font-code);}
.clew-ann-pane .clew-note {border:1px solid var(--clew-border-subtle);border-left:3px solid var(--clew-accent-inferred);padding:12px;margin:12px 1px;}
.clew-ann-pane .clew-note[data-ai=true]{border-left-color:var(--clew-accent-verified);}
.clew-ann-pane .clew-btn-row{flex-wrap:wrap;gap:8px;}
.clew-ann-pane .clew-btn-xs,.clew-note-tools select {min-height:28px;}
.clew-ann-pane .clew-note pre{font-size:var(--clew-ui-size);line-height:1.55;border-radius:6px;}
.clew-ann-pane .clew-reply-form{margin-top:9px;}
.clew-ann-pane form.clew-mini-card{display:grid;gap:9px;overflow-wrap:anywhere;}
.clew-note-tools{display:grid;gap:9px;margin:10px 0 14px;}
.clew-note-tools>div {display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;}
.clew-note-tools small {font-size:12px;color:var(--clew-text-secondary);}
.clew-note-tools button[aria-pressed=true]{border-color:var(--clew-accent-verified);color:var(--clew-accent-verified);background:color-mix(in srgb,var(--clew-accent-verified) 10%,transparent);}
`;
