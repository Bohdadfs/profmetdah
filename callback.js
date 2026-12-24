// =========================================
// ВІКНО «ПЕРЕДЗВОНИМО ВАМ» З ЖИВИМ БУДИНКОМ
// Крутиш будинок — вибираєш годину, а дах щоразу міняє колір.
// Відкривається кнопкою #floatingCall. Сам будинок малює callback-3d.js,
// він і картинки з images/callback/house вантажаться лише тоді, коли потрібні.
// =========================================
(() => {
    // Адреса, куди надсилати заявку. Поки вона порожня, заявки НІКУДИ НЕ ЙДУТЬ:
    // на справжньому сайті вікно чесно просить зателефонувати, а на Вашому компʼютері показує пробну відправку.
    const SEND_URL = "";
    const PHONE = "+38 (068) 104-87-67";

    // Робочі години: Пн–Пт, перший дзвінок о 08:30, останній о 16:30, крок пів години
    const FROM = 8.5, LAST = 16.5, DAYS_AHEAD = 90;
    // Додаткові вихідні, коли ніхто не передзвонить. Приклад: ["2027-01-01", "2027-01-07"]
    const DAYS_OFF = [];

    // Кольори даху, по черзі: RAL 7016, 3005, 8017, 6005, 5005, 7024, 8019, 6020, 9005, 9003 (відтінки з каталогу)
    const ROOF = ["#373f43", "#681b27", "#513326", "#07543a", "#07519a", "#45494c", "#3f3a3a", "#354733", "#0a0a0a", "#f4f4f4"];

    const HERE = new URL(".", document.currentScript ? document.currentScript.src : location.href).href, PICS = HERE + "images/callback/house/";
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
    const nowHour = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
    const free = (d, t) => d > today() || same(d, today()) && t > nowHour() + .25;              // година ще не минула
    const works = d => d.getDay() % 6 !== 0 && !DAYS_OFF.includes(iso(d)) && free(d, LAST) && d <= plus(today(), DAYS_AHEAD);  // робочий день, у якому ще є час
    const nearest = () => { const o = []; for (let n = 0; o.length < 4 && n <= DAYS_AHEAD; n++) { const d = plus(today(), n); if (works(d)) o.push(d); } return o; };
    const dayName = d => same(d, today()) ? "Сьогодні" : same(d, plus(today(), 1)) ? "Завтра" : `${WEEK[d.getDay()]}, ${d.getDate()}`;
    const when = () => `${same(S.day, today()) ? "сьогодні" : same(S.day, plus(today(), 1)) ? "завтра" : `${WEEK_ON[S.day.getDay()]}, ${S.day.getDate()} ${MONTHS_OF[S.day.getMonth()]}`} ${Math.floor(S.t) === 11 ? "об" : "о"} ${label(S.t)}`;
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;


    let root = null, days = [], S = null, month = null, back = null, timers = [];
    let M = null, canvas = null, g = FROM, hold = null, end = false, roof = 0, born = 0, opened = 0;      // g — плавна година будинку, hold — година під пальцем
    const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)], later = (f, ms) => timers.push(setTimeout(f, ms));

    const CAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="15" rx="2.5"/><path d="M3.5 10.5h17M8 3v4M16 3v4"/></svg>';

    const html = () => `<div class="cw"><div class="cw-win" role="dialog" aria-modal="true" aria-label="Замовити дзвінок" tabindex="-1">
        <div class="cw-stage"></div><div class="cw-slot" style="background-image:url('${PICS}house.webp')"></div>
        <input class="cw-range" type="range" min="0" max="16" step="1" aria-label="Година дзвінка">
        <form class="cw-form" novalidate>
            <h2><span>Передзвонимо</span> <span>Вам</span></h2>
            <div class="cw-time"><button type="button" data-step="-.5" aria-label="Раніше на пів години"></button><output></output><button type="button" data-step=".5" aria-label="Пізніше на пів години"></button></div>
            <div class="cw-days">${days.map((d, i) => `<button type="button" data-day="${i}">${dayName(d)}</button>`).join("")}<button type="button" class="cw-own" aria-haspopup="dialog" aria-expanded="false">${CAL}<span></span></button></div>
            <label><input class="cw-tel" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="067 000 00 00" aria-label="Ваш номер телефону"></label>
            <button type="submit" class="cw-send">Чекаю на дзвінок</button>
            <div class="cw-err" role="alert"></div>
        </form>
        <div class="cw-ok" aria-live="polite"><p></p><small></small></div>
        <div class="cw-cal" role="dialog" aria-label="Вибір дати"></div>
        <button type="button" class="cw-x" aria-label="Закрити"></button></div></div>`;

    // ---------- стан вікна
    function sync() {
        const own = !days.some(d => same(d, S.day)), r = $(".cw-range"); $(".cw-time output").textContent = label(S.t); r.value = (S.t - FROM) * 2; r.setAttribute("aria-valuetext", when());
        $$("[data-day]").forEach(b => { const on = same(days[b.dataset.day], S.day); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
        $(".cw-own").classList.toggle("on", own); $(".cw-own span").textContent = own ? `${S.day.getDate()} ${MONTHS_OF[S.day.getMonth()]}` : small() ? "Дата" : "Своя дата";
        $$("[data-step]").forEach(b => { const t = S.t + +b.dataset.step; b.disabled = t < FROM || t > LAST || !free(S.day, t); });
    }
    function setTime(t) { t = clamp(Math.round(t * 2) / 2, FROM, LAST); while (!free(S.day, t) && t < LAST) t += .5; const was = S.t; S.t = t; sync(); if (was != null && t !== was) paint(roof + (t > was ? 1 : ROOF.length - 1)); }
    function setDay(d) { S.day = d; setTime(S.t); }
    function paint(i) { roof = i % ROOF.length; if (M) M.color(ROOF[roof]); $(".cw-win").style.setProperty("--cw-roof", ROOF[roof]); }
    const error = t => { $(".cw-err").textContent = t; };

    // ---------- календар
    function drawCalendar(focus) {
        const c = $(".cw-cal"), y = month.getFullYear(), m = month.getMonth(), first = new Date(y, m, 1), last = new Date(y, m + 1, 0).getDate(), t = today(), end = plus(t, DAYS_AHEAD); let cells = "";
        for (let i = (first.getDay() + 6) % 7; i > 0; i--) cells += "<span></span>";
        for (let n = 1; n <= last; n++) { const d = new Date(y, m, n), on = same(d, S.day); cells += `<button type="button" data-date="${n}"${works(d) ? "" : " disabled"}${on ? ' class="on"' : ""} aria-label="${n} ${MONTHS_OF[m]}, ${WEEK_ON[d.getDay()].replace(/^у /, "")}"${on ? ' aria-current="date"' : ""}>${n}</button>`; }
        c.innerHTML = `<header><button type="button" data-month="-1" aria-label="Попередній місяць"${first <= t ? " disabled" : ""}></button><b>${MONTHS[m].replace(/^./, x => x.toUpperCase())} ${y}</b><button type="button" data-month="1" aria-label="Наступний місяць"${new Date(y, m + 1, 1) > end ? " disabled" : ""}></button></header><div class="cw-grid">${["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"].map(w => `<i>${w}</i>`).join("")}${cells}</div>`;
        if (focus) { const b = c.querySelector(focus) || c.querySelector("[data-date]:not(:disabled)"); if (b) b.focus({ preventScroll: true }); }
    }
    function calendar(open) {
        const c = $(".cw-cal"), o = $(".cw-own"), was = c.classList.contains("open"); if (open === was) return; if (was && c.contains(document.activeElement)) o.focus({ preventScroll: true }); c.classList.toggle("open", open); o.setAttribute("aria-expanded", open); if (!open) return;
        error(""); month = new Date(S.day.getFullYear(), S.day.getMonth(), 1); drawCalendar(".on"); const q = $(".cw-win").getBoundingClientRect(), b = o.getBoundingClientRect(), h = c.offsetHeight, under = b.bottom - q.top + 10;
        c.style.left = clamp(b.left - q.left + b.width / 2 - c.offsetWidth / 2, 10, q.width - c.offsetWidth - 10) + "px"; c.style.top = (under + h < q.height - 8 ? under : clamp(b.top - q.top - h - 10, 8, q.height - h - 8)) + "px";
    }
    function calendarKeys(e) {
        const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], b = e.target.closest("[data-date]"); if (!step || !b) return; e.preventDefault();
        let d = plus(new Date(month.getFullYear(), month.getMonth(), +b.dataset.date), step); for (let i = 0; i < 9 && !works(d); i++) d = plus(d, Math.sign(step)); if (!works(d)) return;
        if (d.getMonth() !== month.getMonth()) month = new Date(d.getFullYear(), d.getMonth(), 1); drawCalendar(`[data-date="${d.getDate()}"]`);
    }

    // ---------- номер і відправка
    function phone(v) { let d = v.replace(/\D/g, ""); if (d.startsWith("380")) d = d.slice(2); d = d.slice(0, 10); S.tel = d; $(".cw-tel").value = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8)].filter(Boolean).join(" "); if (d.length === 10) error(""); }
    async function submit(e) {
        e.preventDefault(); calendar(false);
        if (S.tel.length !== 10 || S.tel[0] !== "0") { error("Впишіть 10 цифр, наприклад 067 000 00 00"); $(".cw-tel").focus({ preventScroll: true }); return; }
        const test = window.CALLBACK_TEST || ["localhost", "127.0.0.1"].includes(location.hostname);
        if (!SEND_URL) { if (test) finish("Перевірка: заявку ще нікуди не надіслано"); else error(`Заявки з сайту ще не працюють. Зателефонуйте нам: ${PHONE}`); return; }
        const b = $(".cw-send"), me = root; b.disabled = true; b.textContent = "Надсилаємо…";
        try {
            const r = await fetch(SEND_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: "+38" + S.tel, date: iso(S.day), time: label(S.t), text: `Передзвонити ${when()}` }) });
            if (!r.ok) throw new Error(r.status); if (me === root) finish("");
        } catch (x) { if (me === root) { b.disabled = false; b.textContent = "Чекаю на дзвінок"; error(`Не вдалося надіслати. Спробуйте ще раз або зателефонуйте: ${PHONE}`); } }
    }
    function finish(note) {
        hold = null; end = true; $(".cw-ok p").textContent = `Дякуємо! Передзвонимо ${when()}`.replace(/ (у|о|об) /g, " $1\u00a0").replace(/(\d) (?=[а-яі])/, "$1\u00a0"); $(".cw-ok small").textContent = note; root.classList.add("sent"); $(".cw-x").focus({ preventScroll: true });
        if (M && !calm()) { const last = roof; [1, 3, 4, 2].filter(c => c !== last).concat(last).forEach((c, i) => later(() => paint(c), 300 + i * 1700)); }      // наостанок дах приміряє кілька кольорів
    }

    // ---------- будинок: тягнеш убік — година, вгору чи вниз — нахил
    let lib = null;
    const load = () => lib || (lib = new Promise((ok, no) => { if (window.Maket) return ok(); const s = document.createElement("script"); s.src = HERE + "callback-3d.js"; s.onload = ok; s.onerror = () => { lib = null; s.remove(); no(); }; document.head.append(s); }));
    const warm = () => { load().catch(() => {}); if (warm.done) return; warm.done = ["house", "sky-house", "sky-ground", "lamp-house", "lamp-ground", "wood", "brick", "gravel", "lawn", "grain", "leaves", "fir"].map(n => { const i = new Image(); i.src = PICS + n + ".webp"; return i; }); };
    function house(me) {
        if (me !== root || !window.Maket) return;
        try {
            if (!canvas) { canvas = document.createElement("canvas"); canvas.setAttribute("aria-hidden", "true"); canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); if (root) root.classList.remove("live"); M = null; Maket.stop(); canvas = null; }); }
            $(".cw-stage").append(canvas); let n = 0; g = S.t;
            M = Maket.start(canvas, "k4", { path: PICS, small: small(), calm: calm(), frame: turn, after: () => { if (me === root && ++n > 1 && !Maket.waiting && !root.classList.contains("live")) { root.classList.add("live"); born = performance.now(); if (born - opened < 900 && !calm()) g = Math.max(FROM, S.t - 1.5); } } });
            if (small()) M.el += 3; M.color(ROOF[roof], true);
        } catch (e) { canvas = null; M = null; }      // без 3D лишається картинка, а вікно працює далі
    }
    function turn(m, dt) {
        if (hold != null) g = hold; else if (root.classList.contains("live")) { g += (S.t - g) * (1 - Math.exp(-dt * (performance.now() - born < 1900 ? 2.1 : 7))); if (Math.abs(S.t - g) < .0015) g = S.t; } else g = S.t; m.t = g;
        const s = $(".cw-slot"); return { x: s.offsetLeft, y: s.offsetTop, w: s.offsetWidth, h: s.offsetHeight };
    }
    function drag() {
        const st = $(".cw-stage"); let x = 0, y = 0, t0 = 0, e0 = 0, tilt = false;
        st.addEventListener("pointerdown", e => { if (end || !M) return; calendar(false); st.setPointerCapture(e.pointerId); x = e.clientX; y = e.clientY; t0 = g; e0 = M.el; hold = g; tilt = false; st.classList.add("grab"); });
        st.addEventListener("pointermove", e => { if (hold == null || !M) return; hold = clamp(t0 - (e.clientX - x) / (M.unit * 3.7), FROM, LAST); if (tilt || Math.abs(e.clientY - y) > 14) { tilt = true; M.el = clamp(e0 + (e.clientY - y) * .16, 7, 58); } const t = Math.round(hold * 2) / 2; if (t !== S.t && free(S.day, t)) setTime(t); });
        const up = () => { if (hold == null) return; hold = null; st.classList.remove("grab"); setTime(S.t); }; st.addEventListener("pointerup", up); st.addEventListener("pointercancel", up);
    }

    // ---------- відкрити й закрити
    function open() {
        if (root) root.remove(); timers.forEach(clearTimeout); timers = []; back = document.activeElement; days = nearest(); S = { day: days[0], t: null, tel: "" }; hold = null; end = false; M = null; roof = 0; opened = performance.now();
        const t = document.createElement("template"); t.innerHTML = html().trim(); root = t.content.firstElementChild; document.body.append(root); setTime(10); drag(); const me = root; load().then(() => house(me)).catch(() => {});
        $("form").addEventListener("submit", submit); $(".cw-x").addEventListener("click", close); $(".cw-tel").addEventListener("input", e => phone(e.target.value)); $(".cw-tel").addEventListener("focus", () => calendar(false)); $(".cw-cal").addEventListener("keydown", calendarKeys); $(".cw-range").addEventListener("input", e => setTime(FROM + e.target.value / 2));
        root.addEventListener("pointerdown", e => { if (e.target === root) close(); else if (!e.target.closest(".cw-cal, .cw-own")) calendar(false); });
        root.addEventListener("click", e => {
            const b = e.target.closest("button"); if (!b) return;
            if (b.dataset.day) { calendar(false); setDay(days[b.dataset.day]); }
            else if (b.classList.contains("cw-own")) calendar(!$(".cw-cal").classList.contains("open"));
            else if (b.dataset.step) setTime(S.t + +b.dataset.step);
            else if (b.dataset.month) { month = new Date(month.getFullYear(), month.getMonth() + +b.dataset.month, 1); drawCalendar(`[data-month="${b.dataset.month}"]:not(:disabled)`); }
            else if (b.dataset.date) { setDay(new Date(month.getFullYear(), month.getMonth(), +b.dataset.date)); calendar(false); }
        });
        root.getBoundingClientRect(); root.classList.add("on"); document.body.style.overflow = "hidden"; $(".cw-win").focus({ preventScroll: true });
    }
    function close() { if (!root || !root.classList.contains("on")) return; timers.forEach(clearTimeout); timers = []; const r = root; r.classList.remove("on"); document.body.style.overflow = ""; setTimeout(() => { if (r === root) { if (window.Maket) Maket.stop(); M = null; r.remove(); root = null; } }, 420); if (back && back.focus) back.focus({ preventScroll: true }); }

    addEventListener("keydown", e => {
        if (!root || !root.classList.contains("on")) return;
        if (e.key === "Escape") { if ($(".cw-cal").classList.contains("open")) calendar(false); else close(); return; }
        if (e.key !== "Tab") return; const f = $$("button, input").filter(b => !b.disabled && b.offsetParent && getComputedStyle(b).visibility !== "hidden"), a = f[0], z = f[f.length - 1], now = document.activeElement;
        if (e.shiftKey && (now === a || now === $(".cw-win"))) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && now === z) { e.preventDefault(); a.focus(); }
    });
    addEventListener("resize", () => { if (root) { calendar(false); sync(); } });

    window.callbackWindow = { open, close, get isOpen() { return !!root && root.classList.contains("on"); }, sent() { if (root) finish(""); } };
    const ready = () => { const b = document.getElementById("floatingCall"); if (!b) return; b.addEventListener("click", open); ["pointerenter", "touchstart", "focus"].forEach(n => b.addEventListener(n, warm, { once: true, passive: true })); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
})();
