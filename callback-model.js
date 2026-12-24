// =========================================
// ВІКНА ДЗВІНКА З ЖИВИМ МАКЕТОМ: К1–К12 (демка, номер нікуди не йде)
// Сам будинок малює callback-model-3d.js
// =========================================
(() => {
    const FROM = 8.5, LAST = 16.5, DAYS_AHEAD = 90, DAYS_OFF = [];
    const MONTHS = ["січень", "лютий", "березень", "квітень", "травень", "червень", "липень", "серпень", "вересень", "жовтень", "листопад", "грудень"];
    const MONTHS_OF = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];
    const WEEK = ["Нд", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"], WEEK_ON = ["у неділю", "у понеділок", "у вівторок", "у середу", "у четвер", "у пʼятницю", "у суботу"];

    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
    const label = t => `${String(Math.floor(t)).padStart(2, "0")}:${t % 1 ? "30" : "00"}`;
    const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches, small = () => innerWidth <= 760;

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


    // кольори даху для К4: RAL, назва, відтінок з каталогу
    const ROOF = [["7016", "Антрацитовий сірий", "#373f43"], ["3005", "Винно-червоний", "#681b27"], ["8017", "Шоколадно-коричневий", "#513326"], ["6005", "Зелений мох", "#07543a"], ["5005", "Сигнальний синій", "#07519a"], ["7024", "Графітовий сірий", "#45494c"], ["8019", "Сіро-коричневий", "#3f3a3a"], ["6020", "Хромово-зелений", "#354733"], ["9005", "Глибокий чорний", "#0a0a0a"], ["9003", "Сигнальний білий", "#f4f4f4"]];
    const LAYERS = ["Плівка", "Обрешітка", "Профнастил", "Планки й коник"];
    const NAMES = ["Живий макет", "Сонце над дахом", "Дах по шарах", "Колір даху", "З креслення", "Нічний", "Сніжна куля", "Без рамки", "Після дощу", "Пори року", "Ділянка", "Біля озера"], SEASON = ["Весна", "Літо", "Осінь", "Зима"];
    let root = null, kind = "k1", days = [], S = null, month = null, back = null, timers = [], cv = null, M = null, g = FROM, hold = null, end = false, roof = 0, own = false;
    const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)], later = (f, ms) => timers.push(setTimeout(f, ms));

    const CAL = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="15" rx="2.5"/><path d="M3.5 10.5h17M8 3v4M16 3v4"/></svg>';
    const html = k => `<div class="kw ${k}"><div class="kw-win" role="dialog" aria-modal="true" aria-label="Замовити дзвінок" tabindex="-1">
        <div class="kw-sky" aria-hidden="true"></div><div class="kw-stage"></div><div class="kw-slot"></div>
        <input class="kw-range" type="range" min="0" max="16" step="1" aria-label="Година дзвінка">
        ${k === "k3" ? `<div class="kw-tags" aria-hidden="true">${LAYERS.map(l => `<span>${l}</span>`).join("")}</div>` : ""}
        ${k === "k10" ? `<div class="kw-sea" aria-hidden="true">${SEASON.map(x => `<span>${x}</span>`).join("")}</div>` : ""}${k === "k11" || k === "k12" ? `<div class="kw-shade" aria-hidden="true"></div><div class="kw-dial" aria-hidden="true">${Array.from({ length: 17 }, (_, i) => `<i style="--i:${i}"${i % 2 ? "" : ' class="s"'}>${i % 2 ? Math.floor(9 + i / 2) : ""}</i>`).join("")}<u></u></div>` : ""}
        <form class="kw-tx" novalidate>
            <h2><span>Передзвонимо</span> <span>Вам</span></h2>
            <div class="kw-time"><button type="button" data-step="-.5" aria-label="Раніше на пів години"></button><output></output><button type="button" data-step=".5" aria-label="Пізніше на пів години"></button></div>
            <div class="kw-days">${days.map((d, i) => `<button type="button" data-day="${i}">${dayName(d)}</button>`).join("")}<button type="button" data-own>${CAL}<span></span></button></div>
            <div class="kw-row"><label><input class="kw-tel" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="067 000 00 00" aria-label="Ваш номер телефону"></label><button type="submit" class="kw-send">Чекаю на дзвінок</button></div>
            <div class="kw-err" role="alert"></div>
        </form>
        <div class="kw-ok" aria-live="polite"><p></p></div>
        <div class="kw-pop kw-cal" role="dialog" aria-label="Вибір дати"></div>
        <button type="button" class="kw-x" aria-label="Закрити"></button></div></div>`;

    // ---------- стан
    function sync() {
        const far = !days.some(d => same(d, S.day)); $(".kw-time output").textContent = label(S.t); const r = $(".kw-range"); r.value = (S.t - FROM) * 2; r.setAttribute("aria-valuetext", when());
        $$("[data-day]").forEach(b => { const on = same(days[b.dataset.day], S.day); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
        const o = $("[data-own]"); o.classList.toggle("on", far); o.querySelector("span").textContent = far ? `${S.day.getDate()} ${MONTHS_OF[S.day.getMonth()]}` : small() ? "Дата" : "Своя дата";
        $$("[data-step]").forEach(b => { const t = S.t + +b.dataset.step; b.disabled = t < FROM || t > LAST || !free(S.day, t); });
    }
    function setTime(t) { t = clamp(Math.round(t * 2) / 2, FROM, LAST); while (!free(S.day, t) && t < LAST) t += .5; const was = S.t; S.t = t; sync(); if (kind === "k4" && M && !own && t !== was) paint((roof + (t > was ? 1 : ROOF.length - 1)) % ROOF.length); }
    function setDay(d) { S.day = d; setTime(S.t); }
    function paint(i) { roof = i; const r = ROOF[i]; if (M) M.color(r[2]); $(".kw-win").style.setProperty("--roof", r[2]); }
    const error = t => { $(".kw-err").textContent = t; };

    // ---------- календар
    function drawCalendar(focus) {
        const c = $(".kw-cal"), y = month.getFullYear(), m = month.getMonth(), first = new Date(y, m, 1), last = new Date(y, m + 1, 0).getDate(), t = today(), end = plus(t, DAYS_AHEAD); let cells = "";
        for (let i = (first.getDay() + 6) % 7; i > 0; i--) cells += "<span></span>";
        for (let n = 1; n <= last; n++) { const d = new Date(y, m, n), on = same(d, S.day); cells += `<button type="button" data-date="${n}"${works(d) ? "" : " disabled"}${on ? ' class="on"' : ""} aria-label="${n} ${MONTHS_OF[m]}, ${WEEK_ON[d.getDay()].replace(/^у /, "")}"${on ? ' aria-current="date"' : ""}>${n}</button>`; }
        c.innerHTML = `<header><button type="button" data-month="-1" aria-label="Попередній місяць"${first <= t ? " disabled" : ""}></button><b>${MONTHS[m].replace(/^./, x => x.toUpperCase())} ${y}</b><button type="button" data-month="1" aria-label="Наступний місяць"${new Date(y, m + 1, 1) > end ? " disabled" : ""}></button></header><div class="kw-grid">${["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"].map(w => `<i>${w}</i>`).join("")}${cells}</div>`;
        if (focus) { const b = c.querySelector(focus) || c.querySelector("[data-date]:not(:disabled)"); if (b) b.focus({ preventScroll: true }); }
    }
    function pop(open) {
        const c = $(".kw-cal"); if (open === c.classList.contains("open")) return; if (!open && c.contains(document.activeElement)) $("[data-own]").focus({ preventScroll: true }); c.classList.toggle("open", open); if (!open) return; error(""); month = new Date(S.day.getFullYear(), S.day.getMonth(), 1); drawCalendar(".on");
        const w = $(".kw-win"), b = $("[data-own]").getBoundingClientRect(), q = w.getBoundingClientRect(), h = c.offsetHeight; c.style.left = clamp(b.left - q.left + b.width / 2 - c.offsetWidth / 2, 10, q.width - c.offsetWidth - 10) + "px"; const under = b.bottom - q.top + 10; c.style.top = (under + h < q.height - 8 ? under : clamp(b.top - q.top - h - 10, 8, q.height - h - 8)) + "px";
    }
    function calendarKeys(e) {
        const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], b = e.target.closest("[data-date]"); if (!step || !b) return; e.preventDefault();
        let d = plus(new Date(month.getFullYear(), month.getMonth(), +b.dataset.date), step); for (let i = 0; i < 9 && !works(d); i++) d = plus(d, Math.sign(step)); if (!works(d)) return;
        if (d.getMonth() !== month.getMonth()) month = new Date(d.getFullYear(), d.getMonth(), 1); drawCalendar(`[data-date="${d.getDate()}"]`);
    }


    // ---------- макет: тягнеш убік — година, вгору-вниз — нахил
    function drag() {
        const st = $(".kw-stage"); let x = 0, y = 0, t0 = 0, e0 = 0;
        st.addEventListener("pointerdown", e => { if (end || !M) return; pop(false); st.setPointerCapture(e.pointerId); x = e.clientX; y = e.clientY; t0 = g; e0 = M.el; hold = g; st.classList.add("grab"); });
        st.addEventListener("pointermove", e => { if (hold == null) return; const px = M.unit * (kind === "k2" ? 1.66 : 1.85); hold = clamp(t0 + (e.clientX - x) * (kind === "k2" ? 1 : -1) / px / 2, FROM, LAST); if (Math.abs(e.clientY - y) > 14 || M.tilting) { M.tilting = true; M.el = clamp(e0 + (e.clientY - y) * .16, 7, 58); } const t = Math.round(hold * 2) / 2; if (t !== S.t && free(S.day, t)) setTime(t); });
        const up = () => { if (hold == null) return; hold = null; M.tilting = false; st.classList.remove("grab"); setTime(S.t); }; st.addEventListener("pointerup", up); st.addEventListener("pointercancel", up);
    }
    let born = 0;
    function frame(m, dt) {
        const goal = end ? kind === "k4" || kind === "k7" ? S.t : LAST : S.t; if (hold != null) g = hold; else { const k = end ? 1.1 : performance.now() - born < 1900 ? 2.1 : 7; g += (goal - g) * (1 - Math.exp(-dt * k)); if (Math.abs(goal - g) < .0015) g = goal; }
        m.t = g; if (end && kind === "k7") m.party = Math.max(0, 1 - (performance.now() - end) / 5000);
        const s = $(".kw-slot"); return { x: s.offsetLeft, y: s.offsetTop, w: s.offsetWidth, h: s.offsetHeight };
    }
    function after(m, first) {
        const w = $(".kw-win"); if (first) root.classList.add("live"); w.style.setProperty("--e", (m.ev || 0).toFixed(3)); if (kind === "k1" || kind === "k2") w.classList.toggle("nt", m.ev > .42);
        if (kind === "k10") $$(".kw-sea span").forEach((e, i) => e.classList.toggle("on", i === m.sea)); if (kind === "k9") w.style.setProperty("--w", (m.wx || 0).toFixed(3)); if (kind === "k11" || kind === "k12") w.style.setProperty("--p", m.p.toFixed(4));
        if (kind === "k3") { const c = m.at({ clone: () => m.sun[0].position.clone().set(0, 0, 0) }), Y = [6.0 + 1.5 * (1 - m.L[0]), 6.0 + 3.25 * (1 - m.L[1]), 6.0 + 5.0 * (1 - m.L[2]), 6.2 + 6.75 * (1 - m.L[3])]; $$(".kw-tags span").forEach((e, i) => { const p = m.at({ clone: () => m.sun[0].position.clone().set(5.6, Y[i] - 2.2, 0) }); e.style.transform = `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px)`; e.style.opacity = clamp(1.15 - m.L[i] * 1.4, 0, 1).toFixed(2); }); }
    }
    function model() {
        if (!window.Maket) return false; try { if (!cv) { cv = document.createElement("canvas"); cv.className = "kw-cv"; cv.setAttribute("aria-hidden", "true"); } $(".kw-stage").append(cv); M = Maket.start(cv, kind, { small: small(), calm: calm(), frame, after }); if (small() && kind !== "k2") M.el += 3; return true; } catch (e) { cv = null; M = null; root.classList.add("flat"); return false; }   // без 3D лишається картинка
    }

    // ---------- номер і відправка
    function phone(v) { let d = v.replace(/\D/g, ""); if (d.startsWith("380")) d = d.slice(2); d = d.slice(0, 10); S.tel = d; $(".kw-tel").value = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8)].filter(Boolean).join(" "); if (d.length === 10) error(""); }
    function submit(e) { e.preventDefault(); pop(false); if (S.tel.length !== 10 || S.tel[0] !== "0") { error("Впишіть 10 цифр, наприклад 067 000 00 00"); $(".kw-tel").focus({ preventScroll: true }); return; } done(); }
    function done() { hold = null; end = performance.now(); $(".kw-ok p").textContent = `Дякуємо! Передзвонимо ${when()}`.replace(/ (у|о|об) /g, " $1\u00a0").replace(/(\d) (?=[а-яі])/, "$1\u00a0"); root.classList.add("sent"); if (kind === "k4" && M) [1, 3, 4, 2].filter(c => c !== roof).concat(roof).forEach((c, i) => later(() => paint(c), 300 + i * 1700)); $(".kw-x").focus({ preventScroll: true }); }

    function open(k = kind) {
        if (root) { root.remove(); root = null; } timers.forEach(clearTimeout); timers = []; back = document.activeElement; kind = k; days = nearest(); S = { day: days[0], t: 10, tel: "" }; g = FROM; end = false; own = false; hold = null; M = null; born = performance.now();
        const t = document.createElement("template"); t.innerHTML = html(k); root = t.content.firstElementChild; document.body.append(root); setTime(10); model(); if (k === "k4") paint(0); drag();
        $("form").addEventListener("submit", submit); $(".kw-x").addEventListener("click", close); $(".kw-tel").addEventListener("input", e => phone(e.target.value)); $(".kw-cal").addEventListener("keydown", calendarKeys); $(".kw-range").addEventListener("input", e => setTime(FROM + e.target.value / 2));
        root.addEventListener("pointerdown", e => { if (e.target === root) close(); else if (!e.target.closest(".kw-pop, [data-own]")) pop(false); });
        root.addEventListener("click", e => {
            const b = e.target.closest("button"); if (!b) return; if (b.dataset.day) setDay(days[b.dataset.day]); else if (b.dataset.own != null) pop(!$(".kw-cal").classList.contains("open")); else if (b.dataset.step) setTime(S.t + +b.dataset.step); else if (b.dataset.roof) { own = true; paint(+b.dataset.roof); }
            else if (b.dataset.month) { month = new Date(month.getFullYear(), month.getMonth() + +b.dataset.month, 1); drawCalendar(`[data-month="${b.dataset.month}"]:not(:disabled)`); } else if (b.dataset.date) { setDay(new Date(month.getFullYear(), month.getMonth(), +b.dataset.date)); pop(false); }
        });
        root.getBoundingClientRect(); root.classList.add("on"); document.body.style.overflow = "hidden"; $(".kw-win").focus({ preventScroll: true });
    }
    function close() { if (!root || !root.classList.contains("on")) return; timers.forEach(clearTimeout); timers = []; const r = root; r.classList.remove("on"); document.body.style.overflow = ""; setTimeout(() => { if (r === root) { if (window.Maket) Maket.stop(); M = null; r.remove(); root = null; } }, 420); if (back && back.focus) back.focus({ preventScroll: true }); }
    addEventListener("keydown", e => {
        if (!root || !root.classList.contains("on")) return; if (e.key === "Escape") { if ($(".kw-cal").classList.contains("open")) pop(false); else close(); return; } if (e.key !== "Tab") return;
        const f = $$("button, input").filter(b => !b.disabled && b.offsetParent && getComputedStyle(b).visibility !== "hidden"), a = f[0], z = f[f.length - 1], n = document.activeElement; if (e.shiftKey && (n === a || n === $(".kw-win"))) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && n === z) { e.preventDefault(); a.focus(); }
    });
    addEventListener("resize", () => { if (root) { pop(false); sync(); } });
    window.callbackModel = { names: NAMES, open, close, sent() { if (root) done(); }, get isOpen() { return !!root && root.classList.contains("on"); } };
})();
