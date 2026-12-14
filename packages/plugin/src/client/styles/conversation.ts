export const conversationStyles = `
.clew-discussion-head,.clew-compose-context,.clew-md-tools,.clew-discussion-head button{display:flex;align-items:center;gap:5px}
.clew-discussion-head{justify-content:space-between;padding:0 3px 7px;min-height:30px;flex:none;border-bottom:1px solid var(--clew-border-subtle);font-size:13px}
.clew-discussion-head button,.clew-prompt,.clew-compose-context button,.clew-md-tools button,.clew-notice{background:transparent;border:0;color:var(--clew-text-secondary);cursor:pointer;font:inherit;border-radius:5px;padding:4px 6px}
.clew-discussion-head b{background:var(--clew-accent-verified);color:var(--clew-bg-surface);padding:1px 5px;font-size:11px;border-radius:10px}
.clew-inbox{overflow:auto;flex:none;max-height:45%;padding:8px;background:var(--clew-bg-surface);font-size:13px;border-bottom:1px solid var(--clew-border-strong);line-height:1.6}
.clew-inbox .clew-btn-row{flex-wrap:wrap;justify-content:space-between}
.clew-notice{display:block;text-align:left;width:100%;margin-top:6px;border-top:1px solid var(--clew-border-subtle);padding:7px 4px}
.clew-notice time{font-size:11px;margin-left:6px}
.clew-notice[data-read=false] strong,.clew-chat-byline{color:var(--clew-accent-verified)}
.clew-notice span,.clew-compose-context span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.clew-qa-scroll{position:relative;overscroll-behavior:contain;scrollbar-width:thin;overflow-anchor:none}
.clew-qa-intro{margin:clamp(10px,7vh,80px) 3px 8px;font-size:14px}
.clew-qa-intro strong{display:block;font-size:19px;color:var(--clew-text-primary);font-weight:650;letter-spacing:-.4px;margin-bottom:10px}
.clew-qa-intro .clew-prompt{display:flex;width:100%;align-items:center;justify-content:space-between;text-align:left;padding:9px 11px;gap:6px;border:1px solid var(--clew-border-subtle);background:var(--clew-bg-surface);color:var(--clew-text-primary);margin:8px 0;border-radius:9px}
.clew-prompt span{color:var(--clew-accent-verified)}
.clew-qa-intro small{display:block;margin-top:15px;line-height:1.6}
.clew-root .clew-question{padding:10px 13px;margin:18px 0 16px auto;max-width:95%;border-radius:14px 14px 3px 14px;line-height:1.55}
.clew-past{padding:2px 2px 16px;border-bottom:1px solid var(--clew-border-subtle)}
.clew-chat-byline,.clew-qa-pane .clew-analysis-mode{display:flex;gap:6px;align-items:center;flex-wrap:wrap;overflow-wrap:anywhere;color:var(--clew-accent-verified);font-size:12px;font-weight:600;line-height:1.6;margin:0 0 8px}
.clew-chat-details{margin-top:10px;overflow-wrap:anywhere;font-size:12px;color:var(--clew-text-secondary);line-height:1.6}
.clew-chat-details summary{cursor:pointer;width:fit-content}
.clew-root .clew-composer{padding:10px 11px;gap:6px;border-radius:14px;box-shadow:0 2px 5px #00000008;margin:9px 1px 2px;max-height:58%;overflow:auto}
.clew-root .clew-composer:focus-within{box-shadow:0 0 0 2px color-mix(in srgb,var(--clew-accent-verified) 12%,transparent)}
.clew-compose-context{font-size:12px;gap:2px;color:var(--clew-text-secondary)}
.clew-compose-context span{padding:4px 7px;direction:rtl;text-align:left;background:var(--clew-bg-elevated);border-radius:5px}
.clew-compose-context button{font-size:16px;flex-shrink:0;line-height:1}
.clew-compose-context button:last-child{margin-left:auto}
.clew-root .clew-composer .clew-textarea{background:transparent;resize:none;outline:none;border:0;box-shadow:none;font:inherit;font-size:var(--clew-reading-size);line-height:1.6;min-height:65px;max-height:23vh;padding:3px;width:100%;box-sizing:border-box;flex:none}
.clew-root .clew-composer[data-expanded=true] .clew-textarea{max-height:36vh}
.clew-keyhint{color:var(--clew-text-secondary);font-size:11px;padding:0 2px}
.clew-root .clew-composer-controls .clew-btn-primary{width:32px;height:32px;flex:none;display:grid;place-items:center;padding:0;border-radius:50%}
.clew-composer-controls select{max-width:100%;text-overflow:ellipsis}
.clew-markdown{font-size:var(--clew-reading-size);line-height:1.7;overflow-wrap:anywhere;white-space:normal;min-width:0;text-align:left;color:var(--clew-text-primary);margin:10px 0}
.clew-markdown :is(h1,h2,h3,h4,h5,h6){font-size:1.08em;font-weight:650;line-height:1.45;margin:1em 0 .35em}
.clew-markdown h1{font-size:1.28em}
.clew-markdown :is(p,ul,ol,pre,blockquote){margin:.6em 0}
.clew-markdown :is(ul,ol){padding-left:1.4em}
.clew-markdown li+li{margin-top:.35em}
.clew-markdown li::marker,.clew-markdown a{color:var(--clew-accent-verified)}
.clew-markdown li.task-list-item{list-style:none;margin-left:-1.35em}
.clew-markdown blockquote{padding:1px 10px;color:var(--clew-text-secondary);border-left:3px solid var(--clew-accent-verified)}
.clew-markdown code{font: .91em/1.55 var(--clew-font-code);background:var(--clew-bg-elevated);border-radius:4px;padding:1px 3px}
.clew-root .clew-markdown pre{white-space:pre;overflow:auto;max-height:320px;background:var(--clew-bg-code);padding:11px;border-radius:8px;border:1px solid var(--clew-border-subtle)}
.clew-markdown pre code{padding:0;background:none}
.clew-table-clip{overflow-x:auto}
.clew-markdown table{border-collapse:collapse;font-size:.92em}
.clew-markdown :is(td,th){padding:5px 8px;border:1px solid var(--clew-border-strong);min-width:55px}
.clew-md-editor{overflow:hidden;border:1px solid var(--clew-border-strong);border-radius:9px;margin:5px 0;min-width:0}
.clew-md-tools{background:var(--clew-bg-elevated);gap:1px;font-size:13px;flex-wrap:wrap;padding:3px}
.clew-md-tools button{padding:4px;min-width:23px}
.clew-md-tools button:first-child{font-weight:700}
.clew-md-tools button:last-child{margin-left:auto;color:var(--clew-accent-verified)}
.clew-root .clew-md-editor textarea{display:block;border:0;background:var(--clew-bg-surface);line-height:1.6;font-family:var(--clew-font-code);min-height:150px;resize:vertical}
.clew-md-preview{padding:0 10px;min-height:140px;max-height:45vh;overflow:auto}
.clew-ann-pane .clew-reply-form{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-items:end}
.clew-ann-pane .clew-reply-form textarea{min-height:48px;resize:vertical}
.clew-root :is(.clew-notice,.clew-prompt,.clew-discussion-head button,.clew-md-tools button,.clew-compose-context button):hover{background:var(--clew-bg-elevated);color:var(--clew-accent-verified)}

.clew-root dialog.clew-compose-modal{margin:auto;inset:0;position:fixed;box-sizing:border-box;padding:0;border:0;background:var(--clew-bg-surface);color:var(--clew-text-primary);border-radius:16px;width:min(720px,92vw);max-height:90vh;box-shadow:0 20px 80px #0003}
.clew-compose-modal::backdrop{background:#12151b66}
.clew-root dialog.clew-compose-modal .clew-composer{max-height:none;margin:0;padding:20px;box-shadow:none}
.clew-root dialog.clew-compose-modal .clew-textarea{font-size:max(16px,var(--clew-reading-size));max-height:55vh;min-height:120px;padding:10px 4px;resize:vertical}
.clew-compose-modal .clew-composer-controls .clew-btn-row{max-width:340px;margin-right:auto}

.clew-root dialog.clew-wide-note{margin:auto;inset:0;position:fixed;padding:0;border:1px solid var(--clew-border-subtle);background:var(--clew-bg-surface);color:var(--clew-text-primary);border-radius:14px;width:min(1060px,94vw);max-height:92vh;box-shadow:0 20px 80px #0003}
.clew-wide-note::backdrop{background:#12151b66}
.clew-wide-note .clew-md-editor{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto minmax(0,1fr);height:68vh;margin:0;border:0;border-radius:0}
.clew-wide-note .clew-md-tools{grid-column:1/-1;gap:7px;padding:9px 16px}
.clew-wide-note .clew-md-tools span{margin-left:auto;color:var(--clew-text-secondary)}
.clew-root .clew-wide-note .clew-md-editor textarea{margin:0;resize:none;border:0;border-radius:0;box-sizing:border-box;width:100%;height:100%;max-height:none;padding:20px;outline-offset:-2px;line-height:1.75;font-size:15px;min-width:0;background:var(--clew-bg-code)}
.clew-live-preview{padding:10px 24px;border-left:1px solid var(--clew-border-subtle);overflow:auto;min-width:0}
.clew-wide-note footer{display:flex;gap:10px;align-items:center;border-top:1px solid var(--clew-border-subtle);padding:12px 18px;font-size:12px;color:var(--clew-text-secondary)}
.clew-wide-note footer span{margin-right:auto}
.clew-md-tools button[data-testid=clew-md-preview]{margin-left:auto;color:var(--clew-accent-verified)}
.clew-md-tools button[data-testid=clew-note-expand]{margin-left:0}
@media(max-width:650px){.clew-wide-note .clew-md-editor{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) minmax(0,1fr)}.clew-live-preview{border-top:1px solid var(--clew-border-strong)}}
`;
