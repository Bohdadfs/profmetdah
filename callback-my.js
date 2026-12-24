// =========================================
// ВАШЕ ВІКНО ДЗВІНКА, ПОКРАЩЕНЕ: М1–М8 (демка, номер нікуди не йде)
// =========================================
(() => {
    const PHONE = "+38 (068) 104-87-67", FROM = 8.5, LAST = 16.5, DAYS_AHEAD = 90, DAYS_OFF = [];
    const MONTHS = ["січень", "лютий", "березень", "квітень", "травень", "червень", "липень", "серпень", "вересень", "жовтень", "листопад", "грудень"];
    const MONTHS_OF = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];
    const WEEK = ["Нд", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"], WEEK_ON = ["у неділю", "у понеділок", "у вівторок", "у середу", "у четвер", "у пʼятницю", "у суботу"];

    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
    const label = t => `${String(Math.floor(t)).padStart(2, "0")}:${t % 1 ? "30" : "00"}`;
    const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches, small = () => innerWidth <= 900;

    // ---------- дати
    const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
    const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
    const same = (a, b) => a.getTime() === b.getTime();
    const nowHour = () => { if (window.CS_DEMO) return 7; const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
    const free = (d, t) => d > today() || same(d, today()) && t > nowHour() + .25;              // година ще не минула
    const works = d => d.getDay() % 6 !== 0 && !DAYS_OFF.includes(iso(d)) && free(d, LAST) && d <= plus(today(), DAYS_AHEAD);  // робочий день, у якому ще є час
    const nearest = () => { const o = []; for (let n = 0; o.length < 4 && n <= DAYS_AHEAD; n++) { const d = plus(today(), n); if (works(d)) o.push(d); } return o; };
    const dayName = d => same(d, today()) ? "Сьогодні" : same(d, plus(today(), 1)) ? "Завтра" : `${WEEK[d.getDay()]}, ${d.getDate()}`;
    const when = () => `${same(S.day, today()) ? "сьогодні" : same(S.day, plus(today(), 1)) ? "завтра" : `${WEEK_ON[S.day.getDay()]}, ${S.day.getDate()} ${MONTHS_OF[S.day.getMonth()]}`} ${Math.floor(S.t) === 11 ? "об" : "о"} ${label(S.t)}`;
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;


    const SLOTS = Array.from({ length: 17 }, (_, i) => FROM + i / 2);
    let root = null, kind = "m1", days = [], S = null, month = null, back = null, timers = [];
    const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)], later = (f, ms) => timers.push(setTimeout(f, ms));

    // ---------- шматки
    const CAL = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="15" rx="2.5"/><path d="M3.5 10.5h17M8 3v4M16 3v4"/></svg>';
    const X = '<button type="button" class="mw-x" aria-label="Закрити"></button>', P1 = '<p class="mw-p">Залиште заявку, і ми зателефонуємо Вам.</p>', H = (t = "Хочете, передзвонимо Вам точно\u00a0в:") => `<h2>${t}</h2>`;
    const DAYS = (n = 4) => `<div class="mw-days">${days.slice(0, n).map((d, i) => `<button type="button" data-day="${i}">${dayName(d)}</button>`).join("")}<button type="button" data-own data-open="date">${CAL}<span></span></button></div>`;
    const TIME = '<div class="mw-time"><button type="button" data-step="-.5" aria-label="Раніше на пів години"></button><button type="button" data-open="time" data-out="time" aria-label="Вибрати годину"></button><button type="button" data-step=".5" aria-label="Пізніше на пів години"></button></div>';
    const HOURS = `<div class="mw-hours" role="group" aria-label="Година">${SLOTS.map(t => `<button type="button" data-time="${t}">${label(t)}</button>`).join("")}</div>`;
    const TEL = '<input class="mw-tel" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="067 000 00 00" aria-label="Ваш номер телефону">', ERR = '<div class="mw-err" role="alert"></div>';
    const ROW = `<div class="mw-row"><label>${TEL}</label><button type="submit" class="mw-send">Чекаю на дзвінок</button></div>${ERR}`;
    const NOTE = `<div class="mw-note"><span>Пн–Пт, 08:30–17:00</span><span>Або подзвоніть самі: <a href="tel:+380681048767">${PHONE}</a></span></div>`;

    const L = {
        // ваше вікно без змін у вигляді, тільки все рівно, зручно й працює на телефоні
        m1: { html: () => `${X}<div class="mw-in">${P1}${H()}<div class="mw-line">${TIME}${DAYS()}</div>${ROW}${NOTE}</div>` },
        m2: { html: () => `${X}<div class="mw-in">${P1}${H()}${DAYS()}${HOURS}${ROW}${NOTE}</div>` },
        m3: {
            html: () => `${X}<div class="mw-in"><div class="mw-top"><div>${P1}${H()}</div><output class="mw-big" data-out="time"></output></div><div class="mw-rule"><div class="tk">${SLOTS.map((t, i) => `<i class="${t % 1 ? "" : "h"}" style="--i:${i}"></i>${t % 1 ? "" : `<b style="--i:${i}" data-t="${t}">${t}</b>`}`).join("")}</div><div class="pt"></div><input type="range" data-range min="0" max="16" step="1" aria-label="Година"></div>${DAYS()}${ROW}</div>`,
            sync() { $(".mw-rule").style.setProperty("--p", (S.t - FROM) / 8); $$(".mw-rule b").forEach(b => { b.classList.toggle("on", +b.dataset.t === S.t); b.classList.toggle("off", !free(S.day, +b.dataset.t)); }); }
        },
        m4: { html: () => `${X}<div class="mw-ph"><i></i><i class="e"></i></div><div class="mw-in">${P1}${H()}<div class="mw-line">${TIME}</div>${DAYS(3)}${ROW}</div>`, sync() { $(".mw-ph .e").style.opacity = smooth(11, 15.5, S.t); } },
        m5: { html: () => `${X}<div class="mw-in"><h2 class="mw-say">Передзвоніть мені <button type="button" data-open="date" data-out="dayon"></button> <span data-out="at"></span> <button type="button" data-open="time" data-out="time"></button> на&nbsp;номер <label>${TEL}</label></h2>${ERR}<button type="submit" class="mw-send">Чекаю на дзвінок</button></div>` },
        m6: {
            html: () => `<div class="mw-roof" aria-hidden="true"><svg viewBox="0 0 1060 150" preserveAspectRatio="none"><defs><linearGradient id="mwR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b545d"/><stop offset="1" stop-color="#262c33"/></linearGradient></defs><path d="M118 14H942L1050 128H10Z" fill="url(#mwR)"/>${Array.from({ length: 25 }, (_, i) => `<path d="M${118 + 824 * i / 24} 14L${10 + 1040 * i / 24} 128" stroke="${i % 2 ? "#1b2026" : "#697480"}" stroke-width="2.4"/>`).join("")}<path d="M108 5H952V17H108Z" fill="#5d6771"/><path d="M2 124H1058V143Q1058 147 1054 147H6Q2 147 2 143Z" fill="#1b2026"/><path d="M2 124H1058V129H2Z" fill="#7a8590"/></svg><div class="ch"><u></u><u></u><u></u><u></u></div></div>${X}<div class="mw-in">${P1}${H()}<div class="mw-line">${TIME}${DAYS()}</div>${ROW}</div>`
        },
        m7: { html: () => `${X}<aside><b>Зручніше подзвонити самим?</b><a href="tel:+380681048767">${PHONE}</a><p>Пн–Пт, 08:30–17:00</p></aside><div class="mw-in">${P1}${H()}<div class="mw-line">${TIME}</div>${DAYS()}${ROW}</div>` },
        m8: {
            html: () => `${X}<div class="mw-in"><div class="mw-st"><button type="button" data-go="0"><small>День</small><b data-out="day"></b></button><button type="button" data-go="1"><small>Година</small><b data-out="time"></b></button><button type="button" data-go="2"><small>Номер</small><b data-out="tel"></b></button></div><div class="mw-sl"><section>${H("Коли Вам передзвонити?")}${DAYS()}</section><section>${H("О котрій годині?")}${HOURS}</section><section>${H("На який номер?")}${ROW}</section></div></div>`,
            go(k) { S.step = k; $(".mw-sl").style.setProperty("--s", k); $$(".mw-sl section").forEach((e, i) => { e.inert = i !== k; }); $$("[data-go]").forEach((b, i) => { b.classList.toggle("on", i === k); b.classList.toggle("ok", i < S.max); b.disabled = i > S.max; }); if (k === 2 && innerWidth > 900) later(() => { if (root) $(".mw-tel").focus({ preventScroll: true }); }, 480); },
            init() { S.max = 0; L.m8.go(0); root.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.go) L.m8.go(+b.dataset.go); else if (b.dataset.day || b.dataset.date) { S.max = Math.max(S.max, 1); later(() => L.m8.go(1), 200); } else if (b.dataset.time) { S.max = 2; later(() => L.m8.go(2), 200); } }); }
        }
    };
    const NAMES = ["Ваше, тільки акуратне", "Години на виду", "Лінійка", "З фото", "Реченням", "Під дахом", "Біле з червоним", "Крок за кроком"];

    // ---------- стан
    function sync() {
        const quick = kind === "m4" ? 3 : 4, own = !days.slice(0, quick).some(d => same(d, S.day)), w = when(), cut = w.lastIndexOf(" о");
        const o = { time: label(S.t), day: dayName(S.day), dayon: w.slice(0, cut), at: w.slice(cut + 1, w.lastIndexOf(" ")), tel: S.tel ? $(".mw-tel").value : "—" };
        $$("[data-out]").forEach(e => { e.textContent = o[e.dataset.out]; });
        $$("[data-day]").forEach(b => { const on = same(days[b.dataset.day], S.day); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
        $$("[data-own]").forEach(b => { b.classList.toggle("on", own); b.querySelector("span").textContent = own ? `${S.day.getDate()} ${MONTHS_OF[S.day.getMonth()]}` : innerWidth <= 900 && quick === 4 && kind !== "m8" ? "Дата" : "Своя дата"; });
        $$("[data-time]").forEach(b => { const on = +b.dataset.time === S.t; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.disabled = !free(S.day, +b.dataset.time); });
        $$("[data-step]").forEach(b => { const t = S.t + +b.dataset.step; b.disabled = t < FROM || t > LAST || !free(S.day, t); });
        $$("[data-range]").forEach(r => { r.value = (S.t - FROM) * 2; r.setAttribute("aria-valuetext", w); });
        if (L[kind].sync) L[kind].sync();
    }
    function setTime(t) { t = clamp(Math.round(t * 2) / 2, FROM, LAST); while (!free(S.day, t) && t < LAST) t += .5; S.t = t; sync(); }
    function setDay(d) { S.day = d; setTime(S.t); }
    const error = t => { $(".mw-err").textContent = t; };

    // ---------- спливні віконця: години й календар
    function drawCalendar(focus) {
        const c = $(".mw-cal"), y = month.getFullYear(), m = month.getMonth(), first = new Date(y, m, 1), last = new Date(y, m + 1, 0).getDate(), t = today(), end = plus(t, DAYS_AHEAD); let cells = "";
        for (let i = (first.getDay() + 6) % 7; i > 0; i--) cells += "<span></span>";
        for (let n = 1; n <= last; n++) { const d = new Date(y, m, n), on = same(d, S.day); cells += `<button type="button" data-date="${n}"${works(d) ? "" : " disabled"}${on ? ' class="on"' : ""} aria-label="${n} ${MONTHS_OF[m]}, ${WEEK_ON[d.getDay()].replace(/^у /, "")}"${on ? ' aria-current="date"' : ""}>${n}</button>`; }
        c.innerHTML = `<header><button type="button" data-month="-1" aria-label="Попередній місяць"${first <= t ? " disabled" : ""}></button><b>${MONTHS[m].replace(/^./, x => x.toUpperCase())} ${y}</b><button type="button" data-month="1" aria-label="Наступний місяць"${new Date(y, m + 1, 1) > end ? " disabled" : ""}></button></header><div class="mw-grid">${["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"].map(w => `<i>${w}</i>`).join("")}${cells}</div>`;
        if (focus) { const b = c.querySelector(focus) || c.querySelector("[data-date]:not(:disabled)"); if (b) b.focus({ preventScroll: true }); }
    }
    function pop(name, btn) {
        $$(".mw-pop").forEach(p => { const on = p.dataset.pop === name && !p.classList.contains("open"); if (p.classList.contains("open") && !on && p.contains(document.activeElement) && root.pb) root.pb.focus({ preventScroll: true }); p.classList.toggle("open", on); if (!on) return; root.pb = btn; error(""); if (name === "date") { month = new Date(S.day.getFullYear(), S.day.getMonth(), 1); drawCalendar(".on"); }
            const w = $(".mw-win").getBoundingClientRect(), b = btn.getBoundingClientRect(), h = p.offsetHeight, bottom = root.getBoundingClientRect().bottom; p.style.left = innerWidth <= 900 ? "" : clamp(b.left - w.left, 16, w.width - p.offsetWidth - 16) + "px"; const down = b.bottom + 10 + h < bottom - 6; p.style.top = (down ? b.bottom - w.top + 10 : Math.max(6 - w.top, b.top - w.top - h - 10)) + "px"; p.classList.toggle("up", !down); });
    }
    function calendarKeys(e) {
        const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], b = e.target.closest("[data-date]"); if (!step || !b) return; e.preventDefault();
        let d = plus(new Date(month.getFullYear(), month.getMonth(), +b.dataset.date), step); for (let i = 0; i < 9 && !works(d); i++) d = plus(d, Math.sign(step)); if (!works(d)) return;
        if (d.getMonth() !== month.getMonth()) month = new Date(d.getFullYear(), d.getMonth(), 1); drawCalendar(`[data-date="${d.getDate()}"]`);
    }


    // ---------- номер і відправка
    function phone(v) { let d = v.replace(/\D/g, ""); if (d.startsWith("380")) d = d.slice(2); d = d.slice(0, 10); S.tel = d; $(".mw-tel").value = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8)].filter(Boolean).join(" "); if (d.length === 10) error(""); if (kind === "m8") sync(); }
    function submit(e) { e.preventDefault(); pop(""); if (S.tel.length !== 10 || S.tel[0] !== "0") { error("Впишіть 10 цифр, наприклад 067 000 00 00"); $(".mw-tel").focus({ preventScroll: true }); return; } done(); }
    function done() { $(".mw-ok p").textContent = `Дякуємо! Передзвонимо ${when()}`.replace(/ (у|о|об) /g, " $1\u00a0"); root.classList.add("sent"); $(".mw-x").focus({ preventScroll: true }); }

    function open(k = kind) {
        if (root) root.remove(); timers.forEach(clearTimeout); timers = []; back = document.activeElement; kind = k; days = nearest(); S = { day: days[0], t: 10, tel: "" };
        const t = document.createElement("template"); t.innerHTML = `<div class="mw ${k}"><div class="mw-win" role="dialog" aria-modal="true" aria-label="Замовити дзвінок" tabindex="-1"><form novalidate>${L[k].html()}<div class="mw-pop mw-tp" data-pop="time" role="dialog" aria-label="Вибір години">${k === "m2" || k === "m8" ? "" : HOURS}</div><div class="mw-pop mw-cal" data-pop="date" role="dialog" aria-label="Вибір дати"></div><div class="mw-ok" aria-live="polite"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M22 53L42 73L80 30"/></svg><p></p></div></form></div></div>`; root = t.content.firstElementChild; document.body.append(root); setTime(10); if (L[k].init) L[k].init();
        $("form").addEventListener("submit", submit); $(".mw-x").addEventListener("click", close); $(".mw-tel").addEventListener("input", e => phone(e.target.value)); $(".mw-tel").addEventListener("focus", () => pop("")); $(".mw-cal").addEventListener("keydown", calendarKeys); $$("[data-range]").forEach(r => r.addEventListener("input", () => setTime(FROM + r.value / 2)));
        root.addEventListener("pointerdown", e => { if (e.target === root) close(); else if (!e.target.closest(".mw-pop, [data-open]")) pop(""); });
        root.addEventListener("click", e => {
            const b = e.target.closest("button"); if (!b) return; if (b.dataset.day) { pop(""); setDay(days[b.dataset.day]); } else if (b.dataset.open) pop(b.dataset.open, b); else if (b.dataset.step) setTime(S.t + +b.dataset.step); else if (b.dataset.time) { setTime(+b.dataset.time); if (b.closest(".mw-pop")) pop(""); }
            else if (b.dataset.month) { month = new Date(month.getFullYear(), month.getMonth() + +b.dataset.month, 1); drawCalendar(`[data-month="${b.dataset.month}"]:not(:disabled)`); } else if (b.dataset.date) { setDay(new Date(month.getFullYear(), month.getMonth(), +b.dataset.date)); pop(""); }
        });
        root.getBoundingClientRect(); root.classList.add("on"); document.body.style.overflow = "hidden"; $(".mw-win").focus({ preventScroll: true });
    }
    function close() { if (!root || !root.classList.contains("on")) return; timers.forEach(clearTimeout); timers = []; const r = root; r.classList.remove("on"); document.body.style.overflow = ""; setTimeout(() => { if (r === root) { r.remove(); root = null; } }, 420); if (back && back.focus) back.focus({ preventScroll: true }); }
    addEventListener("keydown", e => {
        if (!root || !root.classList.contains("on")) return; if (e.key === "Escape") { if ($(".mw-pop.open")) pop(""); else close(); return; } if (e.key !== "Tab") return;
        const f = $$("button, input, a").filter(b => !b.disabled && !b.closest("[inert]") && b.offsetParent && getComputedStyle(b).visibility !== "hidden"), a = f[0], z = f[f.length - 1], n = document.activeElement; if (e.shiftKey && (n === a || n === $(".mw-win"))) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && n === z) { e.preventDefault(); a.focus(); }
    });
    addEventListener("resize", () => { if (root) { pop(""); sync(); } });
    window.callbackMy = { names: NAMES, open, close, sent() { if (root) done(); }, get isOpen() { return !!root && root.classList.contains("on"); } };
})();
