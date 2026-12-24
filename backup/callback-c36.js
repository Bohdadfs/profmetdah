// =========================================
// ВІКНО «КОЛИ ВАМ ПЕРЕДЗВОНИТИ?»
// Лист профнастилу: кожне ребро — пів години, вибране стає червоним.
// Відкривається кнопкою #floatingCall.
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
    const nowHour = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
    const free = (d, t) => d > today() || same(d, today()) && t > nowHour() + .25;              // година ще не минула
    const works = d => d.getDay() % 6 !== 0 && !DAYS_OFF.includes(iso(d)) && free(d, LAST) && d <= plus(today(), DAYS_AHEAD);  // робочий день, у якому ще є час
    const nearest = () => { const o = []; for (let n = 0; o.length < 4 && n <= DAYS_AHEAD; n++) { const d = plus(today(), n); if (works(d)) o.push(d); } return o; };
    const dayName = d => same(d, today()) ? "Сьогодні" : same(d, plus(today(), 1)) ? "Завтра" : `${WEEK[d.getDay()]}, ${d.getDate()}`;
    const when = () => `${same(S.day, today()) ? "сьогодні" : same(S.day, plus(today(), 1)) ? "завтра" : `${WEEK_ON[S.day.getDay()]}, ${S.day.getDate()} ${MONTHS_OF[S.day.getMonth()]}`} ${Math.floor(S.t) === 11 ? "об" : "о"} ${label(S.t)}`;
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

    let root = null, days = [], S = null, month = null, back = null, timers = [], hinted = false;
    let g = FROM, hand = null, used = false, done = 0;      // g — плавний час на листі, hand — час під пальцем
    const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
    const later = (f, ms) => timers.push(setTimeout(f, ms));

    const CAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="15" rx="2.5"/><path d="M3.5 10.5h17M8 3v4M16 3v4"/></svg>';

    function html() {
        const hours = Array.from({ length: 8 }, (_, i) => `<span style="--k:${i * 2 + 1}" data-t="${9 + i}">${9 + i}</span>`).join("");
        return `<div class="cw"><div class="cw-win" role="dialog" aria-modal="true" aria-label="Замовити дзвінок" tabindex="-1"><form novalidate>
            <canvas class="cw-sheet" aria-hidden="true"></canvas>
            <input class="cw-range" type="range" min="0" max="16" step="any" aria-label="Година дзвінка">
            <button type="button" class="cw-x" aria-label="Закрити"></button>
            <h2>Коли Вам передзвонити?</h2>
            <div class="cw-hours" aria-hidden="true">${hours}</div>
            <div class="cw-bar">
                <div class="cw-days">${days.map((d, i) => `<button type="button" data-day="${i}">${dayName(d)}</button>`).join("")}<button type="button" class="cw-own" aria-haspopup="dialog" aria-expanded="false">${CAL}<span></span></button></div>
                <label><input class="cw-tel" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="067 000 00 00" aria-label="Ваш номер телефону"></label>
                <button type="submit" class="cw-send">Чекаю на дзвінок</button>
                <div class="cw-err" role="alert"></div>
                <div class="cw-cal" role="dialog" aria-label="Вибір дати"></div>
            </div>
            <p class="cw-done"></p><div class="cw-sr" aria-live="polite"></div>
        </form></div></div>`;
    }

    // ---------- стан вікна
    function sync() {
        const own = !days.some(d => same(d, S.day)), r = $(".cw-range");
        $$("[data-day]").forEach(b => { const on = same(days[b.dataset.day], S.day); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
        $(".cw-own").classList.toggle("on", own); $(".cw-own span").textContent = own ? `${S.day.getDate()} ${MONTHS_OF[S.day.getMonth()]}` : small() ? "Дата" : "Своя дата";
        $$(".cw-hours span").forEach(e => { e.classList.toggle("on", +e.dataset.t === S.t); e.classList.toggle("off", !free(S.day, +e.dataset.t)); });
        if (hand == null) r.value = (S.t - FROM) * 2; r.setAttribute("aria-valuetext", `${label(S.t)}, ${when()}`);
    }
    function setTime(t) { t = clamp(Math.round(t * 2) / 2, FROM, LAST); while (!free(S.day, t) && t < LAST) t += .5; S.t = t; sync(); }
    function setDay(d) { S.day = d; setTime(S.t); }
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
        const c = $(".cw-cal"), was = c.classList.contains("open"); c.classList.toggle("open", open); $(".cw-own").setAttribute("aria-expanded", open);
        if (open) { used = true; const b = $(".cw-own"); c.style.left = small() ? "" : Math.max(0, Math.min(b.offsetLeft - 60, $(".cw-bar").clientWidth - 324)) + "px"; month = new Date(S.day.getFullYear(), S.day.getMonth(), 1); error(""); drawCalendar(".on"); } else if (was && c.contains(document.activeElement)) $(".cw-own").focus({ preventScroll: true });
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
    function finish(note) { done = .001; root.classList.add("sent"); $(".cw-sr").textContent = `Дякуємо! Передзвонимо ${when()}`; $(".cw-done").textContent = note; $(".cw-x").focus({ preventScroll: true }); }

    // ---------- лист профнастилу
    function sheet() {
        const me = root, c = $(".cw-sheet"), x = c.getContext("2d"), flat = document.createElement("canvas"), q = flat.getContext("2d"), shade = document.createElement("canvas"), win = $(".cw-win"), reel = []; let light = .3, aim = .3, size = "", seen = "", p0 = 0;
        win.addEventListener("pointermove", e => { const b = c.getBoundingClientRect(); aim = (e.clientX - b.left) / b.width; });
        // світло й тінь одного ребра, повторені на всю ширину
        const RIB = [[0, 150], [.10, 158], [.17, 176], [.20, 238], [.30, 232], [.335, 206], [.36, 200], [.60, 192], [.64, 196], [.665, 210], [.70, 96], [.80, 84], [.83, 118], [.90, 140], [1, 150]];
        const metal = (W, P, o) => { shade.width = W; shade.height = 4; const y = shade.getContext("2d"), G = y.createLinearGradient(0, 0, W, 0); for (let i = -1; i <= Math.ceil((W - o) / P); i++) for (const [a, l] of RIB) { const s = (o + (i + a) * P) / W; if (s >= 0 && s <= 1) G.addColorStop(s, `rgb(${l},${l},${l})`); } y.fillStyle = G; y.fillRect(0, 0, W, 4); };
        const draw = n => {
            if (me !== root || !me.isConnected) return; const d = p0 ? Math.min(.05, (n - p0) / 1000) : 0; p0 = n; requestAnimationFrame(draw);
            // плавний хід години
            const to = hand == null ? S.t : hand; g += (to - g) * (calm() ? 1 : 1 - Math.exp(-d * (hand == null ? 6 : used ? 18 : 3.4))); if (Math.abs(to - g) < .003) g = to; light += (aim - light) * (1 - Math.exp(-d * 4)); if (done) done = Math.min(1.6, done + (calm() ? 9 : d * .8));
            const R = Math.min(devicePixelRatio || 1, 1.5), W = Math.round(c.clientWidth * R), H = Math.round(c.clientHeight * R), sm = small(), N = 17, P = W / (N + (sm ? .6 : 1.4)), o = (W - N * P) / 2, bend = Math.min(P * .16, 13 * R) * (done ? .4 : 1); if (!W || !H) return;
            if (size !== W + "x" + H) { size = W + "x" + H; c.width = flat.width = W; c.height = flat.height = H; metal(W, P, o); win.style.setProperty("--P", P / R + "px"); win.style.setProperty("--o", o / R + "px"); seen = ""; }
            const txt = label(clamp(Math.round(g * 2) / 2, FROM, LAST)).replace(":", ""); let moving = false; for (let i = 0; i < 4; i++) { const r = reel[i] || (reel[i] = { a: txt[i], b: txt[i], k: 1 }); if (r.b !== txt[i] && r.k >= 1) { r.a = r.b; r.b = txt[i]; r.k = 0; } if (r.k < 1) { r.k = Math.min(1, r.k + (calm() ? 1 : d * 5.5)); moving = true; } }
            const key = [g.toFixed(3), light.toFixed(3), done.toFixed(3)].join(); if (key === seen && !moving) return; seen = moving ? "" : key;      // нічого не змінилось — не малюємо
            // 1. плоский малюнок фарбою
            q.fillStyle = "#4a535c"; q.fillRect(0, 0, W, H); const f = (g - FROM) * 2; q.fillStyle = "#c4141b"; for (let i = 0; i < N; i++) { const a = done ? smooth(0, 1, done * 2.2 - Math.abs(i - f) * .09) : clamp(1 - Math.abs(i - f), 0, 1); if (a > .01) { q.globalAlpha = a; q.fillRect(o + (i + .17) * P, 0, P * .66, H); } } q.globalAlpha = 1;
            q.fillStyle = "#f4f5f5"; q.textAlign = "center"; q.textBaseline = "alphabetic";
            if (!done) {
                const fs = sm ? Math.min(W * .335, H * .26) : Math.min(W * .30, H * .55), dw = fs * .60, cw = fs * .30, y = H * (sm ? .43 : .60) + fs * .02, x0 = W / 2 - (4 * dw + cw) / 2; q.font = `800 ${fs}px Manrope, sans-serif`; q.save(); q.beginPath(); q.rect(0, y - fs * .80, W, fs * .88); q.clip();
                reel.forEach((r, i) => { const k = smooth(0, 1, r.k), X = x0 + dw * (i + .5) + (i > 1 ? cw : 0); q.fillText(r.b, X, y + (1 - k) * fs * .9); if (k < 1) q.fillText(r.a, X, y - k * fs * .9); }); q.fillText(":", x0 + dw * 2 + cw / 2, y - fs * .045); q.restore();
            } else {
                const w = when(), cut = w.lastIndexOf(" о"), L = sm ? ["Дякуємо!", "Передзвонимо", ...w.slice(0, cut).split(", "), w.slice(cut + 1)] : ["Дякуємо! Передзвонимо", w]; q.font = "800 100px Manrope, sans-serif"; const fs = Math.min(100 * W * (sm ? .86 : .80) / Math.max(...L.map(t => q.measureText(t).width)), H * (sm ? .11 : .22)); q.font = `800 ${fs}px Manrope, sans-serif`; q.globalAlpha = smooth(.25, .9, done); L.forEach((t, i) => q.fillText(t, W / 2, H / 2 + (i - (L.length - 1) / 2) * fs * 1.12 + fs * .35)); q.globalAlpha = 1;
            }
            // 2. згинаємо малюнок по ребрах
            x.globalCompositeOperation = "source-over"; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(flat, 0, 0); const seg = (a, b, ya, yb) => { a = Math.max(0, a); b = Math.min(W, b); const w = b - a; if (w <= 0) return; const k = (yb - ya) / w; x.setTransform(1, k, 0, 1, 0, ya - a * k); x.drawImage(flat, a, 0, Math.min(w + .6, W - a), H, a, 0, Math.min(w + .6, W - a), H); };
            for (let i = -1; i <= N; i++) { const s = o + i * P; seg(s + .17 * P, s + .335 * P, 0, -bend); seg(s + .335 * P, s + .665 * P, -bend, -bend); seg(s + .665 * P, s + .83 * P, -bend, 0); } x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(flat, 0, H - bend - 1, W, bend + 1, 0, H - bend - 1, W, bend + 1);
            // 3. тіні ребер і відблиск за мишкою
            x.globalCompositeOperation = "multiply"; x.globalAlpha = done ? 1 - .42 * smooth(.2, 1, done) : 1; x.drawImage(shade, 0, 0, W, 4, 0, 0, W, H); x.globalAlpha = 1; let G = x.createLinearGradient(0, 0, 0, H); G.addColorStop(0, "#d9dde0"); G.addColorStop(.35, "#fff"); G.addColorStop(1, "#8b9094"); x.fillStyle = G; x.fillRect(0, 0, W, H);
            x.globalCompositeOperation = "screen"; G = x.createRadialGradient(light * W, H * .30, 0, light * W, H * .30, Math.max(W, H) * .42); G.addColorStop(0, "rgba(120,130,140,.42)"); G.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = G; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "source-over";
        };
        requestAnimationFrame(draw);
    }

    // ---------- відкрити й закрити
    function open() {
        if (root) root.remove(); timers.forEach(clearTimeout); timers = []; back = document.activeElement; days = nearest(); S = { day: days[0], t: 10, tel: "" }; g = FROM; hand = null; used = false; done = 0;
        const t = document.createElement("template"); t.innerHTML = html().trim(); root = t.content.firstElementChild; document.body.append(root); setTime(10); sheet();
        const r = $(".cw-range"), drop = () => { if (hand != null) { hand = null; sync(); } };
        r.addEventListener("pointerdown", () => { used = true; calendar(false); }); r.addEventListener("input", () => { used = true; hand = FROM + r.value / 2; setTime(hand); }); ["change", "pointerup", "pointercancel"].forEach(n => r.addEventListener(n, drop));
        r.addEventListener("keydown", e => { const d = { ArrowRight: .5, ArrowUp: .5, ArrowLeft: -.5, ArrowDown: -.5 }[e.key]; if (d) { e.preventDefault(); used = true; hand = null; setTime(S.t + d); } });
        $("form").addEventListener("submit", submit); $(".cw-x").addEventListener("click", close); $(".cw-tel").addEventListener("input", e => phone(e.target.value)); $(".cw-tel").addEventListener("focus", () => calendar(false)); $(".cw-cal").addEventListener("keydown", calendarKeys);
        root.addEventListener("pointerdown", e => { if (e.target === root) close(); else if (!e.target.closest(".cw-cal, .cw-own")) calendar(false); });
        root.addEventListener("click", e => {
            const b = e.target.closest("button"); if (!b) return;
            if (b.dataset.day) { calendar(false); setDay(days[b.dataset.day]); }
            else if (b.classList.contains("cw-own")) calendar(!$(".cw-cal").classList.contains("open"));
            else if (b.dataset.month) { month = new Date(month.getFullYear(), month.getMonth() + +b.dataset.month, 1); drawCalendar(`[data-month="${b.dataset.month}"]:not(:disabled)`); }
            else if (b.dataset.date) { setDay(new Date(month.getFullYear(), month.getMonth(), +b.dataset.date)); calendar(false); }
        });
        root.getBoundingClientRect(); root.classList.add("on"); document.body.style.overflow = "hidden"; $(".cw-win").focus({ preventScroll: true });
        // першого разу червоне ребро саме трохи зрушує: видно, що його можна тягнути
        if (!hinted && !calm()) { hinted = true; later(() => { if (!used) hand = Math.min(LAST, S.t + 2); }, 2100); later(() => { if (!used) drop(); }, 3300); }
    }
    function close() { if (!root || !root.classList.contains("on")) return; timers.forEach(clearTimeout); timers = []; const r = root; r.classList.remove("on"); document.body.style.overflow = ""; setTimeout(() => { if (r === root) { r.remove(); root = null; } }, 420); if (back && back.focus) back.focus({ preventScroll: true }); }

    addEventListener("keydown", e => {
        if (!root || !root.classList.contains("on")) return;
        if (e.key === "Escape") { if ($(".cw-cal").classList.contains("open")) calendar(false); else close(); return; }
        if (e.key !== "Tab") return; const f = $$("button, input").filter(b => !b.disabled && b.offsetParent && getComputedStyle(b).visibility !== "hidden"), a = f[0], z = f[f.length - 1], now = document.activeElement;
        if (e.shiftKey && (now === a || now === $(".cw-win"))) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && now === z) { e.preventDefault(); a.focus(); }
    });
    addEventListener("resize", () => { if (root) sync(); });

    window.callbackWindow = { open, close, get isOpen() { return !!root && root.classList.contains("on"); }, sent() { if (root) finish(""); } };
    const ready = () => { const b = document.getElementById("floatingCall"); if (b) b.addEventListener("click", open); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
})();
