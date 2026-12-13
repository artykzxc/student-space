import { storage } from "../core/storage.js";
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
        export function paintTheme(mode) {
            const previous = document.documentElement.getAttribute("data-theme");
            const validMode = normalizeTheme(mode);
            applyAccent(validMode);
            const selector = document.getElementById("premium-theme");
            if (selector) selector.value = validMode;
            document.documentElement.setAttribute("data-theme", validMode);
            const btn = document.getElementById("theme-btn");
            if (btn) {
                btn.textContent = THEME_LABELS[validMode];
            }
            const metaTheme = document.querySelector('meta[name="theme-color"]');
            if (metaTheme) {
                metaTheme.setAttribute("content", THEME_COLORS[validMode]);
            }
            if (previous && previous !== validMode && document.body && document.body.animate && !document.hidden && !document.documentElement.hasAttribute("data-lite") && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
                const old = document.getElementById("theme-veil"); if (old) old.remove();
                const veil = document.createElement("div"); veil.id = "theme-veil"; veil.setAttribute("aria-hidden", "true"); document.body.appendChild(veil);
                const a = veil.animate([{opacity:.20, transform:"scale(.25)"},{opacity:0,transform:"scale(1.6)"}], {duration:460,easing:"ease-out"});
                a.onfinish = a.oncancel = () => veil.remove();
            }
            return validMode;
}
