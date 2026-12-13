export const logicStyles = `
.clew-process {width:100%;height:100%;box-sizing:border-box;text-align:left;display:flex;flex-direction:column;gap:6px;justify-content:center;background:var(--clew-bg-surface);border:1.5px solid var(--clew-border-strong);border-radius:12px;color:var(--clew-text-primary);padding:8px 9px;cursor:pointer;}
.clew-process small {color:var(--clew-text-secondary);font:13px var(--clew-font-code);}
.clew-process strong {font-size:17px;line-height:1.18;overflow-wrap:anywhere;overflow:hidden;max-height:42px;}
.clew-process:is([aria-pressed=true],:hover,:focus-visible) {border:2px solid var(--clew-accent-verified);background:color-mix(in srgb,var(--clew-accent-verified) 11%,var(--clew-bg-surface));outline:none;}
.clew-process[aria-pressed=true] small,.clew-process-info strong {color:var(--clew-accent-verified);}
.clew-process-info {font-size:13px;line-height:1.6;overflow:auto;max-height:36%;padding:9px 14px;border-top:1px solid var(--clew-border-subtle);background:var(--clew-bg-surface);overflow-wrap:anywhere;}
.clew-process-info > div {display:flex;gap:6px;flex-wrap:wrap;margin-top:5px;}
.clew-process-info button {white-space:normal;font-family:var(--clew-font-code);overflow-wrap:anywhere;}
.clew-inline-note {max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer;border:0;border-radius:5px;font:12px var(--clew-font-code);color:var(--clew-accent-verified);background:color-mix(in srgb,var(--clew-accent-verified) 10%,var(--clew-bg-surface));padding:2px 7px;margin-left:12px;user-select:none;}
.clew-question {white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0 15px auto;width:fit-content;max-width:92%;padding:9px 12px;border-radius:13px 13px 3px 13px;background:color-mix(in srgb,var(--clew-accent-verified) 12%,var(--clew-bg-surface));font-size:13px;line-height:1.55;}
.clew-live {color:var(--clew-accent-verified);display:flex;align-items:center;gap:7px;font-size:12px;}
.clew-live::before {content:'';height:7px;width:7px;border-radius:50%;background:currentColor;}
@media(prefers-reduced-motion:no-preference){.clew-live::before{animation:clew-pulse 1s ease-in-out infinite alternate;}@keyframes clew-pulse{to{opacity:.25}}}
.clew-note,.clew-note-preview {overflow-wrap:anywhere;line-height:1.6;border-radius:8px;background:var(--clew-bg-surface);padding:10px;margin:8px 0;}
.clew-note pre {white-space:pre-wrap;max-height:75px;overflow:auto;padding:6px;background:var(--clew-bg-code);font:12px var(--clew-font-code);}
.clew-note[data-ai=true],.clew-note-preview {border-left:3px solid var(--clew-accent-verified);}
.clew-note .clew-prose {white-space:pre-wrap;}
`;
