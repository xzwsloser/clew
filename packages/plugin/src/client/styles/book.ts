export const bookStyles = `
.clew-book{width:96%;height:94%;max-width:1640px;max-height:95vh;position:fixed;margin:auto;inset:0;background:var(--clew-bg-surface);border:1px solid var(--clew-border-strong);color:var(--clew-text-primary);padding:0;border-radius:12px;font:var(--clew-reading-size)/1.6 var(--clew-font-sans)}
.clew-book[open],.clew-book section,.clew-book aside,.clew-book-split>*{display:flex;flex-direction:column;min-height:0;min-width:0}
.clew-book::backdrop{background:rgb(20 22 26 / .48)}
.clew-book header,.clew-book nav{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 20px;border-bottom:1px solid var(--clew-border-subtle)}
.clew-book header span,.clew-book nav button:last-child{margin-left:auto;font-size:14px;color:var(--clew-text-secondary)}
.clew-pages,.clew-book-split{display:grid;grid-template-columns:minmax(160px,18%) minmax(0,1fr);min-height:0;flex:1}
.clew-book aside{padding:14px;overflow:auto;gap:6px;background:var(--clew-bg-canvas)}
.clew-book input,.clew-book aside button:not(.clew-btn),.clew-book textarea{background:transparent;border:none;color:inherit;font:inherit;padding:8px;text-align:left;overflow-wrap:anywhere;min-width:0}
.clew-book aside button:not(.clew-btn){cursor:pointer;border-radius:5px}
.clew-book aside button:is(:hover,[aria-pressed=true]){background:var(--clew-bg-surface);color:var(--clew-accent-verified)}
.clew-book section>input{font-weight:650;font-size:1.5em;padding:16px 20px 0}
.clew-book-split{grid-template-columns:1fr 1fr}
.clew-book-split>*{padding:16px 20px 0;color:var(--clew-text-secondary);font-size:13px}
.clew-book-split label{background:var(--clew-bg-code)}
.clew-book textarea,.clew-book article{flex:1;overflow:auto;resize:none;padding:10px 0;font:var(--clew-reading-size)/1.8 var(--clew-font-code);color:var(--clew-text-primary)}
.clew-book article{font-family:var(--clew-font-sans)}
.clew-source-link{cursor:pointer;border:none;color:var(--clew-accent-verified);background:var(--clew-bg-elevated);font:inherit;border-radius:4px}
.clew-source-link:hover{text-decoration:underline}
@media(max-width:860px){.clew-book-split{grid-template-columns:1fr;grid-template-rows:1fr 1fr}.clew-pages{grid-template-columns:1fr;grid-template-rows:80px 1fr}.clew-book aside{flex-direction:row}.clew-book aside>*{flex:none}}
`;
