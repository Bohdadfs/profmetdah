// =========================================
// ВІКНО «ПЕРЕДЗВОНИМО ВАМ»: ВАРІАНТИ Т1–Т10
// =========================================
(() => {
    const make = html => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
    const HANDSET = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>';

    // ---------- робочий час: Пн–Пт 08:30–17:00, дзвінок кожні пів години
    const FROM = 8.5, TO = 17, LAST = 16.5;
    const label = t => `${String(Math.floor(t)).padStart(2, "0")}:${t % 1 ? "30" : "00"}`;
    const WEEK = ["Нд", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"], MONTH = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];
    const dayStart = (d, n = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
    const nowHours = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const isToday = d => iso(d) === iso(new Date());
    const works = d => d.getDay() % 6 !== 0;
    const slots = d => { const o = []; for (let t = FROM; t <= LAST; t += .5) if (!isToday(d) || t > nowHours() + .25) o.push(t); return o; };
    function nearest(count = 3) {                                    // три найближчі робочі дні
        const o = [], base = new Date();
        for (let n = 0; o.length < count; n++) { const d = dayStart(base, n); if (works(d) && slots(d).length) o.push({ d, name: n === 0 ? "Сьогодні" : n === 1 ? "Завтра" : `${WEEK[d.getDay()]}, ${d.getDate()} ${MONTH[d.getMonth()]}` }); }
        return o;
    }
    let days = nearest(), S = {};
    const reset = () => { days = nearest(); S = { day: days[0].d, name: days[0].name, t: 0, phone: "" }; S.t = slots(S.day).find(t => t >= 10) || slots(S.day)[0]; };
    const ON = ["", "у понеділок", "у вівторок", "у середу", "у четвер", "у пʼятницю"];
    const about = t => Math.floor(t) === 11 ? "об" : "о";                       // «о 10:00», але «об 11:00»
    const when = () => `${/,/.test(S.name) ? `${ON[S.day.getDay()]}, ${S.day.getDate()} ${MONTH[S.day.getMonth()]}` : S.name.toLowerCase()} ${about(S.t)}\u00a0${label(S.t)}`;

    // ---------- спільні шматки форми
    const daysHTML = () => `<div class="cb-days" role="radiogroup" aria-label="День">${days.map((x, i) => `<label><input type="radio" name="cbDay" value="${i}"${i ? "" : " checked"}><b>${x.name}</b></label>`).join("")}<label><input type="radio" name="cbDay" value="other"><b>Інша дата</b></label><div class="cb-date" hidden><input type="date" min="${iso(dayStart(new Date(), 1))}" aria-label="Дата"></div></div>`;
    const HOURS = [8.5, 9, 10, 11, 12, 13, 14, 15, 16];
    const hoursHTML = () => `<div class="cb-hours" role="radiogroup" aria-label="Година">${HOURS.map(t => `<label><input type="radio" name="cbHour" value="${t}"><b>${label(t)}</b></label>`).join("")}</div>`;
    const selectHTML = () => `<div class="cb-sel"><select class="cb-hour" aria-label="Година"></select></div>`;
    const phoneHTML = `<div class="cb-phone"><i>+38</i><input type="tel" inputmode="tel" autocomplete="tel-national" placeholder="067 000 00 00" aria-label="Ваш номер телефону"><button type="submit">ЧЕКАЮ НА ДЗВІНОК</button></div>`;
    const errHTML = `<p class="cb-err" role="alert"></p>`, doneHTML = `<div class="cb-done"><svg viewBox="0 0 74 74" aria-hidden="true"><path pathLength="1" d="M14 39 L30 55 L61 20"/></svg><h2></h2><p class="cb-lead"></p></div>`;
    const X = `<button type="button" class="cb-x" aria-label="Закрити"></button>`;
    const TITLE = "Коли Вам передзвонити?", LEAD = "Залиште номер, і ми зателефонуємо точно в цей час.";
    const head = (t = TITLE, l = LEAD) => `<h2>${t}</h2><p class="cb-lead">${l}</p>`;
    const form = inner => `<form class="cb-form" novalidate>${inner}${phoneHTML}${errHTML}</form>${doneHTML}`;
    const win = (inner, extra = "") => `<div class="cb-win" role="dialog" aria-modal="true" aria-label="Замовити дзвінок" tabindex="-1">${inner}</div>${extra}`;

    // дах для Т8
    const roof = () => {
        let rows = ""; const R = 5, H = 150, top = 118, W = 1000;
        for (let r = 0; r < R; r++) { const y0 = 6 + r * (H - 22) / R, y1 = 6 + (r + 1) * (H - 22) / R, k = r / R, k1 = (r + 1) / R, a = top * (1 - k), a1 = top * (1 - k1), n = 20;
            let d = `M${a} ${y0} L${W - a} ${y0} L${W - a1} ${y1}`; const s = (W - 2 * a1) / n;
            for (let i = 0; i < n; i++) { const x = W - a1 - i * s; d += ` Q${x - s * .5} ${y1 + 9} ${x - s} ${y1}`; }
            rows = `<path d="${d}Z" fill="${["#e0353b", "#d8232a", "#cf1a21", "#c4151c", "#b81218"][r]}"/>` + Array.from({ length: n - 1 }, (_, i) => `<path d="M${a + (i + 1) * (W - 2 * a) / n} ${y0} L${a1 + (i + 1) * s} ${y1}" stroke="#8d0c11" stroke-width="2.2" opacity=".55"/>`).join("") + rows.replace(/^/, ""); }
        return `<svg class="cb-roof" viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden="true"><rect x="690" y="-48" width="66" height="70" fill="#3a4047"/><rect x="680" y="-58" width="86" height="13" fill="#23272c"/><path d="M118 6 L882 6 L1000 134 L0 134Z" fill="#b81218"/>${rows}<rect x="108" y="-2" width="784" height="12" rx="6" fill="#8d0c11"/><rect x="0" y="135" width="1000" height="12" fill="#23272c"/></svg>`;
    };
    // циферблат для Т7
    const dial = () => {
        const at = (h, r) => { const a = h / 12 * Math.PI * 2; return [150 + Math.sin(a) * r, 150 - Math.cos(a) * r].map(v => v.toFixed(1)); };
        let t = ""; for (let i = 0; i < 60; i++) { const big = i % 5 === 0, a = at(i / 5, 128), b = at(i / 5, big ? 112 : 121); t += `<path d="M${a} L${b}" stroke="#17191e" stroke-width="${big ? 4 : 1.4}"/>`; }
        const n = [12, 3, 6, 9].map(h => { const p = at(h, 90); return `<text x="${p[0]}" y="${+p[1] + 9}" text-anchor="middle" font-size="26" font-weight="700" fill="#17191e" font-family="Manrope, sans-serif">${h}</text>`; }).join("");
        const p = at(FROM, 143), q = at(TO, 143);
        return `<svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="136" fill="#fff"/><path class="arc" pathLength="1" d="M${p} A143 143 0 1 1 ${q}" fill="none" stroke="#d71920" stroke-width="7"/>${t}${n}<g class="hh" style="transform-origin:150px 150px"><path d="M150 168 L150 82" stroke="#17191e" stroke-width="10" stroke-linecap="round"/></g><g class="mm" style="transform-origin:150px 150px"><path d="M150 174 L150 48" stroke="#d71920" stroke-width="5" stroke-linecap="round"/></g><circle cx="150" cy="150" r="9" fill="#d71920"/></svg>`;
    };

    const VIEW = {
        t11: () => win(`<div class="cb-rig" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="50" y1="0" x2="9" y2="100"/><line x1="50" y1="0" x2="91" y2="100"/></svg></div>` + X + `<div class="cb-body">${form(head() + daysHTML() + hoursHTML())}</div><div class="cb-pack" aria-hidden="true"></div>`),
        t12: () => win(X + `<div class="cb-tiles" aria-hidden="true">${Array.from({ length: innerWidth < 761 ? 70 : 96 }, (_, i) => { const n = innerWidth < 761 ? 7 : 12, r = Math.floor(i / n); return `<i style="--r:${r};--k:${i % n}"></i>`; }).join("")}</div><p class="cb-thanks"></p><div class="cb-body">${form(head() + daysHTML() + hoursHTML())}</div>`),
        t13: () => win(`<div class="cb-steel" aria-hidden="true"></div><div class="cb-coil" aria-hidden="true"></div>` + X + `<div class="cb-body">${form(head() + daysHTML() + hoursHTML())}</div>`),
        t14: () => win(X + `<div class="cb-body">${form(head(TITLE, "Гортайте день і годину стрілками.") + ["День", "Година"].map((n, i) => `<div class="cb-line${i ? " cb-time2" : ""}"><button type="button" aria-label="${n}: назад"></button><div class="cb-flaps" role="status" aria-label="${n}">${`<div class="fl"><div class="a"><b></b></div><div class="z"><b></b></div><div class="fa"><b></b></div><div class="fz"><b></b></div></div>`.repeat(i ? 5 : 8)}</div><button type="button" aria-label="${n}: вперед"></button></div>`).join(""))}</div>`),
        t15: () => win(`<div class="cb-hours cb-fan" role="radiogroup" aria-label="Година">${HOURS.map((t, i) => { const c = [["3005", "#7a1f2d"], ["8004", "#a34a30"], ["8017", "#5b3a2b"], ["6005", "#0b5e42"], ["6020", "#3f543c"], ["5005", "#0a5bab"], ["7016", "#3d474c"], ["7024", "#535a5f"], ["9006", "#b4b8bb", "#17191e"]][i]; return `<label style="--i:${i};--a:${((i - 4) * 4.5).toFixed(1)}deg;--c:${c[1]}${c[2] ? ";--t:" + c[2] : ""}"><input type="radio" name="cbHour" value="${t}"><b>${label(t)}<small><u style="text-decoration:none">RAL </u>${c[0]}</small></b></label>`; }).join("")}</div>` + `<div class="cb-body">${X}${form(head(TITLE, "Виберіть годину на віялі кольорів RAL.") + daysHTML() + `<p class="cb-pickd" aria-live="polite"></p>`)}</div>`),
        t16: () => win(`<div class="cb-plate" aria-hidden="true"></div><svg class="cb-laser" aria-hidden="true"></svg><div class="cb-nozzle" aria-hidden="true"></div>` + X + `<div class="cb-body">${form(head() + daysHTML() + hoursHTML())}</div>`),
        t17: () => win(`<svg class="cb-paint" aria-hidden="true"></svg><div class="cb-roller" aria-hidden="true"></div>` + X + `<div class="cb-body">${form(head() + daysHTML() + hoursHTML())}</div>`),
        t18: () => win(X + `<div class="cb-turn"><div class="cb-back"><div class="cb-body">${form(head() + daysHTML() + hoursHTML())}<button type="button" class="cb-link">Показати контакти</button></div></div><div class="cb-front"><img src="images/logo-light.png" alt="ПрофМетДах"><div><a href="tel:+380681048767">+38 (068) 104-87-67</a><p>Пн–Пт, 08:30–17:00<br>Івано-Франківськ, вул. Джохара Дудаєва, 10 Д<br>profmetdah.if@gmail.com</p></div><button type="button">Передзвоніть мені</button></div></div>`),
        t19: () => win(`<div class="cb-gate l"></div><div class="cb-gate r"></div>` + X + `<div class="cb-body"><form class="cb-form" novalidate><h2>На який номер Вам передзвонити?</h2><div class="cb-phone"><div class="cb-field"><div class="cb-slots" aria-hidden="true"><em>+38</em>${Array.from({ length: 10 }, (_, i) => `<s class="${[3, 6, 8].includes(i) ? "g" : ""}"></s>`).join("")}</div><input type="tel" inputmode="tel" autocomplete="tel-national" aria-label="Ваш номер телефону"></div></div>${errHTML}${daysHTML()}${hoursHTML()}<div class="cb-phone cb-send"><button type="submit">ЧЕКАЮ НА ДЗВІНОК</button></div></form>${doneHTML}</div>`),
        t20: () => win(X + `<div class="cb-body"><form class="cb-form" novalidate><h2>Коли Вам передзвонити?</h2><div class="cb-sel"><select class="cb-dayselect" aria-label="День">${days.map((x, i) => `<option value="${i}">${x.name}</option>`).join("")}<option value="other">Інша дата</option></select></div>${selectHTML()}<div class="cb-date" hidden><input type="date" min="${iso(dayStart(new Date(), 1))}" aria-label="Дата"></div>${phoneHTML}${errHTML}</form>${doneHTML}</div>`),
        t1: () => win(X + `<div class="cb-body"><form class="cb-form" novalidate><div class="cb-say">Передзвоніть мені<br><div class="cb-sel"><select class="cb-dayselect" aria-label="День">${days.map((x, i) => `<option value="${i}">${x.name.replace(/^(Сьогодні|Завтра)/, m => m.toLowerCase())}</option>`).join("")}<option value="other">іншого дня</option></select></div> <em>о</em> ${selectHTML()}</div><div class="cb-date" hidden><input type="date" min="${iso(dayStart(new Date(), 1))}" aria-label="Дата"></div>${phoneHTML}${errHTML}</form>${doneHTML}</div>`),
        t2: () => `<div class="cb-clip">${win(X + `<div class="cb-side"><u style="--i:0"></u><u style="--i:1"></u><u style="--i:2"></u>${HANDSET}</div><div class="cb-body">${form(head() + daysHTML() + hoursHTML())}</div>`)}</div>`,
        t3: () => win(`<div class="cb-box">Телефонуємо Пн–Пт, 08:30–17:00</div>` + X + `<div class="cb-cut"><div class="cb-shut"><p></p></div></div><div class="cb-body">${form(head() + daysHTML() + hoursHTML())}</div>`),
        t4: () => win(`<div class="cb-sheets" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<div style="--i:${i}"><s></s><s></s></div>`).join("")}</div>` + X + `<div class="cb-body">${form(head() + `<div class="cb-row">${daysHTML()}${selectHTML()}</div>`)}</div>`),
        t5: () => win(`<svg class="cb-frame" aria-hidden="true"></svg>` + X + `<div class="cb-body">${form(head(TITLE, "Стрілками пересувайте час на пів години.") + daysHTML() + `<div class="cb-dim"><button type="button" aria-label="Раніше на пів години"></button><output aria-live="polite"></output><button type="button" aria-label="Пізніше на пів години"></button></div>`)}</div>`),
        t6: () => win(X + `<div class="cb-body">${form(head(TITLE, "Витягніть рулетку до потрібної години.") + daysHTML() + `<div class="cb-tape"><input type="range" min="0" max="16" step="1" aria-label="Година"><div class="cb-case"></div><div class="cb-scale"><div class="cb-blade"><output></output></div>${Array.from({ length: 9 }, (_, i) => `<b style="left:${(i + 9 - FROM) / (TO - FROM) * 100}%">${i + 9}</b>`).join("")}</div></div>`)}</div>`),
        t7: () => win(X + `<div class="cb-face">${dial()}</div><div class="cb-body">${form(head(TITLE, "Потягніть стрілку або натисніть на циферблат.") + `<p class="cb-now" aria-live="polite"></p>` + daysHTML())}</div>`),
        t8: () => win(`<div class="cb-wall"></div>${roof()}` + X + `<div class="cb-body"><form class="cb-form" novalidate><div class="cb-top">${head(TITLE, "Впишіть номер, і в будинку засвітяться вікна.")}<div class="cb-row">${daysHTML()}${selectHTML()}</div></div><div class="cb-glass" aria-hidden="true">${"<i></i>".repeat(10)}</div>${phoneHTML}${errHTML}</form>${doneHTML}</div>`),
        t9: () => win(X + `<div class="cb-body">${form(head() + daysHTML() + hoursHTML())}<p class="cb-self">Або зателефонуйте самі, Пн–Пт 08:30–17:00<a href="tel:+380681048767">+38 (068) 104-87-67</a></p></div>`),
        t10: () => win(`<div class="cb-bar">ПрофМетДах<small>Телефонуємо Пн–Пт, 08:30–17:00</small></div>` + X + `<div class="cb-log" aria-live="polite"></div><form class="cb-foot" novalidate>${phoneHTML}${errHTML}</form>`)
    };

    let root = null, kind = "t1", timers = [], last = null;
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];

    function sync() {                                       // показати вибраний час у будь-якому варіанті
        const free = slots(S.day);
        if (!free.includes(S.t)) S.t = free.find(t => t >= S.t) || free[free.length - 1];
        const sel = $(".cb-hour"); if (sel) { sel.innerHTML = free.map(t => `<option value="${t}"${t === S.t ? " selected" : ""}>${label(t)}</option>`).join(""); }
        $$(".cb-hours input").forEach(i => { i.disabled = !free.includes(+i.value); i.checked = +i.value === S.t; });
        const dim = $$(".cb-dim button"); if (dim.length) { $(".cb-dim output").textContent = label(S.t); dim[0].disabled = S.t <= free[0]; dim[1].disabled = S.t >= LAST; }
        const o = $(".cb-say em"); if (o) o.textContent = about(S.t);
        fitText();
        const range = $(".cb-tape input"); if (range) {
            range.value = (S.t - FROM) * 2; const w = (S.t - FROM) / (TO - FROM);
            $(".cb-blade").style.setProperty("--w", root.classList.contains("on") ? w : 0); $(".cb-blade").style.setProperty("--step", $(".cb-scale").clientWidth / (TO - FROM) + "px"); $(".cb-blade output").textContent = label(S.t); root.classList.toggle("low", w < .3);
        }
        const pickd = $(".cb-pickd"); if (pickd) pickd.textContent = `Передзвонимо ${when()}`;
        if (kind === "t14" && root.classList.contains("on")) { board(0, boardDay(), sync.spin); board(1, label(S.t), sync.spin); const b = $$(".cb-line > button"); b[0].disabled = at === 0; b[1].disabled = at === far.length - 1; b[2].disabled = S.t <= free[0]; b[3].disabled = S.t >= LAST; }
        if ($(".cb-face")) { hands(S.t); $(".cb-now").textContent = label(S.t); }
    }
    // Т1: поле рівно таке широке, як вибране слово
    function fitText() {
        if (kind !== "t1") return; const c = document.createElement("canvas").getContext("2d");
        $$(".cb-say select").forEach(e => { const g = getComputedStyle(e); c.font = `${g.fontWeight} ${g.fontSize} Manrope, sans-serif`; const t = e.options[e.selectedIndex].text; e.style.width = c.measureText(t).width + parseFloat(g.letterSpacing || 0) * t.length + 44 + "px"; });
    }
    function hands(t) { $(".hh").style.transform = `rotate(${t * 30}deg)`; $(".mm").style.transform = `rotate(${t * 360}deg)`; }

    function setDay(v) {
        const box = $(".cb-date"); box.hidden = v !== "other"; err(""); fitText();
        if (v === "other") { const f = box.querySelector("input"); if (f.value) useDate(f.value); return; }
        S.day = days[v].d; S.name = days[v].name; S.other = false; sync();
    }
    function useDate(v) {
        const [y, m, d] = v.split("-").map(Number), D = new Date(y, m - 1, d); if (!d) return;
        if (!works(D)) return err("У суботу й неділю ми не працюємо, виберіть будній день"), S.other = "bad";
        S.other = true; S.day = D; S.name = `${WEEK[D.getDay()]}, ${D.getDate()} ${MONTH[D.getMonth()]}`; err(""); sync();
    }
    const err = t => { const e = $(".cb-err"); if (e) e.textContent = t; };

    function format(input) {                                // 067 000 00 00
        let d = input.value.replace(/\D/g, ""); if (d.startsWith("380")) d = d.slice(2); else if (d.startsWith("80") && d.length > 10) d = d.slice(1); d = d.slice(0, 10);
        S.phone = d; input.value = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)].filter(Boolean).join(" ");
        $$(".cb-slots s").forEach((e, i) => { if ((e.textContent || "") !== (d[i] || "")) e.innerHTML = d[i] ? `<b>${d[i]}</b>` : ""; e.classList.toggle("now", i === d.length); e.classList.toggle("full", i < d.length); });
        $$(".cb-glass i").forEach((e, i) => e.classList.toggle("lit", i < d.length)); if (d.length === 10) err("");
    }
    function send(e) {
        if (e) e.preventDefault();
        if (S.phone.length !== 10 || S.phone[0] !== "0") { err("Впишіть 10 цифр, наприклад 067 000 00 00"); $(".cb-phone input").focus(); return; }
        if (S.other === "bad") return err("У суботу й неділю ми не працюємо, виберіть будній день");
        const box = $(".cb-date"); if (box && !box.hidden && !box.querySelector("input").value) return err("Виберіть дату");
        done();
    }
    // Тут підключається справжня відправка. У демці номер нікуди не йде.
    function done() {
        if (kind === "t10") { $(".cb-foot button").disabled = $(".cb-foot input").disabled = true; say("+38 " + ($(".cb-foot input").value || "067 000 00 00"), true); type(`Дякуємо! Передзвонимо ${when()}.`); return; }
        if (kind === "t14") { board(0, "Дякуємо!", true); board(1, label(S.t), true); $("h2").textContent = `Передзвонимо ${when()}`; $(".cb-lead").textContent = `На номер +38 ${$(".cb-phone input").value || "067 000 00 00"}.`; root.classList.add("sent"); return; }
        if (kind === "t12") $(".cb-thanks").textContent = `Дякуємо! Передзвонимо ${when()}`;
        else if (kind === "t3") $(".cb-shut p").textContent = `Дякуємо! Передзвонимо ${when()}`;
        else { $(".cb-done h2").textContent = `Дякуємо! Передзвонимо ${when()}`; $(".cb-done .cb-lead").textContent = `На номер +38 ${$(".cb-phone input").value || "067 000 00 00"}.`; const b = $(".cb-body"); b.style.minHeight = b.offsetHeight + "px"; }
        root.classList.add("sent");
    }

    // ---------- Т10: розмова
    const log = () => $(".cb-log");
    function say(t, me) { const m = make(`<div class="cb-msg${me ? " me" : ""}"></div>`); m.textContent = t; log().append(m); log().scrollTop = 1e5; }
    function type(t, next) { const d = make(`<div class="cb-msg cb-dots"><i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i></div>`); log().append(d); log().scrollTop = 1e5; later(() => { d.remove(); say(t); if (next) later(next, 250); }, 750); }
    function pick(list, on) { const p = make(`<div class="cb-pick"></div>`); list.forEach(([t, v]) => { const b = make(`<button type="button"></button>`); b.textContent = t; b.addEventListener("click", () => { p.remove(); on(v, t); }); p.append(b); }); log().append(p); log().scrollTop = 1e5; }
    function talk() {
        $(".cb-foot input").disabled = $(".cb-foot button").disabled = true;
        const hour = () => type("О котрій годині?", () => pick(HOURS.filter(t => slots(S.day).includes(t)).map(t => [label(t), t]), (t, n) => { S.t = t; say(`${about(t) === "об" ? "Об" : "О"} ${n}`, true); type("На який номер?", () => { const i = $(".cb-foot input"); i.disabled = $(".cb-foot button").disabled = false; i.focus({ preventScroll: true }); }); }));
        type("Добрий день! Коли Вам передзвонити?", () => pick([...days.map((x, i) => [x.name, i])], (i, n) => { S.day = days[i].d; S.name = days[i].name; say(n, true); hour(); }));
    }

    // ---------- Т5: рамка точно по розміру вікна
    function frame() {
        const s = $(".cb-frame"); if (!s) return; const w = s.clientWidth, h = s.clientHeight, m = innerWidth < 761 ? 14 : 26, a = m, b = w - m, c = h - m;
        s.innerHTML = `<path pathLength="1" d="M${a} ${a} H${b} V${c} H${a} Z"/>` + [[0, a, w, a], [0, c, w, c], [a, 0, a, h], [b, 0, b, h]].map((q, i) => `<path class="w" pathLength="1" style="--d:${.1 + i * .12}s" d="M${q[0]} ${q[1]} L${q[2]} ${q[3]}"/>`).join("") + `<path pathLength="1" style="--d:.35s" d="M${a + 9} ${a + 9} H${b - 9} V${c - 9} H${a + 9} Z" stroke-width=".8"/>`;
        s.lastChild.style.strokeWidth = ".9";
    }


    // ---------- Т14: табло з пластин
    const LETTERS = "АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЮЯ0123456789";
    function flip(cell, ch) {
        const q = s => cell.querySelector(s + " b"), old = q(".a").textContent; if (old === ch) return;
        q(".a").textContent = ch; q(".fa").textContent = old; q(".z").textContent = old; q(".fz").textContent = ch;
        const a = cell.querySelector(".fa"), z = cell.querySelector(".fz"), o = { duration: 70, easing: "linear" };
        a.animate([{ visibility: "visible", transform: "rotateX(0)" }, { visibility: "visible", transform: "rotateX(-90deg)" }], o);
        z.animate([{ visibility: "visible", transform: "rotateX(90deg)" }, { visibility: "visible", transform: "none" }], { ...o, delay: 70, fill: "none" }).onfinish = () => { q(".z").textContent = ch; };
    }
    function board(row, text, spin) {
        const cells = [...$$(".cb-flaps")[row].children]; text = text.toUpperCase().slice(0, 8).padEnd(8);
        const id = board[row] = (board[row] || 0) + 1;
        cells.forEach((c, i) => {
            const now = c.querySelector(".a b").textContent; if (!spin && now === text[i]) return;
            const steps = calm() ? 0 : spin ? 5 + Math.floor(i * .8) : 3; for (let n = 0; n <= steps; n++) later(() => { if (id === board[row]) flip(c, n === steps ? text[i] : row ? String(Math.floor(Math.random() * 10)) : LETTERS[Math.floor(Math.random() * LETTERS.length)]); }, (spin ? 250 : 0) + i * 22 + n * 95);
        });
    }
    const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    const boardDay = () => /,/.test(S.name) ? `${WEEK[S.day.getDay()]} ${S.day.getDate()}.${String(S.day.getMonth() + 1).padStart(2, "0")}` : S.name;
    let far = [], at = 0;

    // ---------- Т16 і Т17: шлях лазера й валика по розміру вікна
    function tools() {
        const l = $(".cb-laser"), p = $(".cb-paint"), size = $(".cb-win").offsetWidth + "x" + $(".cb-win").offsetHeight;
        if (root.dataset.size === size) return; root.dataset.size = size;
        if (l) { const w = l.clientWidth, h = l.clientHeight, m = innerWidth < 761 ? 12 : 24, d = `M${m} ${m} H${w - m} V${h - m} H${m} Z`; if (!l.firstChild) l.innerHTML = `<path class="cut" pathLength="1"/><path class="hot" pathLength="1"/>`; [...l.children].forEach(e => e.setAttribute("d", d)); $(".cb-nozzle").style.offsetPath = `path("${d}")`; }
        if (p) { const w = p.clientWidth, h = p.clientHeight, b = h / 3, d = `M-30 ${b / 2} H${w - b * .5} V${b * 1.5} H${b * .5} V${b * 2.5} H${w + 10}`;
            if (p.firstChild) p.innerHTML = ""; p.innerHTML = `<defs><filter id="cbRough" filterUnits="userSpaceOnUse" x="-40" y="-40" width="${w + 80}" height="${h + 80}"><feTurbulence type="fractalNoise" baseFrequency=".012 .16" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="26" xChannelSelector="R" yChannelSelector="G"/></filter><mask id="cbMask" maskUnits="userSpaceOnUse" x="-20" y="-20" width="${w + 40}" height="${h + 40}"><g filter="url(#cbRough)"><path pathLength="1" d="${d}" stroke-width="${b + 8}" stroke-linejoin="miter"/></g></mask></defs><g mask="url(#cbMask)"><rect x="-20" y="-20" width="${w + 40}" height="${h + 40}" fill="#cf1820"/><rect x="-20" y="${b - 5}" width="${w + 40}" height="9" fill="#b5131a" opacity=".55"/><rect x="-20" y="${b * 2 - 5}" width="${w + 40}" height="9" fill="#b5131a" opacity=".55"/></g>`;
            const r = $(".cb-roller"); r.style.setProperty("--rh", b + "px"); r.style.offsetPath = `path("${d}")`; }
    }

    function build(k) {
        timers.forEach(clearTimeout); timers = []; if (root) root.remove(); kind = k; reset();
        root = make(`<div class="cb ${k}"></div>`); root.innerHTML = VIEW[k](); document.body.append(root);
        $(".cb-x").addEventListener("click", close);
        root.addEventListener("pointerdown", e => { if (e.target === root || e.target.classList.contains("cb-clip")) close(); });
        const f = $("form"); f.addEventListener("submit", send);
        const p = $(".cb-phone input"); p.addEventListener("input", () => format(p));
        $$("input[name=cbDay]").forEach(i => i.addEventListener("change", () => setDay(i.value)));
        const ds = $(".cb-dayselect"); if (ds) ds.addEventListener("change", () => setDay(ds.value));
        const di = $(".cb-date input"); if (di) di.addEventListener("change", () => useDate(di.value));
        const hs = $(".cb-hour"); if (hs) hs.addEventListener("change", () => { S.t = +hs.value; sync(); });
        $$(".cb-hours input").forEach(i => i.addEventListener("change", () => { S.t = +i.value; const q = $(".cb-pickd"); if (q) q.textContent = `Передзвонимо ${when()}`; }));
        $$(".cb-dim button").forEach((b, i) => b.addEventListener("click", () => { S.t += i ? .5 : -.5; sync(); }));
        const r = $(".cb-tape input"); if (r) { r.addEventListener("input", () => { root.classList.add("drag"); S.t = Math.max(slots(S.day)[0], FROM + r.value / 2); S.t = Math.min(S.t, LAST); sync(); }); r.addEventListener("change", () => root.classList.remove("drag")); }
        const c = $(".cb-face svg"); if (c) {
            const turnTo = e => { const b = c.getBoundingClientRect(), a = (Math.atan2(e.clientX - b.left - b.width / 2, -(e.clientY - b.top - b.height / 2)) / Math.PI * 6 + 12) % 12; let t = Math.round(a * 2) / 2; if (t < FROM) t += 12; if (t > LAST) t = t < 18.75 ? LAST : FROM; const free = slots(S.day); S.t = free.includes(t) ? t : free.reduce((m, x) => Math.abs(x - t) < Math.abs(m - t) ? x : m, free[0]); sync(); };
            c.addEventListener("pointerdown", e => { c.setPointerCapture(e.pointerId); root.classList.remove("spin"); root.classList.add("drag"); turnTo(e); });
            c.addEventListener("pointermove", e => { if (root.classList.contains("drag")) turnTo(e); });
            ["pointerup", "pointercancel"].forEach(n => c.addEventListener(n, () => root.classList.remove("drag")));
        }
        const nav = $$(".cb-line > button"); if (nav.length) { far = nearest(10); at = 0; const go = n => { at += n; S.day = far[at].d; S.name = far[at].name; sync(); }; nav[0].onclick = () => go(-1); nav[1].onclick = () => go(1); nav[2].onclick = () => { S.t -= .5; sync(); }; nav[3].onclick = () => { S.t += .5; sync(); }; }
        $$(".cb-front button, .cb-link").forEach(b => b.addEventListener("click", () => { timers.forEach(clearTimeout); timers = []; root.classList.toggle("flip"); }));
        if (k === "t19") format(p);
        sync(); if (k === "t7") hands(0); frame(); tools(); if (document.fonts) document.fonts.ready.then(() => { fitText(); frame(); tools(); });
    }
    function open(k = kind) {
        last = document.activeElement; build(k); root.getBoundingClientRect();
        const b = document.getElementById("floatingCall"); if (b && k === "t2") { const q = b.getBoundingClientRect(), z = root.getBoundingClientRect(); root.style.setProperty("--fx", q.left + q.width / 2 - z.left + "px"); root.style.setProperty("--fy", Math.min(q.top + q.height / 2, z.bottom) - z.top + "px"); root.getBoundingClientRect(); }
        tools(); root.getBoundingClientRect(); root.classList.add("on"); if (k !== "t10" && k !== "t20") document.body.style.overflow = "hidden";
        if (k === "t6") { sync(); later(() => root.classList.add("ready"), 1500); }
        if (k === "t7") { root.classList.add("spin"); root.getBoundingClientRect(); later(() => hands(S.t), 250); later(() => root.classList.remove("spin"), 1900); }
        if (k === "t10") later(talk, 350);
        if (k === "t14") { sync.spin = true; sync(); sync.spin = false; }
        if (k === "t15") later(() => root.classList.add("fan"), 1500);
        if (k === "t16" || k === "t17") { root.classList.add("cutting"); later(() => root.classList.remove("cutting"), k === "t16" ? 1400 : 1620); }
        if (k === "t18") later(() => root.classList.add("flip"), 1150);
        if (k === "t19" && matchMedia("(hover: hover)").matches) later(() => $(".cb-phone input").focus({ preventScroll: true }), 900);
        $(".cb-win").focus({ preventScroll: true });
    }
    function close() {
        if (!root || !root.classList.contains("on")) return;
        timers.forEach(clearTimeout); timers = []; root.classList.remove("on", "ready", "sent", "fan", "cutting"); root.classList.add("was"); if (kind === "t6") sync();
        document.body.style.overflow = ""; if (last && last.focus) last.focus({ preventScroll: true });
    }
    document.addEventListener("keydown", e => {
        if (!root || !root.classList.contains("on")) return;
        if (e.key === "Escape") return close();
        if (e.key !== "Tab" || kind === "t10" || kind === "t20") return;       // Tab ходить лише всередині вікна
        const f = $$("button, input, select, a").filter(x => !x.disabled && x.offsetParent), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === a || document.activeElement === $(".cb-win"))) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
    addEventListener("resize", () => { if (root) { frame(); tools(); fitText(); if (kind === "t6") sync(); } });
    window.callbackFx = { open, close, sent() { if (root && root.classList.contains("on")) done(); }, get isOpen() { return !!root && root.classList.contains("on"); } };
})();
