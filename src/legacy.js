
        // Storage adapter: keep the current session usable even when file:// storage is blocked.
        const storage = (() => {
            const cache = new Map(); let persistent = true;
            try { const k = 'pi-storage-probe'; window.localStorage.setItem(k,'1'); window.localStorage.removeItem(k); } catch (_) { persistent = false; }
            return { get persistent(){return persistent;}, getItem(k){if(cache.has(k))return cache.get(k);try{return window.localStorage.getItem(k);}catch(_){persistent=false;return null;}}, setItem(k,v){cache.set(k,String(v));try{window.localStorage.setItem(k,String(v));}catch(_){persistent=false;} const status=document.getElementById('storage-status');if(status)status.textContent=persistent?'Хранилище доступно. Экспортируйте данные перед заменой файла.':'Хранилище недоступно: изменения сохраняются только до закрытия файла. Используйте экспорт.'; } };
        })();
        const S = {
            A: "Алгоритмы и структуры данных",
            G: "География",
            ST: "Стохастическое моделирование в системах управления",
            IB: "Информационная безопасность",
            SO: "Социология",
            TI: "Теория информации",
            AV: "Архитектура вычислительных систем",
            AY: "Алгоритмические языки и программирование",
            DG: "Digital & AI технологии в ПД",
            IY: "Иностранный язык"
        };

        const T = {
            ch: "Чолпонкулов Э.К.",
            ke: "Кельгенбаева К.А.",
            ta: "Талантбеков А.",
            zh: "Жээналиева Н.Э.",
            ak: "Акчокоев А.А.",
            ba: "Баракова Ж.Т.",
            so: "Советбеков А.С.",
            is: "Исмаилова Г.С."
        };

        const K = {
            л: "лекция",
            с: "семинар",
            я: "занятие"
        };

        const DN = ["", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"];
        const DS = ["", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

        const RAW = `1 13 0 A л ch 403
1 14 0 A л ch 303
1 18 0 ST л ta 302
2 13 0 IB л zh 302
2 14 0 SO л ak 302
2 16 0 TI л ba 302
2 18 0 ST л ta 405
3 13 0 G л ke 302
3 17 0 IB л zh 303
3 18 0 AV л ch 303
4 15 0 AY л ba 405
4 16 0 AY л ba 405
5 13 0 AY с ba БЛЗ
5 14 0 AY л ba 302
5 17 0 AV л ch 302
6 12 0 DG л so 100
6 13 0 DG л so БЛЗ
1 15 1 G с ke 16 БИК
1 16 1 A с ch 107кк
1 17 1 A с ch 108кк
2 15 1 TI с ba 108кк
2 17 1 ST с ta 107кк
3 14 1 IB с zh 108кк
3 16 1 IB с zh 108кк
4 13 1 SO с ak 208 шпиль
4 14 1 AY с ba 108кк
4 17 1 AY с ba 108кк
5 15 1 AY с ba 108кк
5 16 1 AV с ch 108кк
6 14 1 DG с so 303
6 15 1 IY я is 108кк
6 16 1 IY я is 107кк
1 15 2 A с ch 107кк
1 16 2 G л ke 324
1 17 2 ST с ta 102кк
2 15 2 IB с zh 107кк
2 17 2 TI с ba 108кк
3 15 2 IB с zh 108кк
3 16 2 DG с so 313
4 13 2 IY я is 313
4 14 2 SO с ak 208 шпиль
4 17 2 A с ch 107кк
5 15 2 AV с ch 107кк
5 16 2 AY с ba 107кк
6 14 2 IY я is 2 шпиль`;

        const E = RAW.split("\n").map((line) => {
            const parts = line.split(" ");
            return {
                d: +parts[0],
                h: +parts[1],
                g: +parts[2],
                s: parts[3],
                k: parts[4],
                t: parts[5],
                r: parts.slice(6).join(" ")
            };
        });

        let g = 1;

        let subjectStatsSignature = '';
        function paintSubjectStats(){
            const out=document.getElementById('ss-rows'); if(!out)return;
            const now=new Date(), counts=new Map(); let total=0,done=0,cancelled=0;
            for(let d=1;d<=6;d++) for(const it of blocks(g,d,'all','')){
                const a=counts.get(it.s)||{n:0,l:0,s:0,y:0,done:0,cancelled:0};
                const off=lessonNotes[makeLessonKey(g,d,it)]?.status==='cancelled';
                for(let h=it.b;h<=it.e;h++){
                    a.n++;total++;if(it.k==='л')a.l++;else if(it.k==='с')a.s++;else a.y++;
                    const end=dateOfDay(d);end.setHours(h,50,0,0);
                    if(off){a.cancelled++;cancelled++;}else if(now>=end){a.done++;done++;}
                } counts.set(it.s,a);
            }
            const signature=JSON.stringify([g,weekId(),[...counts]]);if(signature===subjectStatsSignature)return;
            subjectStatsSignature=signature;
            const sorted=[...counts].sort((a,b)=>S[a[0]].localeCompare(S[b[0]],'ru'));
            const duration=n=>`${Math.floor(n*50/60)} ч ${n*50%60} мин`;
            const make=(tag,cls,txt)=>{const x=document.createElement(tag);x.className=cls;if(txt!==undefined)x.textContent=txt;return x;};
            const progress=(n,max)=>{const track=make('div','ss-track ss-progress'),fill=make('span','');const pct=max?Math.round(100*n/max):0;fill.style.width=pct+'%';track.setAttribute('role','progressbar');track.setAttribute('aria-label','Завершение по расписанию');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');track.setAttribute('aria-valuenow',String(pct));track.append(fill);return track;};
            document.getElementById('ss-total').textContent=`ПИоч-${g}-25 · ${sorted.length} дисциплин`;
            const fragment=document.createDocumentFragment(), summary=make('div','ss-week');
            const range=dateOfDay(1).toLocaleDateString('ru-RU',{day:'numeric',month:'short'})+' — '+dateOfDay(6).toLocaleDateString('ru-RU',{day:'numeric',month:'short'});
            const metrics=make("div","ss-metrics");for(const [value,label] of [[total-cancelled,"Активных"],[done,"Завершено"],[total-cancelled-done,"Осталось"]]){const tile=make("div","ss-metric");tile.append(make("strong","",String(value)),make("small","",label));metrics.append(tile);}
            summary.append(make('strong','',`Прогресс недели · ${range}`),metrics,make('div','ss-note',`Завершено ${done} из ${total-cancelled} · Осталось ${total-cancelled-done} · Отменено ${cancelled}`),progress(done,total-cancelled),make('div','ss-count',`${total-cancelled?Math.round(100*done/(total-cancelled)):0}% · Осталось ${duration(total-cancelled-done)}`));fragment.append(summary);
            for(const [key,a] of sorted){const active=a.n-a.cancelled,left=active-a.done;const row=make('div','ss-row'),top=make('div','ss-top');row.dataset.complete=String(active>0&&left===0);top.append(make('span','ss-name',S[key]),make('span','ss-count',`${a.done}/${active} сл.`));row.append(top,make('div','ss-note',`Завершено: ${a.done} · Осталось: ${left}${a.cancelled?' · Отменено: '+a.cancelled:''}`),progress(a.done,active),make('div','ss-count',active?`${Math.round(100*a.done/active)}% · ${left? 'Осталось '+duration(left):'Неделя завершена ✓'}`:'Все слоты отменены'));fragment.append(row);}
            out.replaceChildren(fragment);
        }

        let kindFilter = "all";
        let query = "";
        let openLessonKey = null;
        let initialRenderDone = false;

        /* 0 = воскресенье: пар нет, «сегодня» и «сейчас» не подсвечиваем */
        function getTodayIndex() {
            return new Date().getDay();
        }

        const MONTHS = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];

        /* Понедельник «учебной» недели: в воскресенье уже показываем следующую неделю */
        function weekMonday() {
            const d = new Date();
            d.setHours(0, 0, 0, 0);
            const dow = d.getDay();
            d.setDate(d.getDate() + (dow === 0 ? 1 : 1 - dow));
            return d;
        }

        function dateOfDay(i) {
            const d = weekMonday();
            d.setDate(d.getDate() + i - 1);
            return d;
        }

        function weekId() {
            const m = weekMonday();
            return `${m.getFullYear()}-${m.getMonth() + 1}-${m.getDate()}`;
        }

        /* Отметки и ДЗ теперь привязаны к неделе; старые записи (3-4 недели) чистим */
        function migrateKeys(obj, keepLegacy) {
            const out = {};
            const cur = weekId();
            const limit = weekMonday();
            limit.setDate(limit.getDate() - 28);
            Object.keys(obj).forEach((k) => {
                if (k.indexOf("|") === -1) {
                    if (keepLegacy) out[cur + "|" + k] = obj[k];
                    return;
                }
                const p = k.split("|")[0].split("-").map(Number);
                const dt = new Date(p[0], p[1] - 1, p[2]);
                if (!isNaN(dt.getTime()) ) out[k] = obj[k];
            });
            return out;
        }

        const today = getTodayIndex();
        let day = today === 0 ? 1 : today;

        const THEMES = ["cyberpunk", "aurora", "amoled"];
        const THEME_LABELS = {
            cyberpunk: "Киберпанк",

            aurora: "Сияние",

            amoled: "AMOLED",


        };
        const THEME_COLORS = {
            cyberpunk: "#090714",

            aurora: "#06111a",

            amoled: "#000000",


        };
        let themeMode = "cyberpunk";
        let lessonNotes = {};
        let attendedLessons = {};

        function makeLessonKey(gr, d, item) {
            return `${weekId()}|${gr}-${d}-${item.b}-${item.s}`;
        }

        function loadNotes() {
            try {
                const raw = storage.getItem("pi-lesson-notes");
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && typeof parsed === "object") {
                        lessonNotes = migrateKeys(parsed, true);
                    }
                }
            } catch (_) {}
        }

        function saveNotes() {
            try {
                storage.setItem("pi-lesson-notes", JSON.stringify(lessonNotes));
            } catch (_) {}
        }

        function loadAttended() {
            try {
                const raw = storage.getItem("pi-attended-lessons");
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && typeof parsed === "object") {
                        attendedLessons = migrateKeys(parsed, false);
                    }
                }
            } catch (_) {}
        }

        function saveAttended() {
            try {
                storage.setItem("pi-attended-lessons", JSON.stringify(attendedLessons));
            } catch (_) {}
        }

        function applyTheme(mode) {
            const previous = document.documentElement.getAttribute("data-theme");
            const validMode = THEMES.includes(mode) ? mode : "cyberpunk";
            themeMode = validMode;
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
        }

        try {
            const savedGroup = storage.getItem("pi-group");
            if (savedGroup === "1" || savedGroup === "2") {
                g = +savedGroup;
            }
            const savedTheme = storage.getItem("pi-theme");
            if (savedTheme && THEMES.includes(savedTheme)) {
                themeMode = savedTheme;
            }
        } catch (_) {}

        loadNotes();
        loadAttended();
        applyTheme(themeMode);

        const weeklyBlockCache = new Map();
        function blocks(gr, d, filter, searchText) {
            const cacheKey = filter === "all" && !searchText.trim() ? `${gr}:${d}` : null;
            if (cacheKey && weeklyBlockCache.has(cacheKey)) return weeklyBlockCache.get(cacheKey);
            const q = searchText.trim().toLowerCase();
            const filtered = E
                .filter((item) => {
                    const matchDayAndGroup = item.d === d && (item.g === 0 || item.g === gr);
                    const matchKind = filter === "all" || item.k === filter;
                    if (!matchDayAndGroup || !matchKind) {
                        return false;
                    }
                    if (!q) {
                        return true;
                    }
                    const subj = (S[item.s] || "").toLowerCase();
                    const teacher = (T[item.t] || "").toLowerCase();
                    const room = (item.r || "").toLowerCase();
                    const kindName = (K[item.k] || "").toLowerCase();
                    return subj.includes(q) || teacher.includes(q) || room.includes(q) || kindName.includes(q);
                })
                .sort((a, b) => a.h - b.h);

            const out = [];
            for (const item of filtered) {
                const last = out[out.length - 1];
                if (last && last.s === item.s && last.k === item.k && last.t === item.t && last.e + 1 === item.h) {
                    last.e = item.h;
                    if (!last.r.includes(item.r)) {
                        last.r.push(item.r);
                    }
                } else {
                    out.push({
                        s: item.s,
                        k: item.k,
                        t: item.t,
                        b: item.h,
                        e: item.h,
                        r: [item.r]
                    });
                }
            }
            if (cacheKey) weeklyBlockCache.set(cacheKey, out);
            return out;
        }

        function formatWait(mins) {
            if (mins < 60) {
                return `через ${mins} мин`;
            }
            const h = Math.floor(mins / 60);
            const m = mins % 60;
            return m ? `через ${h} ч ${m} мин` : `через ${h} ч`;
        }

        function getCardState(item, currentDay) {
            if (currentDay !== getTodayIndex()) {
                const end = dateOfDay(currentDay); end.setHours(item.e,50,0,0); return { state: end <= new Date() ? "past" : "", leftMins: 0, waitMins: 0 };
            }
            const cur = new Date();
            const minsNow = cur.getHours() * 60 + cur.getMinutes();
            const startMins = item.b * 60;
            const endMins = item.e * 60 + 50;

            if (minsNow >= startMins && minsNow < endMins) {
                if (cur.getMinutes() >= 50) return {state:"upcoming",leftMins:0,waitMins:60-cur.getMinutes()};
                return { state: "live", leftMins: Math.max(0, endMins - minsNow), waitMins: 0 };
            }
            if (minsNow >= endMins) {
                return { state: "past", leftMins: 0, waitMins: 0 };
            }
            return { state: "upcoming", leftMins: 0, waitMins: Math.max(0, startMins - minsNow) };
        }

        function escapeHtml(str) {
            return String(str || "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;");
        }

        function getRoomClass(rooms) {
            const joined = rooms.join(" ").toLowerCase();
            if (joined.includes("кк")) return " loc-kk";
            if (joined.includes("блз")) return " loc-blz";
            if (joined.includes("бик")) return " loc-bik";
            if (joined.includes("шпиль")) return " loc-spire";
            return "";
        }

        function updateSummaryOnly(list) {
            const summaryEl = document.getElementById("summary");
            const footerDoneEl = document.getElementById("footer-done");
            if (!summaryEl) return;

            let liveBlock = null;
            let nextBlock = null;
            let attendedCount = 0;

            for (const item of list) {
                const key = makeLessonKey(g, day, item);
                if (lessonNotes[key]?.status !== "cancelled" && getCardState(item, day).state === "past") {
                    attendedCount++;
                }
                const isCancelled = lessonNotes[key]?.status === "cancelled";
                if (isCancelled) continue;
                const st = getCardState(item, day);
                if (st.state === "live" && !liveBlock) {
                    liveBlock = { item, info: st };
                } else if (st.state === "upcoming" && !nextBlock) {
                    nextBlock = { item, info: st };
                }
            }

            const donePart = attendedCount ? ` · пройдено ${attendedCount}/${list.length}` : "";
            summaryEl.className = "day-summary";
            if (liveBlock) {
                summaryEl.classList.add("is-live");
                summaryEl.textContent = `Сейчас · осталось ${liveBlock.info.leftMins} мин${donePart}`;
            } else if (nextBlock) {
                summaryEl.classList.add("is-next");
                summaryEl.textContent = `Далее в ${nextBlock.item.b}:00 · ${formatWait(nextBlock.info.waitMins)}${donePart}`;
            } else if (list.length && day === getTodayIndex() && list.every((it) => getCardState(it, day).state === "past")) {
                const tmr = day < 6 ? blocks(g, day + 1, "all", "") : [];
                summaryEl.textContent = tmr.length
                    ? `Пары закончились · завтра с ${tmr[0].b}:00${donePart}`
                    : `Пары закончились${donePart}`;
            } else {
                summaryEl.textContent = list.length ? `Блоков: ${list.length}${donePart}` : "";
            }

            if (footerDoneEl) {
                footerDoneEl.textContent = `Пройдено за день: ${attendedCount} из ${list.length}`;
            }
        }

        function updateDayButtons(activeToday) {
            const daysEl = document.getElementById("days");
            if (!daysEl) return;

            if (!daysEl.children.length) {
                for (let i = 1; i <= 6; i++) {
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.dataset.d = String(i);
                    btn.textContent = DS[i];
                    btn.addEventListener("click", () => {
                        day = i;
                        openLessonKey = null;
                        render();
                    });
                    daysEl.appendChild(btn);
                }
            }

            daysEl.querySelectorAll("button").forEach((btn) => {
                const idx = +btn.dataset.d;
                btn.innerHTML = `${DS[idx]}<small>${dateOfDay(idx).getDate()}</small>`;
                btn.setAttribute("aria-pressed", String(idx === day));
                btn.classList.toggle("today", idx === activeToday);
            });
        }

        function render() {
            const statsMode = kindFilter === "stats";
            document.getElementById("subject-stats").hidden = !statsMode;
            document.getElementById("list").hidden = statsMode;
            document.querySelector(".day-head").hidden = statsMode;
            document.getElementById("search-input").hidden = statsMode;
            document.getElementById("days").hidden = statsMode;
            if (statsMode) paintSubjectStats();
            const activeToday = getTodayIndex();
            const shouldAnimateCards = !initialRenderDone;

            document.querySelectorAll("#seg button").forEach((btn) => {
                btn.setAttribute("aria-pressed", String(+btn.dataset.g === g));
            });

            document.querySelectorAll("#filters button").forEach((btn) => {
                btn.setAttribute("aria-pressed", String(btn.dataset.k === kindFilter));
            });

            updateDayButtons(activeToday);

            const dtEl = document.getElementById("dt");
            if (dtEl) {
                const dd = dateOfDay(day);
                const dayTag = day === activeToday
                    ? '<span class="dt-tag">сегодня</span>'
                    : (day === activeToday + 1 ? '<span class="dt-tag is-tomorrow">завтра</span>' : "");
                dtEl.innerHTML = `${DN[day]}<span class="dt-date">${dd.getDate()} ${MONTHS[dd.getMonth()]}</span>${dayTag}`;
            }

            if (statsMode) { initialRenderDone = true; return; }
            const list = blocks(g, day, kindFilter, query);
            updateSummaryOnly(list);

            const container = document.getElementById("list");
            if (!list.length) {
                const hasFilters = kindFilter !== "all" || query.trim() !== "";
                container.innerHTML = hasFilters
                    ? '<div class="empty"><span>По фильтру или поиску пар нет</span><button type="button" class="reset-btn" id="reset-filters-btn">Сбросить фильтр и поиск</button></div>'
                    : '<div class="empty"><span>Пар в этот день нет</span></div>';

                const resetBtn = document.getElementById("reset-filters-btn");
                if (resetBtn) {
                    resetBtn.addEventListener("click", () => {
                        kindFilter = "all";
                        query = "";
                        const searchInput = document.getElementById("search-input");
                        if (searchInput) searchInput.value = "";
                        render();
                    });
                }
                initialRenderDone = true;
                return;
            }

            let nextMarked = false;
            let html = "";
            list.forEach((item, idx) => {
                if (idx > 0 && kindFilter === "all" && !query.trim()) {
                    const gapHours = item.b - list[idx - 1].e - 1;
                    if (gapHours > 0) {
                        html += `<div class="gap">окно, ${gapHours} ч</div>`;
                    }
                }

                const key = makeLessonKey(g, day, item);
                const isDone = lessonNotes[key]?.status !== "cancelled" && getCardState(item, day).state === "past";
                const noteData = lessonNotes[key] || { status: "ok", hw: "" };
                const isCancelled = noteData.status === "cancelled";
                const hasNoteData = isCancelled || Boolean(noteData.hw && noteData.hw.trim());

                const { state, leftMins, waitMins } = getCardState(item, day);
                let extraClass = isDone ? " is-attended" : "";
                let badgeHtml = "";
                let progressHtml = "";

                if (isCancelled) {
                    extraClass += " is-cancelled";
                    badgeHtml += '<span class="tag-cancel">Пары нет</span>';
                }

                if (!isCancelled) {
                    if (state === "live") {
                        extraClass += " is-live";
                        badgeHtml += `<span class="tag-live">Идёт · ещё ${leftMins} мин</span>`;
                        const totalMins = (item.e - item.b) * 60 + 50;
                        const pct = Math.min(100, Math.max(0, Math.round((totalMins - leftMins) / totalMins * 100)));
                        progressHtml = `<div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>`;
                    } else if (state === "past") {
                        extraClass += " is-past";
                    } else if (state === "upcoming" && !nextMarked) {
                        nextMarked = true;
                        badgeHtml += `<span class="tag-next">Дальше · ${formatWait(waitMins)}</span>`;
                    }
                }

                const animStyle = shouldAnimateCards
                    ? ` style="animation-delay:${Math.min(idx * 25, 180)}ms"`
                    : ' style="animation:none"';

                html += `
                    <div class="card ${item.k}${extraClass}" data-card-key="${escapeHtml(key)}"${animStyle}>
                        <div class="t">${item.b}:00<small>до ${item.e}:50</small></div>
                        <div>
                            <div class="n">${S[item.s]}</div>
                            <div class="meta">
                                <span class="b">${K[item.k]}</span>
                                ${badgeHtml}
                                <span class="r${getRoomClass(item.r)}">ауд. ${item.r.join(", ")}</span>
                                <span class="tc">${T[item.t]}</span>
                                ${isDone ? '<span class="auto-done">✓ Прошёл</span>' : ""}
                            </div>
                            ${progressHtml}
                        </div>
                    </div>
                `;
            });

            let attendedCount = 0;
            for (const item of list) {
                if (lessonNotes[makeLessonKey(g, day, item)]?.status !== "cancelled" && getCardState(item, day).state === "past") attendedCount++;
            }

            html += `
                <button type="button" class="share-btn" id="share-btn">📋 Поделиться днём</button>
                <div class="foot-hint">Стрелки ← / → переключают день · 1–6 выбор дня · T сегодня · / поиск</div>
                <div class="foot-hint touch-only">Свайп ← / → меняет день · тап по дате возвращает на сегодня</div>
                <footer class="app-footer">
                    <span id="footer-done">Пройдено за день: ${attendedCount} из ${list.length}</span>
                    <span>Обновлено: 01.12.2026</span>
                </footer>
            `;
            container.innerHTML = html;
            initialRenderDone = true;


        }

        document.querySelectorAll("#seg button").forEach((btn) => {
            btn.addEventListener("click", () => {
                g = +btn.dataset.g;
                openLessonKey = null;
                try {
                    storage.setItem("pi-group", String(g));
                } catch (_) {}
                render();
            });
        });

        document.querySelectorAll("#filters button").forEach((btn) => {
            btn.addEventListener("click", () => {
                kindFilter = btn.dataset.k;
                render();
            });
        });

        document.getElementById("search-input").addEventListener("input", (event) => {
            query = event.target.value;
            render();
        });

        document.getElementById("theme-btn").addEventListener("click", () => {
            const nextIndex = (THEMES.indexOf(themeMode) + 1) % THEMES.length;
            const nextTheme = THEMES[nextIndex];
            applyTheme(nextTheme);
            try { storage.setItem("pi-theme", nextTheme); } catch (_) {}

        });

        document.addEventListener("keydown", (event) => {
            const tag = document.activeElement ? document.activeElement.tagName : "";
            if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
                return;
            }
            if (kindFilter === "stats") return;
            if (event.key === "ArrowLeft") {
                day = day > 1 ? day - 1 : 6;
                openLessonKey = null;
                render();
            } else if (event.key === "ArrowRight") {
                day = day < 6 ? day + 1 : 1;
                openLessonKey = null;
                render();
            }
        });



        /* ===== Звук v3: слои, фильтр, реверберация, у каждой темы свой «голос» ===== */
        const SND_KEY = "pi-sound";
        const SND_MODES = ["on", "soft", "off"];
        let soundMode = "on";
        let audioVolume = 65, hapticsEnabled = true;
        try {
            const stored = storage.getItem("pi-audio-volume");
            if (stored !== null && Number.isFinite(Number(stored))) audioVolume = Math.max(0, Math.min(100, Number(stored)));
            hapticsEnabled = storage.getItem("pi-haptics") !== "0";
        } catch (_) {}
        const audioNodes = new Set();
        const lastSfx = new Map();
        function quietAudio() { return document.hidden || soundMode === "off" || audioVolume === 0; }
        function updateAudioGain() {
            if (master && actx) master.gain.setTargetAtTime(quietAudio() ? 0 : audioVolume / 100 * 0.65, actx.currentTime, 0.015);
        }
        function trackAudio(nodes, sources) {
            const entry = {nodes, sources}; audioNodes.add(entry);
            let remaining = sources.length;
            const cleanup = () => { if (--remaining > 0) return; nodes.forEach(n => {try {n.disconnect()} catch (_) {}}); audioNodes.delete(entry); };
            sources.forEach(n => n.addEventListener("ended", cleanup, {once:true}));
        }
        function stopAudio() {
            for (const entry of audioNodes) {entry.sources.forEach(n => {try {n.stop()} catch (_) {}}); entry.nodes.forEach(n => {try {n.disconnect()} catch (_) {}});}
            audioNodes.clear();
        }
        try {
            const savedSnd = storage.getItem(SND_KEY);
            if (SND_MODES.includes(savedSnd)) soundMode = savedSnd;
        } catch (_) {}

        let actx = null;
        let master = null;
        let reverb = null;
        let noiseBuf = null;

        const VOICES = {
            cyberpunk: { type: "sawtooth", detune: 9, cutoff: 3400, q: 4, reverb: 0.12, mul: 1, vol: 0.32, attack: 0.004, ring: 1 },

            aurora: { type: "sine", detune: 6, cutoff: 2800, q: 0.7, reverb: 0.55, mul: 0.9, vol: 0.8, attack: 0.02, ring: 1.6 },

            amoled: { type: "sine", detune: 0, cutoff: 2900, q: 0.8, reverb: 0.02, mul: 0.95, vol: 0.55, attack: 0.012, ring: 1.2 },


        };

        function makeImpulse(ctx, seconds, decay) {
            const len = Math.floor(ctx.sampleRate * seconds);
            const buf = ctx.createBuffer(2, len, ctx.sampleRate);
            for (let c = 0; c < 2; c++) {
                const d = buf.getChannelData(c);
                for (let i = 0; i < len; i++) {
                    d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
                }
            }
            return buf;
        }

        function getCtx() {
            if (!actx) {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (!AC) return null;
                try {
                    actx = new AC();
                    master = actx.createGain();
                    master.gain.value = quietAudio() ? 0 : audioVolume / 100 * 0.65;
                    const comp = actx.createDynamicsCompressor();
                    comp.threshold.value = -18; comp.knee.value = 18; comp.ratio.value = 5; comp.attack.value = 0.003; comp.release.value = 0.12;
                    master.connect(comp);
                    comp.connect(actx.destination);
                    reverb = actx.createConvolver();
                    reverb.buffer = makeImpulse(actx, 1.5, 2.8);
                    const wet = actx.createGain();
                    wet.gain.value = 0.9;
                    reverb.connect(wet);
                    wet.connect(master);
                } catch (_) {
                    actx = null;
                    return null;
                }
            }
            if (actx.state === "suspended" || actx.state === "interrupted") { try { const r = actx.resume(); if (r && r.catch) r.catch(() => {}); } catch (_) {} }
            return actx;
        }

        function voice() {
            return VOICES[document.documentElement.getAttribute("data-theme")] || VOICES.cyberpunk;
        }

        function level() {
            return soundMode === "soft" ? 0.4 : 1;
        }

        function tone(freq, at, dur, vol, slideTo) {
            if (quietAudio() || audioNodes.size >= 24) return;
            const ctx = getCtx();
            if (!ctx) return;
            const v = voice();
            const t0 = ctx.currentTime + at + 0.005;
            const len = dur * v.ring;
            const f0 = freq * v.mul * (1 + (Math.random() - 0.5) * 0.012);
            const peak = (vol || 0.5) * v.vol * level();

            const env = ctx.createGain();
            env.gain.setValueAtTime(0.0001, t0);
            env.gain.exponentialRampToValueAtTime(peak, t0 + Math.min(v.attack, len * 0.35));
            env.gain.exponentialRampToValueAtTime(0.0001, t0 + len);

            const lp = ctx.createBiquadFilter();
            lp.type = "lowpass";
            lp.frequency.value = v.cutoff;
            lp.Q.value = v.q;

            env.connect(lp);
            lp.connect(master);
            const send = ctx.createGain();
            send.gain.value = v.reverb;
            lp.connect(send);
            send.connect(reverb);

            const parts = v.bell
                ? [[1, 1, 0], [2.76, 0.35, 0], [5.4, 0.15, 0]]
                : [[1, 0.6, -v.detune], [1, 0.6, v.detune]];

            const nodes = [env, lp, send], sources = [];
            parts.forEach((part) => {
                const m = part[0];
                const osc = ctx.createOscillator();
                osc.type = v.type;
                osc.frequency.setValueAtTime(f0 * m, t0);
                if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo * v.mul * m, t0 + len);
                if (part[2]) osc.detune.value = part[2];
                const g = ctx.createGain();
                g.gain.setValueAtTime(part[1], t0);
                if (m > 1) g.gain.exponentialRampToValueAtTime(0.0001, t0 + len / m);
                osc.connect(g);
                g.connect(env);
                nodes.push(osc, g); sources.push(osc);
                osc.start(t0);
                osc.stop(t0 + len + 0.05);
            });
            trackAudio(nodes, sources);
        }

        function noise(at, dur, vol, fromHz, toHz) {
            if (quietAudio() || audioNodes.size >= 24) return;
            const ctx = getCtx();
            if (!ctx) return;
            if (!noiseBuf) {
                noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
                const d = noiseBuf.getChannelData(0);
                for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
            }
            const t0 = ctx.currentTime + at + 0.005;
            const src = ctx.createBufferSource();
            src.buffer = noiseBuf;
            const bp = ctx.createBiquadFilter();
            bp.type = "bandpass";
            bp.Q.value = 1.2;
            bp.frequency.setValueAtTime(fromHz, t0);
            bp.frequency.exponentialRampToValueAtTime(toHz, t0 + dur);
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.exponentialRampToValueAtTime(vol * level(), t0 + dur * 0.3);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
            src.connect(bp);
            bp.connect(g);
            g.connect(master);
            const send = ctx.createGain();
            send.gain.value = voice().reverb;
            g.connect(send);
            send.connect(reverb);
            src.start(t0);
            src.stop(t0 + dur + 0.02);
            trackAudio([src,bp,g,send], [src]);
        }

        const PENTA = [523, 587, 659, 784, 880, 1047];

        const SFX = {
            day: (d) => {
                const f = PENTA[(((d || 1) - 1) % 6 + 6) % 6];
                tone(f, 0, 0.1, 0.55);
                tone(f * 2, 0.03, 0.07, 0.25);
                noise(0, 0.04, 0.12, 4000, 6000);
            },
            group: () => {
                tone(440, 0, 0.08, 0.55);
                tone(660, 0.07, 0.12, 0.55);
                noise(0, 0.1, 0.1, 800, 3000);
            },
            filter: () => {
                tone(600, 0, 0.06, 0.4, 480);
                noise(0, 0.03, 0.1, 3000, 5000);
            },
            done: () => {
                [660, 880, 1320, 1760].forEach((f, i) => tone(f, i * 0.07, 0.14 + i * 0.03, 0.5 - i * 0.05));
                noise(0.2, 0.25, 0.12, 5000, 9000);
            },
            undo: () => {
                tone(660, 0, 0.08, 0.5);
                tone(440, 0.07, 0.16, 0.5);
            },
            open: () => {
                noise(0, 0.16, 0.18, 500, 3500);
                tone(380, 0, 0.12, 0.45, 760);
            },
            save: () => {
                [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.18 + i * 0.04, 0.5));
            },
            clear: () => {
                noise(0, 0.18, 0.2, 3500, 400);
                tone(500, 0, 0.16, 0.45, 200);
            },
            theme: () => {
                noise(0, 0.25, 0.12, 300, 4800);
                tone(300, 0, 0.34, 0.5, 1200);
                tone(1200, 0.28, 0.2, 0.35);
            },
            win: () => {
                [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * 0.075, 0.28, 0.5));
                [523, 659, 784, 1047].forEach((f) => tone(f, 0.5, 0.6, 0.35));
                noise(0.45, 0.6, 0.15, 3000, 10000);
            },
            on: () => {
                tone(600, 0, 0.06, 0.5);
                tone(900, 0.06, 0.1, 0.5);
            },
            soft: () => tone(700, 0, 0.08, 0.5),
            focus: () => tone(900, 0, 0.03, 0.25),
            key: () => tone(1100 + Math.random() * 300, 0, 0.02, 0.15)
        };

        function sfx(name, arg) {
            try {
                if (quietAudio() || typeof SFX[name] !== "function") return;
                const now = performance.now();
                if (now - (lastSfx.get(name) ?? -Infinity) < (name === "key" ? 85 : 100)) return;
                lastSfx.set(name, now);
                SFX[name](arg);
            } catch (_) {}
        }

        function buzz(pattern) {
            try {
                if (hapticsEnabled && !document.hidden && soundMode !== "off" && navigator.vibrate) navigator.vibrate(pattern);
            } catch (_) {}
        }

        const soundBtn = document.getElementById("sound-btn");
        const SND_LABELS = { on: "🔊", soft: "🔉", off: "🔇" };
        const SND_NAMES = { on: "Звук включён", soft: "Звук тише", off: "Звук выключен" };

        function paintSound() {
            soundBtn.textContent = SND_LABELS[soundMode];
            soundBtn.setAttribute("aria-label", SND_NAMES[soundMode]);
            soundBtn.title = SND_NAMES[soundMode];
            soundBtn.setAttribute("aria-pressed", String(soundMode !== "off"));
        }
        paintSound();

        soundBtn.addEventListener("click", () => {
            soundMode = SND_MODES[(SND_MODES.indexOf(soundMode) + 1) % SND_MODES.length];
            try {
                storage.setItem(SND_KEY, soundMode);
            } catch (_) {}
            paintSound();
            stopAudio(); updateAudioGain();
            if (soundMode === "on") sfx("on");
            else if (soundMode === "soft") sfx("soft");
        });

        /* Разблокировка звука при первом касании (правило браузеров) */
        document.addEventListener("pointerdown", () => {
            if (!quietAudio()) getCtx();
        }, { passive: true });

        document.addEventListener("visibilitychange", () => {
            if (document.hidden) { stopAudio(); try { navigator.vibrate?.(0); } catch (_) {} }
            updateAudioGain();
        });
        const volumeInput = document.getElementById("premium-volume");
        const volumeLabel = document.getElementById("premium-volume-label");
        const hapticInput = document.getElementById("premium-haptics");
        volumeInput.value = audioVolume; volumeLabel.textContent = audioVolume + "%";
        hapticInput.checked = hapticsEnabled;
        volumeInput.addEventListener("input", () => {
            audioVolume = Number(volumeInput.value); volumeLabel.textContent = audioVolume + "%";
            if (!audioVolume) stopAudio(); updateAudioGain();
            try { storage.setItem("pi-audio-volume", String(audioVolume)); } catch (_) {}
        });
        volumeInput.addEventListener("change", () => sfx("soft"));
        hapticInput.addEventListener("change", () => {
            hapticsEnabled = hapticInput.checked;
            try { storage.setItem("pi-haptics", hapticsEnabled ? "1" : "0"); } catch (_) {}
            if (hapticsEnabled) buzz(10); else { try { navigator.vibrate?.(0); } catch (_) {} }
        });
        if (typeof navigator.vibrate !== "function") { hapticInput.disabled = true; document.getElementById("premium-haptic-note").textContent = "Вибрация недоступна в этом браузере"; }
        /* ===== Визуальные эффекты v2 ===== */
        const motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
        function motionOff() { return document.hidden || document.documentElement.hasAttribute("data-lite") || !!(motionQuery && motionQuery.matches); }
        function particleOff() { return motionOff() || curTheme() === "amoled"; }
        const fxLayer = document.createElement("div");
        fxLayer.className = "fx-layer";
        fxLayer.setAttribute("aria-hidden", "true");
        document.body.appendChild(fxLayer);
        function syncMotion() {
            document.documentElement.toggleAttribute("data-paused", document.hidden);
            if (particleOff()) fxLayer.replaceChildren();
            if (motionOff()) { const veil = document.getElementById("theme-veil"); if (veil) veil.remove(); }
        }
        document.addEventListener("visibilitychange", syncMotion);
        if (motionQuery && motionQuery.addEventListener) motionQuery.addEventListener("change", syncMotion);
        new MutationObserver(syncMotion).observe(document.documentElement,{attributes:true,attributeFilter:["data-lite","data-theme"]});

        function curTheme() {
            return document.documentElement.getAttribute("data-theme") || "cyberpunk";
        }

        function fxColors() {
            const cs = getComputedStyle(document.documentElement);
            return ["--acc", "--lec", "--sem", "--oth"]
                .map((n) => cs.getPropertyValue(n).trim())
                .filter(Boolean);
        }

        function ripple(x, y) {
            if (particleOff() || fxLayer.childElementCount >= 48) return;
            const size = 110;
            const r = document.createElement("div");
            r.className = "fx-ripple";
            r.style.width = r.style.height = size + "px";
            r.style.left = (x - size / 2) + "px";
            r.style.top = (y - size / 2) + "px";
            fxLayer.appendChild(r);
            setTimeout(() => r.remove(), 600);
        }

        function flash(x, y) {
            if (particleOff() || fxLayer.childElementCount >= 48) return;
            const size = Math.hypot(window.innerWidth, window.innerHeight) * 2;
            const f = document.createElement("div");
            f.className = "fx-flash";
            f.style.width = f.style.height = size + "px";
            f.style.left = (x - size / 2) + "px";
            f.style.top = (y - size / 2) + "px";
            fxLayer.appendChild(f);
            setTimeout(() => f.remove(), 850);
        }

        function ring(x, y) {
            if (particleOff() || fxLayer.childElementCount >= 48) return;
            if (!fxLayer.animate) return;
            const size = 130;
            const r = document.createElement("div");
            r.style.cssText = `position:absolute;left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;border-radius:50%;border:2px solid ${fxColors()[0] || "#fff"};`;
            fxLayer.appendChild(r);
            const a = r.animate(
                [{ transform: "scale(0.1)", opacity: 0.9 }, { transform: "scale(1)", opacity: 0 }],
                { duration: 520, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" }
            );
            a.onfinish = a.oncancel = () => r.remove();
        }

        function makeParticle(colors, i) {
            const p = document.createElement("div");
            p.className = "fx-p";
            const c = colors[i % colors.length];
            const theme = curTheme();
            const s = 4 + Math.random() * 5;
            p.style.background = c;
            if (theme === "aurora") {
                p.style.width = p.style.height = (s * 1.3) + "px";
                p.style.borderRadius = "50%";
                p.style.boxShadow = `0 0 10px ${c}`;
                p.style.opacity = "0.9";
            } else {
                p.style.width = s + "px";
                p.style.height = (Math.random() < 0.5 ? s : s * 2.2) + "px";
                p.style.borderRadius = "1px";
                p.style.boxShadow = `0 0 8px ${c}`;
            }
            fxLayer.appendChild(p);
            return p;
        }

        function burst(x, y, count, power) {
            if (particleOff() || !fxLayer.animate) return;
            count = Math.min(count, Math.max(0, ((navigator.hardwareConcurrency || 4) <= 4 ? 24 : 48) - fxLayer.childElementCount));
            const colors = fxColors();
            const lift = curTheme() === "aurora" ? -50 : 60;
            for (let i = 0; i < count; i++) {
                const p = makeParticle(colors, i);
                p.style.left = x + "px";
                p.style.top = y + "px";
                const ang = Math.random() * Math.PI * 2;
                const dist = power * 0.5 + Math.random() * power;
                const dx = Math.cos(ang) * dist;
                const dy = Math.sin(ang) * dist;
                const rot = (Math.random() - 0.5) * 720;
                const anim = p.animate([
                    { transform: "translate(0px,0px) rotate(0deg) scale(1)", opacity: 1 },
                    { transform: `translate(${dx}px,${dy}px) rotate(${rot / 2}deg) scale(1)`, opacity: 1, offset: 0.6 },
                    { transform: `translate(${dx * 1.1}px,${dy + lift}px) rotate(${rot}deg) scale(0.4)`, opacity: 0 }
                ], { duration: 600 + Math.random() * 500, easing: "cubic-bezier(.15,.7,.3,1)", fill: "forwards" });
                anim.onfinish = anim.oncancel = () => p.remove();
            }
        }

        function rain(count) {
            if (particleOff() || !fxLayer.animate) return;
            count = Math.min(count, Math.max(0, ((navigator.hardwareConcurrency || 4) <= 4 ? 24 : 48) - fxLayer.childElementCount));
            const colors = fxColors();
            const w = window.innerWidth;
            const h = window.innerHeight;
            for (let i = 0; i < count; i++) {
                const p = makeParticle(colors, i);
                p.style.left = (Math.random() * w) + "px";
                p.style.top = "-14px";
                const sway = (Math.random() - 0.5) * 120;
                const rot = (Math.random() - 0.5) * 900;
                const anim = p.animate([
                    { transform: "translate(0px,0px) rotate(0deg)", opacity: 1 },
                    { transform: `translate(${sway}px,${h + 30}px) rotate(${rot}deg)`, opacity: 1 }
                ], { duration: 1400 + Math.random() * 1000, delay: Math.random() * 450, easing: "cubic-bezier(.3,.1,.6,1)", fill: "both" });
                anim.onfinish = anim.oncancel = () => p.remove();
            }
        }

        let slideFrame = 0;
        function slideCards(mode, dir) {
            if (motionOff()) return;
            cancelAnimationFrame(slideFrame);
            slideFrame = requestAnimationFrame(() => {
                if (motionOff()) return;
                const cards = document.querySelectorAll("#list .card");
                cards.forEach((c, i) => {
                    if (!c.animate) return;
                    let from;
                    if (mode === "day") from = { opacity: 0, transform: `translateX(${dir === "prev" ? -28 : 28}px)` };
                    else if (mode === "group") from = { opacity: 0, transform: "translateY(14px) scale(0.98)" };
                    else from = { opacity: 0, transform: "scale(0.97)" };
                    c.animate([from, { opacity: 1, transform: "none" }], {
                        duration: 300,
                        delay: Math.min(i * 28, 140),
                        easing: "cubic-bezier(.22,1,.36,1)",
                        fill: "backwards"
                    });
                });
                const head = document.querySelector(".day-head");
                if (mode === "day" && head && head.animate) {
                    head.animate(
                        [{ opacity: 0, transform: `translateX(${dir === "prev" ? -16 : 16}px)` }, { transform: "none" }],
                        { duration: 260, easing: "ease-out" }
                    );
                }
            }, 0);
        }

        function titleFx() {
            const h = document.querySelector("h1");
            if (!h || !h.animate || motionOff()) return;
            if (curTheme() === "cyberpunk") {
                h.animate([
                    { transform: "translateX(0)", textShadow: "0 0 0 transparent" },
                    { transform: "translateX(-3px)", textShadow: "3px 0 #00f0ff, -3px 0 #ff2a85", offset: 0.2 },
                    { transform: "translateX(3px)", textShadow: "-3px 0 #00f0ff, 3px 0 #ff2a85", offset: 0.4 },
                    { transform: "translateX(-2px)", textShadow: "2px 0 #00f0ff, -2px 0 #ff2a85", offset: 0.6 },
                    { transform: "translateX(0)", textShadow: "0 0 0 transparent" }
                ], { duration: 380 });
            } else {
                h.animate(
                    [{ filter: "brightness(1)" }, { filter: "brightness(1.9)", offset: 0.35 }, { filter: "brightness(1)" }],
                    { duration: 600, easing: "ease-out" }
                );
            }
        }

        function popEl(sel) {
            const e = document.querySelector(sel);
            if (!e || !e.animate || motionOff()) return;
            e.style.display = e.tagName === "SPAN" ? "inline-block" : e.style.display;
            e.animate(
                [{ transform: "scale(1)" }, { transform: "scale(1.18)", offset: 0.4 }, { transform: "scale(1)" }],
                { duration: 320 }
            );
        }

        /* Рябь от касания */
        document.addEventListener("pointerdown", (event) => {
            if (motionOff()) return;
            const el = event.target.closest ? event.target.closest("button") : null;
            if (el) ripple(event.clientX, event.clientY);
        }, { passive: true });

        /* Звуки и эффекты на клики (делегирование: карточки перерисовываются) */
        document.addEventListener("click", (event) => {
            const el = event.target.closest ? event.target.closest("button") : null;
            if (!el || el.id === "sound-btn") return;
            const rc = el.getBoundingClientRect();
            const cx = rc.left + rc.width / 2;
            const cy = rc.top + rc.height / 2;

            if (el.id === "theme-btn") {
                queueMicrotask(() => sfx("theme"));
                if (!motionOff() && !document.documentElement.hasAttribute("data-lite")) titleFx();
            } else if (el.closest("#days")) {
                const nd = +el.dataset.d;
                sfx("day", nd);
                if (nd !== day) slideCards("day", nd < day ? "prev" : "next");
                popPressed("#days");
            } else if (el.closest("#seg")) {
                sfx("group");
                if (+el.dataset.g !== g) slideCards("group");
                popPressed("#seg");
            } else if (el.closest("#filters")) {
                sfx("filter");
                if (el.dataset.k !== kindFilter) slideCards("filter");
                popPressed("#filters");
            }
        }, true);

        /* Стрелки ← / →: слушаем раньше основного обработчика, чтобы знать прежний день */
        document.addEventListener("keydown", (event) => {
            const tag = document.activeElement ? document.activeElement.tagName : "";
            if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
            if (event.key === "ArrowLeft") {
                sfx("day", day > 1 ? day - 1 : 6);
                slideCards("day", "prev");
            } else if (event.key === "ArrowRight") {
                sfx("day", day < 6 ? day + 1 : 1);
                slideCards("day", "next");
            }
        }, true);

        /* Пружинка на выбранной кнопке */
        function popPressed(sel) {
            if (motionOff()) return;
            setTimeout(() => {
                const b = document.querySelector(sel + ' button[aria-pressed="true"]');
                if (!b || !b.animate) return;
                b.animate(
                    [{ transform: "scale(0.88)" }, { transform: "scale(1.08)", offset: 0.55 }, { transform: "scale(1)" }],
                    { duration: 380, easing: "cubic-bezier(.34,1.56,.64,1)" }
                );
            }, 0);
        }

        /* Живой фон: два медленных цветных свечения */
        if (!motionOff()) {
            const amb = document.createElement("div");
            amb.className = "ambient";
            amb.setAttribute("aria-hidden", "true");
            amb.innerHTML = "<i></i><i></i>";
            document.body.insertBefore(amb, document.body.firstChild);
        }

        /* Свайп влево / вправо по экрану меняет день (лента следует за пальцем) */
        (function initSwipe() {
            const listEl = document.getElementById("list");
            let sx = 0;
            let sy = 0;
            let dx = 0;
            let tracking = false;
            let locked = false;

            document.addEventListener("touchstart", (e) => {
                if (kindFilter === "stats" || e.touches.length !== 1) return;
                if (e.target.closest && e.target.closest("textarea, input, select, button, summary, #student-tools, #subject-stats")) return;
                sx = e.touches[0].clientX;
                sy = e.touches[0].clientY;
                tracking = true;
                locked = false;
                dx = 0;
            }, { passive: true });

            document.addEventListener("touchmove", (e) => {
                if (!tracking || e.touches.length !== 1) return;
                const mx = e.touches[0].clientX - sx;
                const my = e.touches[0].clientY - sy;
                if (!locked) {
                    if (Math.abs(my) > 12 && Math.abs(my) > Math.abs(mx)) {
                        tracking = false;
                        return;
                    }
                    if (Math.abs(mx) > 12 && Math.abs(mx) > Math.abs(my) * 1.2) locked = true;
                    else return;
                }
                dx = mx;
                if (!motionOff()) {
                    listEl.style.transform = `translateX(${dx * 0.35}px)`;
                    listEl.style.opacity = String(Math.max(0.55, 1 - Math.abs(dx) / 500));
                }
            }, { passive: true });

            function endSwipe() {
                if (!tracking) return;
                tracking = false;
                const moved = dx;
                const wasLocked = locked;
                locked = false;
                dx = 0;
                listEl.style.transition = "transform .25s cubic-bezier(.22,1,.36,1), opacity .25s";
                listEl.style.transform = "";
                listEl.style.opacity = "";
                setTimeout(() => { listEl.style.transition = ""; }, 270);
                if (wasLocked && Math.abs(moved) > 70) {
                    const nd = moved < 0 ? (day < 6 ? day + 1 : 1) : (day > 1 ? day - 1 : 6);
                    const btn = document.querySelector('#days button[data-d="' + nd + '"]');
                    if (btn) btn.click();
                }
            }

            document.addEventListener("touchend", endSwipe, { passive: true });
            document.addEventListener("touchcancel", () => { tracking = false; locked = false; dx = 0; listEl.style.transform = ""; listEl.style.opacity = ""; }, { passive: true });
        })();

        /* ===== Мелочи: тост, «поделиться днём», обновление при возврате в приложение ===== */
        function toast(msg) {
            const t = document.createElement("div");
            t.className = "toast";
            t.setAttribute("role", "status");
            t.textContent = msg;
            document.body.appendChild(t);
            const anim = t.animate && !motionOff();
            if (anim) {
                t.animate(
                    [{ opacity: 0, transform: "translate(-50%, 14px)" }, { opacity: 1, transform: "translate(-50%, 0)" }],
                    { duration: 240, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }
                );
            }
            setTimeout(() => {
                if (anim) {
                    t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" }).onfinish = () => t.remove();
                } else {
                    t.remove();
                }
            }, 1900);
        }

        function dayText() {
            const dd = dateOfDay(day);
            const lines = [`Расписание ПИ · ${DN[day]}, ${dd.getDate()} ${MONTHS[dd.getMonth()]} · ПИоч-${g}-25`];
            const full = blocks(g, day, "all", "");
            if (!full.length) lines.push("Пар нет");
            full.forEach((it) => {
                const note = lessonNotes[makeLessonKey(g, day, it)];
                const cancelled = note && note.status === "cancelled";
                lines.push(`${it.b}:00–${it.e}:50 · ${S[it.s]} (${K[it.k]}) · ауд. ${it.r.join(", ")} · ${T[it.t]}${cancelled ? " · ПАРЫ НЕТ" : ""}`);

            });
            return lines.join("\n");
        }

        document.addEventListener("click", async (event) => {
            const b = event.target.closest ? event.target.closest("#share-btn") : null;
            if (!b) return;
            const text = dayText();
            try {
                if (navigator.share) {
                    await navigator.share({ text });
                    return;
                }
            } catch (err) {
                if (err && err.name === "AbortError") return;
            }
            try {
                await navigator.clipboard.writeText(text);
                toast("Расписание дня скопировано");
            } catch (_) {
                const ta = document.createElement("textarea");
                ta.value = text;
                ta.style.position = "fixed";
                ta.style.opacity = "0";
                document.body.appendChild(ta);
                ta.select();
                let ok = false;
                try {
                    ok = document.execCommand("copy");
                } catch (_e) {}
                ta.remove();
                toast(ok ? "Расписание дня скопировано" : "Не удалось скопировать");
            }
        });

        let stampDay = new Date().toDateString();
        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState !== "visible") return;
            const ds = new Date().toDateString();
            if (ds !== stampDay) {
                stampDay = ds;
                const t = getTodayIndex();
                day = t === 0 ? 1 : t;
                openLessonKey = null;
            }
            const tag = document.activeElement ? document.activeElement.tagName : "";
            if (tag !== "TEXTAREA" && tag !== "SELECT" && openLessonKey === null) render();
        });

        /* ===== Механика v5: двойной тап, «на сегодня», автопрокрутка, клавиши ===== */
        function focusCurrent() {
            if (kindFilter === "stats") return;
            if (day !== getTodayIndex()) return;
            const nextTag = document.querySelector("#list .tag-next");
            const card = document.querySelector("#list .card.is-live") || (nextTag ? nextTag.closest(".card") : null);
            if (!card) return;
            const r = card.getBoundingClientRect();
            if (r.top > window.innerHeight * 0.55 || r.bottom < 0) {
                card.scrollIntoView({ behavior: motionOff() ? "auto" : "smooth", block: "center" });
            }
        }

        function goToday() {
            const t = getTodayIndex();
            if (t === 0 || t === day) {
                focusCurrent();
                return;
            }
            const btn = document.querySelector('#days button[data-d="' + t + '"]');
            if (btn) btn.click();
            setTimeout(focusCurrent, 350);
        }

        const dtHead = document.getElementById("dt");
        if (dtHead) {
            dtHead.setAttribute("role", "button");
            dtHead.tabIndex = 0;
            dtHead.addEventListener("keydown", e => {if(e.key === "Enter" || e.key === " "){e.preventDefault();goToday();}});
            dtHead.setAttribute("title", "Вернуться на сегодня");
            dtHead.addEventListener("click", goToday);
        }

        document.addEventListener("keydown", (event) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            const tag = document.activeElement ? document.activeElement.tagName : "";
            if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
            const k = event.key;
            if (k >= "1" && k <= "6") {
                const btn = document.querySelector('#days button[data-d="' + k + '"]');
                if (btn) btn.click();
            } else if (k === "t" || k === "T" || k === "е" || k === "Е") {
                goToday();
            } else if (k === "/") {
                event.preventDefault();
                searchEl.focus();
            }
        });

        const searchEl = document.getElementById("search-input");
        let lastKeyTick = 0;
        searchEl.addEventListener("focus", () => sfx("focus"));
        searchEl.addEventListener("input", () => {
            const now = Date.now();
            if (now - lastKeyTick > 70) {
                lastKeyTick = now;
                sfx("key");
            }
        });

        render();
        setTimeout(focusCurrent, 500);

/* Premium foundation: independent enhancement layer */
(() => {
 const $ = id => document.getElementById(id);
 $('storage-status').textContent=storage.persistent?'Хранилище доступно. Экспортируйте данные перед заменой файла.':'Хранилище недоступно: данные сохраняются только в текущем сеансе.';
 const read = key => {try{return storage.getItem(key)}catch(_){return null}};
 const write = (key,val) => {try{storage.setItem(key,val);return true}catch(_){return false}};
 for(const [id,attr] of [['premium-lite','lite'],['premium-compact','compact']]) {
  const el=$(id); el.checked=read('pi-'+attr)==='1';
  const apply=()=>document.documentElement.toggleAttribute('data-'+attr,el.checked); apply();
  el.addEventListener('change',()=>{apply();write('pi-'+attr,el.checked?'1':'0')});
 }
 $('premium-theme').value=themeMode;
 $('premium-theme').addEventListener('change',e=>{applyTheme(e.target.value);write('pi-theme',themeMode);sfx('theme')});
 $('theme-btn').addEventListener('click',()=>{$('premium-theme').value=themeMode});
 function lessonDateKey(gr,date,it){const m=new Date(date);m.setDate(m.getDate()-(m.getDay()+6)%7);return `${m.getFullYear()}-${m.getMonth()+1}-${m.getDate()}|${gr}-${date.getDay()}-${it.b}-${it.s}`;}
 function scheduleState(now,gr){
  const upcoming=[];let today=[];
  for(let offset=0;offset<=7;offset++){
   const date=new Date(now);date.setDate(date.getDate()+offset);const d=date.getDay();if(!d)continue;
   const items=blocks(gr,d,'all','').filter(it=>lessonNotes[lessonDateKey(gr,date,it)]?.status!=='cancelled').map(it=>{const start=new Date(date),end=new Date(date);start.setHours(it.b,0,0,0);end.setHours(it.e,50,0,0);return {it,start,end,offset}});
   if(offset===0)today=items;upcoming.push(...items.filter(x=>x.end>now));
  }
  const found=upcoming[0]||null, done=today.filter(x=>x.end<=now).length;
  const internalBreak=!!found&&found.start<=now&&now.getMinutes()>=50&&now.getHours()<found.it.e;
  if(internalBreak){found.start=new Date(now);found.start.setHours(now.getHours()+1,0,0,0);}
  const live=!!found&&found.start<=now;
  const mode=!found?'empty':live?'live':found.offset>0?(now.getDay()===0?'weekend':'finished'):(done||internalBreak)?'break':'before';
  return {found,today,done,live,mode};
 }
 const smartEls=Object.fromEntries(['label','time','name','sub','progress','detail'].map(k=>[k,$('smart-'+k)]));
 const put=(el,value)=>{if(el.textContent!==value)el.textContent=value};
 const clock=d=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
 function smart(){if(document.hidden)return;const now=new Date();const {found,today,done,live,mode}=scheduleState(now,g);
  if($('smart-panel').dataset.state!==mode)$('smart-panel').dataset.state=mode;
  if(!found){put(smartEls.label,'Нет ближайших занятий');put(smartEls.time,'—');put(smartEls.name,'');put(smartEls.sub,'');put(smartEls.detail,'');smartEls.progress.style.width='0%';return;}
  const seconds=Math.max(0,Math.ceil(((live?found.end:found.start)-now)/1000));const pad=n=>String(n).padStart(2,'0');
  const labels={live:'До окончания занятия',break:'Перерыв · до следующего занятия',before:'До начала учебного дня',finished:today.length?'Учебный день завершён · далее':'Следующий учебный день',weekend:'Выходной · до следующего занятия'};
  put(smartEls.label,labels[mode]);put(smartEls.time,pad(Math.floor(seconds/3600))+':'+pad(Math.floor(seconds/60)%60)+':'+pad(seconds%60));
  put(smartEls.name,S[found.it.s]);put(smartEls.sub,found.start.toLocaleDateString('ru-RU',{weekday:'short',day:'numeric',month:'short'})+' · '+clock(found.start)+'–'+clock(found.end)+' · ауд. '+found.it.r.join(', '));
  put(smartEls.detail,today.length?`Сегодня: ${done} из ${today.length} блоков завершено · до ${clock(today[today.length-1].end)}`:'Сегодня нет активных занятий');
  const progress=live?100*(now-found.start)/(found.end-found.start):today.length?100*done/today.length:0;const width=Math.max(0,Math.min(100,progress)).toFixed(2)+'%';if(smartEls.progress.style.width!==width)smartEls.progress.style.width=width;
 }
 document.querySelectorAll('#seg button').forEach(b=>b.addEventListener('click',()=>{smart()}));
 $('premium-export').addEventListener('click',()=>{const data={version:2,createdAt:new Date().toISOString(),settings:{group:String(g),theme:themeMode,sound:soundMode,volume:audioVolume,haptics:hapticsEnabled,lite:$('premium-lite').checked,compact:$('premium-compact').checked},notes:lessonNotes,attendance:attendedLessons};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='pi-schedule-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)});
 $('premium-import').addEventListener('click',()=>$('premium-file').click());
 $('premium-file').addEventListener('change',async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>2000000)throw Error();const v=JSON.parse(await f.text());const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);if(!record(v)||![1,2].includes(v.version)||!record(v.notes)||!record(v.attendance)||(v.version===2&&!record(v.settings)))throw Error();const notes={},att={};const valid=k=>/^\d{4}-\d{1,2}-\d{1,2}\|[12]-[1-6]-\d{1,2}-[A-Z]+$/.test(k);for(const [k,n] of Object.entries(v.notes)){if(valid(k)&&n&&typeof n==='object')notes[k]={hw:typeof n.hw==='string'?n.hw.slice(0,10000):'',status:n.status==='cancelled'?'cancelled':'normal'}}for(const [k,a] of Object.entries(v.attendance)){if(valid(k)&&a===true)att[k]=true}if(!confirm('Объединить данные из резервной копии с текущими?'))return;lessonNotes={...lessonNotes,...notes};attendedLessons={...attendedLessons,...att};saveNotes();saveAttended();if(v.version===2){const p=v.settings;if(['1','2'].includes(p.group)){g=Number(p.group);write('pi-group',p.group);}if(THEMES.includes(p.theme)){applyTheme(p.theme);write('pi-theme',p.theme);}if(SND_MODES.includes(p.sound)){soundMode=p.sound;write(SND_KEY,soundMode);paintSound();}if(typeof p.volume==='number'&&Number.isFinite(p.volume)&&p.volume>=0&&p.volume<=100){audioVolume=p.volume;volumeInput.value=audioVolume;volumeLabel.textContent=audioVolume+'%';write('pi-audio-volume',String(audioVolume));}if(typeof p.haptics==='boolean'){hapticsEnabled=p.haptics;hapticInput.checked=p.haptics;write('pi-haptics',p.haptics?'1':'0');}for(const k of ['lite','compact'])if(typeof p[k]==='boolean'){$('premium-'+k).checked=p[k];document.documentElement.toggleAttribute('data-'+k,p[k]);write('pi-'+k,p[k]?'1':'0');}$('premium-theme').value=themeMode;stopAudio();updateAudioGain();}render();smart();document.dispatchEvent(new Event('student-settings-restored'));toast(storage.persistent?'Данные импортированы':'Данные импортированы только в текущий сеанс')}catch(_){toast('Не удалось прочитать резервную копию')}finally{e.target.value=''}});
 let cardStateSignature = "", timerId = 0;
 function tick(){
  clearTimeout(timerId); if(document.hidden)return;
  smart();
  if(kindFilter==='stats')paintSubjectStats();
  const now=new Date();
  const sig=[weekId(),g,day,now.getFullYear(),now.getMonth(),now.getDate(),now.getHours(),now.getMinutes()].join("|");
  if(sig!==cardStateSignature && openLessonKey===null && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)) {cardStateSignature=sig;render();}
  timerId=setTimeout(tick,Math.max(50,1000-Date.now()%1000));
 }
 tick();document.addEventListener('visibilitychange',()=>{clearTimeout(timerId);if(!document.hidden)tick();});
 window.addEventListener('pageshow',tick);

})();


// Student Tools — schedule-derived metrics and general educational reference.
(() => {
 const el=id=>document.getElementById(id), root=el('student-tools');
 const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const academic = {"A": ["Изучает способы решения вычислительных задач и организации данных в памяти.", "Научиться выбирать эффективные алгоритмы и структуры данных.", "Массивы, списки, стеки, очереди, деревья, графы, сортировка, поиск, сложность Big O.", "Поиск кратчайшего маршрута, обработка больших списков и оптимизация программ."], "G": ["Наука о природе, населении, хозяйстве и пространственных связях на Земле.", "Понимать особенности территорий и взаимодействие общества с окружающей средой.", "Карты, климат, ресурсы, население, регионы, геоинформационные системы.", "Разработка картографических сервисов, анализ пространственных данных и логистика."], "ST": ["Изучает математические модели систем, поведение которых зависит от случайных факторов.", "Оценивать неопределённость и принимать решения при неполной информации.", "Вероятность, случайные величины, случайные процессы, моделирование, оценка риска.", "Прогнозирование нагрузки серверов, моделирование очередей и надёжности систем."], "IB": ["Область знаний о защите информации и информационных систем от угроз.", "Обеспечивать конфиденциальность, целостность и доступность данных.", "Аутентификация, авторизация, криптография, управление рисками, безопасная разработка.", "Защита учётных записей, проектирование безопасных приложений и резервное копирование."], "SO": ["Наука об обществе, социальных группах, институтах и взаимодействии людей.", "Понимать социальные процессы и исследовать потребности людей.", "Социализация, культура, социальные нормы, группы, опросы и анализ данных.", "UX-исследования, командная работа и анализ влияния цифровых технологий на общество."], "TI": ["Математическая дисциплина об измерении, представлении, передаче и кодировании информации.", "Понимать пределы сжатия данных и надёжной передачи сообщений.", "Бит, энтропия, кодирование, сжатие, пропускная способность, шум.", "Алгоритмы Хаффмана, форматы сжатия и обнаружение ошибок передачи."], "AV": ["Изучает устройство вычислительных систем и взаимодействие аппаратных компонентов с программами.", "Понимать, как компьютер выполняет инструкции и обрабатывает данные.", "Процессор, память, регистры, кэш, набор команд, ввод-вывод, параллелизм.", "Оптимизация программ, выбор аппаратных ресурсов и понимание производительности."], "AY": ["Изучает языки программирования и методы создания программ на основе алгоритмов.", "Научиться превращать задачу в корректный, понятный и проверяемый код.", "Типы данных, условия, циклы, функции, модули, отладка, тестирование.", "Разработка приложений, автоматизация задач и обработка данных."], "DG": ["Область применения цифровых инструментов и искусственного интеллекта в профессиональных задачах.", "Освоить осмысленное применение цифровых технологий и критическую оценку результатов ИИ.", "Данные, автоматизация, машинное обучение, генеративный ИИ, проверка результатов, этика.", "Анализ данных, помощь в разработке ПО и автоматизация рабочих процессов."], "IY": ["Изучение иностранного языка как средства устной и письменной коммуникации.", "Развивать понимание текстов, речи и навыки общения.", "Лексика, грамматика, чтение, аудирование, письмо, профессиональная терминология.", "Чтение технической документации, общение с международными командами и обучение."]};
 const academicLabels = ["Что изучает", "Цель дисциплины", "Основные понятия", "Применение в IT и на практике"];
 const uniq=a=>[...new Set(a)];
 const groupBy=(rows,key)=>{const m=new Map();for(const r of rows){const k=r[key];if(!m.has(k))m.set(k,[]);m.get(k).push(r);}return [...m.entries()];};
 function paint(){if(!root.open)return;
 const rows=E.filter(r=>r.g===0||r.g===g), total=rows.length;
 el('st-group').textContent=`ПИоч-${g}-25 · типовая учебная неделя`;
 const metrics=el('st-metrics');metrics.replaceChildren();
 for(const [v,l] of [[total,'слотов'],[`${Math.floor(total*50/60)} ч ${total*50%60} м`,'учебного времени'],[uniq(rows.map(r=>r.s)).length,'дисциплин']]){const n=node('div','st-metric');n.append(node('strong','',String(v)),node('small','',l));metrics.append(n);}
 const days=el('st-days');days.replaceChildren();const counts=DN.slice(1).map((_,i)=>rows.filter(r=>r.d===i+1).length), max=Math.max(1,...counts);
 counts.forEach((count,i)=>{const n=node('div','st-row');n.append(node('strong','',DN[i+1]),node('div','st-meta',`${count} слотов · ${count*50} мин`));const bar=node('div','st-bar'),fill=node('span');fill.style.width=`${100*count/max}%`;bar.append(fill);n.append(bar);days.append(n);});
 directory(rows);
 }
 function directory(rows=E.filter(r=>r.g===0||r.g===g)){const mode=el('st-mode').value,q=el('st-search').value.trim().toLocaleLowerCase('ru'),out=el('st-directory');out.replaceChildren();const key=mode==='subjects'?'s':mode==='teachers'?'t':'r';
 const entries=groupBy(rows,key).map(([k,a])=>{const name=key==='s'?S[k]:key==='t'?T[k]:k;const subjects=uniq(a.map(r=>S[r.s])).join(' · '),teachers=uniq(a.map(r=>T[r.t])).join(' · '),rooms=uniq(a.map(r=>r.r)).join(', ');const when=uniq(a.map(r=>DS[r.d])).join(', ');return {name,load:key==='s'?{n:a.length,pct:rows.length?100*a.length/rows.length:0,l:a.filter(r=>r.k==='л').length,s:a.filter(r=>r.k==='с').length,y:a.filter(r=>r.k==='я').length}:null,knowledge:key==='s'?academic[k]:null,meta:key==='s'?`${teachers} · ауд. ${rooms}`:key==='t'?subjects:`${subjects} · ${teachers}`,detail:`${a.length} слотов в неделю · ${when}`};}).sort((a,b)=>a.name.localeCompare(b.name,'ru',{numeric:true}));
 for(const item of entries){if(q&&!`${item.name} ${item.meta} ${item.detail} ${(item.knowledge||[]).join(" ")}`.toLocaleLowerCase('ru').includes(q))continue;const n=node('div','st-row');n.append(node('strong','',item.name),node('div','st-meta',item.meta),node('div','st-meta',item.detail));if(item.knowledge){const panel=node('details','st-academic'), summary=node('summary','','О дисциплине'), body=node('div','st-academic-body');if(item.load){const a=item.load,section=node('section','st-load');section.append(node('h4','','Учебная нагрузка'),node('p','',`${a.n} сл. · ${Math.floor(a.n*50/60)} ч ${a.n*50%60} мин · ${a.pct.toFixed(1).replace('.',',')}% недельной нагрузки`),node('p','',`Лекции: ${a.l} · Семинары: ${a.s} · Занятия: ${a.y}`));const bar=node('div','st-bar'),fill=node('span');fill.style.width=a.pct+'%';bar.append(fill);section.append(bar,node('small','st-meta','Типовая неделя, без учёта отмен.'));body.append(section);}item.knowledge.forEach((value,i)=>{const section=node('section','');section.append(node('h4','',academicLabels[i]),node('p','',value));body.append(section);});body.append(node('small','st-meta','Общеобразовательная справка, не официальная программа курса.'));panel.append(summary,body);n.append(panel);}out.append(n);}if(!out.childElementCount)out.append(node('p','st-empty','Ничего не найдено'));
 }
 document.addEventListener('student-settings-restored',paint);root.addEventListener('toggle',paint);el('st-mode').addEventListener('change',()=>directory());el('st-search').addEventListener('input',()=>directory());document.querySelectorAll('#seg button').forEach(b=>b.addEventListener('click',paint));
})();

