from pathlib import Path
import hashlib,re,subprocess,tempfile
root=Path.cwd()
paths=[root/'src/legacy.js',root/'src/styles/legacy.css',root/'src/engines/audio.js',root/'index.html']
js,css,audio,html=[p.read_text() for p in paths]
def replace(s,a,b):
    if s.count(a)!=1: raise SystemExit('Unexpected source: '+a[:100])
    return s.replace(a,b)
EXPECTED=['5e984c585436637e1dd90ab5553335a96c60ee564980c1dd94b6ad6ab20604c3', '9e5d7c278a92cb5bc78a40b780545c72b3e1e00c15cd8c3d079dc0a32fb92b2b', 'a1696f77bdcbcab9565024730e1897931ed3d54e7a1b071ccd0c4309c6869c05']
for p,h in zip(paths[:3],EXPECTED):
    if hashlib.sha256(p.read_bytes()).hexdigest()!=h: raise SystemExit(f'Source changed: {p}')
engine=root/'src/engines/theme.js'
if engine.exists(): raise SystemExit('Theme engine already exists')
start=js.index('        const THEMES ='); end=js.index('        let lessonNotes',start)
js=js[:start]+'        let themeMode = "aurora";\n'+js[end:]
start=js.index('        function applyTheme(mode)'); end=js.index('\n        try {',start)
fn=js[start:end].replace('const validMode = THEMES.includes(mode) ? mode : "cyberpunk";', 'const validMode = normalizeTheme(mode);').replace('themeMode = validMode;', 'applyAccent(validMode);').replace('        }\n','        }\n',1)
fn=fn.rstrip(); fn=fn[:fn.rfind('}')]+ '    return validMode;\n}\n'
js=js[:start]+'        function applyTheme(mode) { themeMode = paintTheme(mode); }\n'+js[end:]
js='import { THEMES, normalizeTheme, paintTheme, initAccentStudio } from "./engines/theme.js";\n'+js
js=replace(js,'if (savedTheme && THEMES.includes(savedTheme)) {\n                themeMode = savedTheme;','if (savedTheme) {\n                themeMode = normalizeTheme(savedTheme);\n                if (savedTheme !== themeMode) storage.setItem("pi-theme", themeMode);')
js=replace(js,"if(THEMES.includes(p.theme)){applyTheme(p.theme);write('pi-theme',p.theme);}","if(THEMES.includes(p.theme)||p.theme==='amoled'){applyTheme(p.theme);write('pi-theme',themeMode);}")
js=replace(js," $('premium-theme').value=themeMode;"," initAccentStudio();\n $('premium-theme').value=themeMode;")
js=js.replace('curTheme() === "amoled"','curTheme() === "zenith"')
audio=replace(audio,'amoled: { type: "sine"','zenith: { type: "sine"')
css=re.sub(r':root\[data-theme="amoled"\] \{[^}]+\}', '',css,count=1)
css=css.replace('data-theme="amoled"','data-theme="zenith"')
css+='''\n/* Zenith: light academic palette */
:root[data-theme="zenith"] {
 color-scheme: light; --bg:#f1f5f9; --card:#fff; --ink:#0f172a; --mute:#475569; --line:#cbd5e1;
 --lec:#4338ca; --lecbg:#e0e7ff; --sem:#0f766e; --sembg:#ccfbf1; --oth:#92400e; --othbg:#fef3c7;
 --acc:#4f46e5; --accink:#fff; --live:#166534; --livebg:#dcfce7; --next:#1d4ed8; --nextbg:#dbeafe;
 --grid:transparent; --glow:transparent; --floral:none; --r-card:18px; --r-ctl:12px; --disp:system-ui,sans-serif;
}
:root[data-theme="zenith"] .card {box-shadow:0 3px 12px #0f172a0c;}
:root[data-theme="zenith"] .tag-cancel {color:#b91c1c;}
:root[data-theme="zenith"] .r.loc-spire {color:#6b21a8; background:#f3e8ff;}
.accent-studio {display:grid;gap:8px;margin:12px 0;}
.accent-studio select {min-height:44px;max-width:100%;}
'''
html=replace(html,'<option value="amoled">AMOLED</option>','<option value="zenith">Zenith</option>')
html=html.replace('>Киберпанк</option>','>Cyberpunk</option>').replace('>Сияние</option>','>Aurora</option>')
html=re.sub(r'(<button\b[^>]*id="theme-btn"[^>]*>).*?(</button>)',r'\1Aurora\2',html,count=1,flags=re.S)
html=html.replace('data-theme="cyberpunk"','data-theme="aurora"',1).replace('name="theme-color" content="#090714"','name="theme-color" content="#06111a"',1)
module='''import { storage } from "../core/storage.js";
export const THEMES = Object.freeze(["cyberpunk", "aurora", "zenith"]);
const THEME_LABELS = {cyberpunk:"Cyberpunk",aurora:"Aurora",zenith:"Zenith"};
const THEME_COLORS = {cyberpunk:"#090714",aurora:"#06111a",zenith:"#f1f5f9"};
export function normalizeTheme(mode) {return mode === "amoled" ? "zenith" : THEMES.includes(mode) ? mode : "aurora";}
const accents = {indigo:["#a5b4fc","#4338ca"],violet:["#c4b5fd","#6d28d9"],cyan:["#67e8f9","#0e7490"],emerald:["#6ee7b7","#047857"],rose:["#fda4af","#be123c"],amber:["#fcd34d","#92400e"],blue:["#93c5fd","#1d4ed8"],teal:["#5eead4","#0f766e"]};
function applyAccent(theme) {
 const root=document.documentElement, key=storage.getItem("pi-accent-"+theme);
 const valid=Object.hasOwn(accents,key); const light=theme==="zenith";
 for(const prop of ["--acc","--accink"]) root.style.removeProperty(prop);
 if(valid){root.style.setProperty("--acc",accents[key][light?1:0]);root.style.setProperty("--accink",light?"#ffffff":"#0f172a");}
 const select=document.getElementById("accent-select");if(select)select.value=valid?key:"default";
}
export function initAccentStudio(){
 const themeSelect=document.getElementById("premium-theme");
 const label=document.createElement("label");label.className="accent-studio";label.textContent="Акцентный цвет";
 const select=document.createElement("select");select.id="accent-select";
 for(const key of ["default",...Object.keys(accents)]){const option=document.createElement("option");option.value=key;option.textContent=key==="default"?"По умолчанию":key;select.append(option);}
 label.append(select);themeSelect.closest("label").after(label);
 select.addEventListener("change",()=>{const theme=normalizeTheme(document.documentElement.dataset.theme);storage.setItem("pi-accent-"+theme,select.value);applyAccent(theme);});
 applyAccent(normalizeTheme(document.documentElement.dataset.theme));
}
'''+fn.replace('function applyTheme(mode)','export function paintTheme(mode)')
for code in [js,audio,module]: subprocess.run(['node','--input-type=module','--check'],input=code,text=True,check=True)
for p,s in zip(paths,[js,css,audio,html]): p.write_text(s)
engine.write_text(module)
print('[ OK ] Theme Engine, Zenith, Accent Studio; run npm run build')
