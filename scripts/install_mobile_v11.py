from pathlib import Path
import hashlib

root=Path.cwd()
html=root/'index.html'
css=root/'src/styles/mobile.css'
theme=root/'src/engines/theme.js'
expected={'index.html': '4caa0861de563b7d8a890af8d4b51287cda3b6d46e9417dd2ea6172f8b8b73e3', 'src/engines/theme.js': '5680d71fc4bc5a7d37e33500204aa9c5b152649dde516a772f420fe3eeccb160', 'src/styles/design.css': 'b83184bf4f571189d8bd76d9e151b25eb9e4ed828834b9d5dc1716564250252a'}
for name,digest in expected.items():
    if hashlib.sha256((root/name).read_bytes()).hexdigest()!=digest:
        raise SystemExit('Source changed: '+name)
if css.exists(): raise SystemExit('mobile.css already exists')
h=html.read_text()
t=theme.read_text()
h=h.replace('<link rel="stylesheet" href="/src/styles/design.css">','<link rel="stylesheet" href="/src/styles/design.css">\n    <link rel="stylesheet" href="/src/styles/mobile.css">')
h=h.replace('content="#06111a"','content="#0c1426"',1).replace('name="color-scheme" content="dark"','name="color-scheme" content="dark light"')
h=h.replace('Экспортируйте данные перед заменой HTML-файла.','Экспортируйте данные для резервной копии.')
t=t.replace('Object.hasOwn(accents,key)','Object.prototype.hasOwnProperty.call(accents,key)').replace('cyberpunk:"#090714",aurora:"#06111a"','cyberpunk:"#080b16",aurora:"#0c1426"')
style=r'''/* Mobile UI/UX 2.0 — single column, all themes */
:root { --mobile-gap:12px; }
.wrap { max-width:560px; padding-top:18px; padding-bottom:calc(32px + env(safe-area-inset-bottom,0px)); }
.top { row-gap:4px; margin-bottom:16px; }
.top h1 { white-space:normal; font-size:clamp(23px,6.8vw,32px); letter-spacing:-.035em; }
.top-btns { display:flex; }
.top-btns .theme-toggle { min-height:44px; }
#sound-btn { min-width:44px; }
.seg { background:var(--card); border:1px solid var(--line); }
.seg button { font-weight:650; }
:root[data-theme] #smart-panel { padding:18px; margin:14px 0; border-radius:var(--panel-radius); }
.smart-time { font-size:clamp(34px,10vw,52px); line-height:1.1; margin:10px 0; }
#smart-name { line-height:1.35; }
.smart-sub { line-height:1.5; }
.smart-track { height:6px; }
.days { gap:5px; margin:14px 0 12px; }
.days button { min-width:0; min-height:54px; padding-inline:0; }
.days button small { font-size:11px; }
#filters { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; }
#filters button { min-height:44px; padding:6px 3px; font-size:12px; overflow-wrap:anywhere; }
#filters button:last-child { grid-column:span 2; }
.search { font-size:16px; min-height:48px; }
.day-head { gap:6px; margin:16px 0 12px; }
.card { grid-template-columns:clamp(58px,18vw,78px) minmax(0,1fr); gap:12px; padding:14px 12px; }
.card .t { font-size:clamp(18px,5vw,23px); padding-right:7px; }
.card .n { font-size:16px; text-wrap:pretty; }
.card .meta { gap:6px; }
.card .note-btn,.card .att-btn,.note-save,.note-clear,.reset-btn { min-height:44px; }
.card .note-btn { margin-left:0; }
.note-editor select,.note-editor textarea,.utility-details select,.st-select { font-size:16px; min-height:44px; }
.utility-details summary,.student-tools summary { padding:10px 0; }
.utility-details label { margin:14px 0; }
.utility-details input[type=range] { max-width:none; min-height:44px; }
.accent-choice { min-height:62px; overflow-wrap:anywhere; }
@media(max-width:360px) { .wrap { padding-inline:10px; } .top { column-gap:4px; } .eyebrow { padding:4px 6px; font-size:10px; } .card { gap:8px; padding:12px 9px; } .days { gap:3px; } .days button { font-size:12px; } .days button small { font-size:10px; } }
@media(hover:none) { .card:hover { transform:none; } }
html[data-compact] .card { padding:9px; gap:8px; }
html[data-lite] .card { box-shadow:none!important; }
'''
html.write_text(h);theme.write_text(t);css.write_text(style)
print('[ OK ] Mobile UI/UX 2.0 installed')
