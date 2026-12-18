export const closeReadingStyles = `
.clew-resume-study,.clew-close-reading button:not(.clew-btn,.clew-btn-xs){background:none;border:none;color:inherit;cursor:pointer;font:inherit;text-align:left;overflow-wrap:anywhere}
.clew-resume-study{display:flex;gap:12px;padding:10px 16px;align-items:center;border-bottom:1px solid var(--clew-border-subtle);background:var(--clew-bg-surface);font-size:14px}
.clew-resume-study span{white-space:nowrap;text-overflow:ellipsis;overflow:hidden;flex:1}
.clew-resume-study strong,.clew-close-reading b,.clew-close-actions strong{color:var(--clew-accent-verified)}
.clew-close-reading{display:grid;grid-template-columns:clamp(180px,27%,280px) minmax(0,1fr);flex:1;min-height:0;overflow:hidden;line-height:1.6;font-size:14px;overflow-wrap:anywhere;--line:1px solid var(--clew-border-subtle)}
.clew-close-reading nav{background:var(--clew-bg-surface);border-right:var(--line);overflow:auto;padding:14px 10px}
.clew-close-reading progress{width:100%;display:block;height:6px;margin:6px 0 16px;accent-color:var(--clew-accent-verified)}
.clew-close-reading nav button,.clew-close-link{display:flex;width:100%;align-items:baseline;padding:9px;gap:10px}
.clew-close-reading nav button span,.clew-close-link span:first-of-type{flex:1}
.clew-close-reading nav button[aria-current=step],.clew-close-actions button[aria-pressed=true]{background:color-mix(in srgb,var(--clew-accent-verified) 11%,transparent);box-shadow:inset 3px 0 var(--clew-accent-verified)}
.clew-close-reading button:hover,.clew-resume-study:hover{background:var(--clew-bg-elevated)}
.clew-close-reading small,.clew-close-reading summary{font-size:12px;color:var(--clew-text-secondary)}
.clew-close-reading article{overflow:auto;padding:18px clamp(14px,3cqw,36px);width:100%;max-width:900px;margin-inline:auto}
.clew-close-reading h2{font-size:21px;line-height:1.35;margin:4px 0}
.clew-close-reading h3{font-size:14px;margin:16px 0 6px}
.clew-close-reading [role=alert]{color:var(--clew-accent-inferred)}
.clew-close-place,.clew-close-actions{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-block:9px}
.clew-close-place .clew-study-source{flex:1;min-width:120px;padding:0}
.clew-close-place .clew-study-source:not(.clew-btn,.clew-btn-xs){font:12px/1.6 var(--clew-font-code);color:var(--clew-accent-verified)}
.clew-close-reading .clew-close-link:not(.clew-btn,.clew-btn-xs){border-top:var(--line);font-size:13px}
.clew-close-link span:last-child{max-width:42%}
.clew-close-reading summary{cursor:pointer;padding-block:10px;border-top:var(--line)}
.clew-close-code{overflow:auto;background:var(--clew-bg-code);padding-block:7px;border:var(--line);border-radius:6px}
.clew-close-code button{display:flex;min-width:100%;width:max-content;align-items:baseline;gap:12px;padding:0 12px}
.clew-close-code code,.clew-close-code i{white-space:pre;font:13px/1.8 var(--clew-font-code);tab-size:4}
.clew-close-code i{color:var(--clew-text-secondary);min-width:4ch;text-align:right}
.clew-close-code button[data-current=true]{background:color-mix(in srgb,var(--clew-accent-primary) 11%,transparent);box-shadow:inset 3px 0 var(--clew-accent-primary)}
.clew-study-tabs .clew-map-modes{overflow:auto;min-width:0}
@container(max-width:670px){
 .clew-close-reading{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}
 .clew-close-reading nav{display:flex;align-items:center;overflow:auto;white-space:nowrap;border-bottom:var(--line);padding:4px;font-size:12px}
 .clew-close-reading nav progress{display:none}
 .clew-close-reading article{padding-top:10px}
}
`;
