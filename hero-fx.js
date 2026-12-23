// =========================================
// ДОПОВНЕННЯ ДО ГОЛОВНОГО БАНЕРА (Г1–Г12)
// =========================================
document.addEventListener("DOMContentLoaded", () => {
    const root = document.documentElement;
    const hero = document.querySelector(".hero-slider");
    if (!hero) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const slides = [...hero.querySelectorAll(".hero-slide")];
    const first = slides[0], text = first.querySelector(".hero-slide-content");
    const has = f => (root.dataset.hx || "").split(" ").includes(f);
    const make = html => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
    const CATALOG = "products-catalog/products-catalog.html";

    // ---------- слайдер (той самий порядок і час, що в script.js) + пауза
    const number = document.getElementById("currentSlide");
    let index = 0, timer = 0, hold = false, onShow = [];
    const length = i => i === 0 ? 8500 : 5000;
    const plan = ms => { clearTimeout(timer); if (!hold) timer = setTimeout(() => show(index + 1), ms || length(index)); };
    function show(i) {
        slides[index].classList.remove("active");
        index = (i + slides.length) % slides.length;
        slides[index].classList.add("active");
        if (number) number.textContent = String(index + 1).padStart(2, "0");
        plan(); onShow.forEach(f => f());
    }
    hero.querySelector(".hero-next").addEventListener("click", () => show(index + 1));
    hero.querySelector(".hero-prev").addEventListener("click", () => show(index - 1));
    const busy = () => plan(20000);           // людина щось вибирає — слайд не тікає 20 секунд

    // ---------- розмітка
    const pic = make(`<svg class="hx-pic" aria-hidden="true"><defs>
        <radialGradient id="hxg"><stop offset="0"/><stop offset=".62"/><stop offset="1" stop-opacity="0"/></radialGradient>
        <mask id="hxm" maskUnits="userSpaceOnUse" x="0" y="0" width="1672" height="941"><rect width="1672" height="941" fill="#fff"/><g class="hx-lamps">
            <ellipse cx="250" cy="790" rx="150" ry="130"/><ellipse cx="818" cy="850" rx="210" ry="130"/><ellipse cx="470" cy="560" rx="270" ry="420"/>
            <ellipse cx="1100" cy="640" rx="190" ry="330"/><ellipse cx="730" cy="640" rx="270" ry="420"/><ellipse cx="1480" cy="640" rx="430" ry="420"/></g></mask></defs>
        <g class="hx-roofs"></g><image class="hx-off" width="1672" height="941" mask="url(#hxm)"/></svg>`);
    const draw = make(`<div class="hx hx-draw" aria-hidden="true"><svg><path class="k" pathLength="1" style="--d:0s;--t:0.9s" d="M558 138 L700 158 L900 190 L1245 230"/><path class="k" pathLength="1" style="--d:0.2s;--t:1s" d="M558 138 L748 281 L925 421"/><path class="k" pathLength="1" style="--d:0.2s;--t:1s" d="M558 138 L430 325 L296 527"/><path class="k" pathLength="1" style="--d:0.9s;--t:0.6s" d="M1245 230 L1239 239 L1025 438"/><path class="k" pathLength="1" style="--d:1.0s;--t:1s" d="M925 421 L1000 433 L1025 438 L1152 406 L1425 356 L1672 314"/><path class="k" pathLength="1" style="--d:0.6s;--t:1s" d="M970 199 L1080 161"/><path class="k" pathLength="1" style="--d:0.8s;--t:1.1s" d="M1197 120 L1357 62 L1526 0"/><path class="" pathLength="1" style="--d:1.0s;--t:0.7s" d="M1081 199 L1079 93 L1076 72 L1124 47 L1201 67 L1197 137 L1172 152 L1125 186 L1081 199"/><path class="" pathLength="1" style="--d:1.2s;--t:0.6s" d="M1079 93 L1124 82 L1198 92"/><path class="" pathLength="1" style="--d:0.8s;--t:0.8s" d="M558 208 L431 390 L312 558 L428 563"/><path class="" pathLength="1" style="--d:0.9s;--t:0.8s" d="M558 208 L717 335 L875 468"/><path class="" pathLength="1" style="--d:1.2s;--t:0.4s" d="M296 527 L300 558 L312 558"/><path class="" pathLength="1" style="--d:1.5s;--t:0.8s" d="M636 149 L982 430"/><path class="" pathLength="1" style="--d:1.57s;--t:0.8s" d="M702 158 L1038 426"/><path class="" pathLength="1" style="--d:1.64s;--t:0.8s" d="M767 169 L1065 401"/><path class="" pathLength="1" style="--d:1.71s;--t:0.8s" d="M831 179 L1090 377"/><path class="" pathLength="1" style="--d:1.78s;--t:0.8s" d="M893 189 L1114 355"/><path class="" pathLength="1" style="--d:1.85s;--t:0.8s" d="M951 197 L1137 334"/><path class="" pathLength="1" style="--d:1.92s;--t:0.8s" d="M1007 203 L1159 313"/><path class="" pathLength="1" style="--d:1.99s;--t:0.8s" d="M1057 209 L1178 295"/><path class="" pathLength="1" style="--d:2.06s;--t:0.8s" d="M1107 214 L1197 278"/><path class="" pathLength="1" style="--d:1.7s;--t:0.9s" d="M1313 78 L1112 215"/><path class="" pathLength="1" style="--d:1.77s;--t:0.9s" d="M1381 53 L1141 218"/><path class="" pathLength="1" style="--d:1.84s;--t:0.9s" d="M1434 33 L1163 221"/><path class="" pathLength="1" style="--d:1.91s;--t:0.9s" d="M1494 11 L1191 224"/><path class="" pathLength="1" style="--d:1.98s;--t:0.9s" d="M1541 0 L1220 227"/><path class="" pathLength="1" style="--d:2.05s;--t:0.9s" d="M1575 0 L1219 255"/><path class="" pathLength="1" style="--d:2.12s;--t:0.9s" d="M1615 0 L1073 392"/><path class="" pathLength="1" style="--d:2.19s;--t:0.9s" d="M1653 0 L1082 419"/><path class="" pathLength="1" style="--d:2.26s;--t:0.9s" d="M1672 21 L1156 405"/><path class="" pathLength="1" style="--d:2.33s;--t:0.9s" d="M1672 61 L1237 391"/><path class="" pathLength="1" style="--d:2.4s;--t:0.9s" d="M1672 107 L1327 374"/><path class="" pathLength="1" style="--d:2.47s;--t:0.9s" d="M1672 163 L1429 355"/><path class="" pathLength="1" style="--d:2.54s;--t:0.9s" d="M1672 229 L1538 337"/><path class="l" pathLength="1" style="--d:2.3s;--t:0.4s" d="M870 186 L800 116"/><path class="l" pathLength="1" style="--d:2.5s;--t:0.4s" d="M462 273 L352 176"/><path class="l" pathLength="1" style="--d:2.7s;--t:0.4s" d="M1140 332 L1262 292"/><path class="l" pathLength="1" style="--d:2.9s;--t:0.4s" d="M1330 374 L1376 452"/><path class="l" pathLength="1" style="--d:3.1s;--t:0.4s" d="M1560 408 L1580 486"/></svg></div>`);
    const points = make(`<div class="hx hx-points"></div>`);
    const overlay = first.querySelector(".hero-slide-overlay");
    overlay.before(pic); overlay.after(draw, points);

    const btn = make(`<div class="hx hx-btn"><a class="hero-order-btn" href="${CATALOG}">ДИВИТИСЬ КАТАЛОГ</a><a class="hx-tel" href="tel:+380681048767"><i class="fa-solid fa-phone"></i>+38 (068) 104-87-67</a></div>`);
    const line = make(`<svg class="hx hx-line" viewBox="0 0 300 30" aria-hidden="true"><path/></svg>`);
    text.querySelector(".hero-red-line").after(line); text.append(btn);

    const tape = make(`<div class="hx hx-tape"><ul><li><b>129</b>товарів у каталозі</li><li><b>17</b>кольорів RAL</li><li>Власне виробництво</li><li>Монтаж покрівель, огорож і фасадів</li></ul></div>`);
    const cats = make(`<div class="hx hx-cats"><nav aria-label="Розділи каталогу">${[["Металочерепиця", "9 видів", "M0 30.0 L2 29.4 L4 27.5 L6 24.6 L8 21.0 L10 17.0 L12 13.0 L14 9.4 L16 6.5 L18 4.6 L20 4.0 L22 4.6 L24 6.5 L26 9.4 L28 13.0 L30 17.0 L32 21.0 L34 24.6 L36 27.5 L38 29.4 L40 30.0 L42 29.4 L44 27.5 L46 24.6 L48 21.0 L50 17.0 L52 13.0 L54 9.4 L56 6.5 L58 4.6 L60 4.0 L62 4.6 L64 6.5 L66 9.4 L68 13.0 L70 17.0 L72 21.0 L74 24.6 L76 27.5 L78 29.4 L80 30.0 L82 29.4 L84 27.5 L86 24.6 L88 21.0 L90 17.0 L92 13.0 L94 9.4 L96 6.5 L98 4.6 L100 4.0 L102 4.6 L104 6.5 L106 9.4 L108 13.0 L110 17.0 L112 21.0 L114 24.6 L116 27.5 L118 29.4 L120 30.0 L122 29.4 L124 27.5 L126 24.6 L128 21.0 L130 17.0 L132 13.0 L134 9.4 L136 6.5 L138 4.6 L140 4.0 L142 4.6 L144 6.5 L146 9.4 L148 13.0 L150 17.0 L152 21.0 L154 24.6 L156 27.5 L158 29.4 L160 30.0 L162 29.4 L164 27.5 L166 24.6 L168 21.0 L170 17.0 L172 13.0 L174 9.4 L176 6.5 L178 4.6 L180 4.0 L182 4.6 L184 6.5 L186 9.4 L188 13.0 L190 17.0 L192 21.0 L194 24.6 L196 27.5 L198 29.4 L200 30.0 L202 29.4 L204 27.5 L206 24.6 L208 21.0 L210 17.0 L212 13.0 L214 9.4 L216 6.5 L218 4.6 L220 4.0 L222 4.6 L224 6.5 L226 9.4 L228 13.0 L230 17.0 L232 21.0 L234 24.6 L236 27.5 L238 29.4 L240 30.0"], ["Профнастил", "12 видів", "M0.0 30 L8.5 30 L14.5 2 L25.5 2 L31.5 30 L40.0 30 L48.5 30 L54.5 2 L65.5 2 L71.5 30 L80.0 30 L88.5 30 L94.5 2 L105.5 2 L111.5 30 L120.0 30 L128.5 30 L134.5 2 L145.5 2 L151.5 30 L160.0 30 L168.5 30 L174.5 2 L185.5 2 L191.5 30 L200.0 30 L208.5 30 L214.5 2 L225.5 2 L231.5 30 L240.0 30"], ["Фасадні рішення", "6 видів", "M0.0 28 L5.0 28 L7.5 15 L16.5 15 L19.0 28 L24.0 28 L29.0 28 L31.5 15 L40.5 15 L43.0 28 L48.0 28 L53.0 28 L55.5 15 L64.5 15 L67.0 28 L72.0 28 L77.0 28 L79.5 15 L88.5 15 L91.0 28 L96.0 28 L101.0 28 L103.5 15 L112.5 15 L115.0 28 L120.0 28 L125.0 28 L127.5 15 L136.5 15 L139.0 28 L144.0 28 L149.0 28 L151.5 15 L160.5 15 L163.0 28 L168.0 28 L173.0 28 L175.5 15 L184.5 15 L187.0 28 L192.0 28 L197.0 28 L199.5 15 L208.5 15 L211.0 28 L216.0 28 L221.0 28 L223.5 15 L232.5 15 L235.0 28 L240.0 28"], ["Комплектуючі", "102 товари", "M4 6 H12 V10 A28 22 0 0 0 68 10 V2 H74 M100 32 L100 24 L150 4 L200 24 L200 32 M222 32 V6 H240"]].map(c => `<a href="${CATALOG}"><svg viewBox="0 0 240 34" preserveAspectRatio="none"><path d="${c[2]}"/></svg><b>${c[0]}</b><small>${c[1]}</small></a>`).join("")}</nav></div>`);
    const RAL = [["7024", "сірий графіт", "#45494c"], ["3005", "вишневий", "#681b27"], ["8017", "шоколад", "#513326"], ["6005", "зелений мох", "#07543a"], ["5005", "синій", "#07519a"], ["8004", "теракотовий", "#8e402a"], ["9006", "сріблястий", "#a5a5a5"]];
    const ral = make(`<div class="hx hx-ral"><p></p><div class="hx-sheets">${RAL.map(c => `<button type="button" style="--c:${c[2]}" aria-label="RAL ${c[0]}, ${c[1]}"></button>`).join("")}</div></div>`);
    const calc = make(`<div class="hx hx-calc"><form><svg viewBox="0 0 150 84" aria-hidden="true"><path class="a"/><path class="b"/><path class="r"/></svg>
        <label>Довжина даху<b></b><input type="range" min="4" max="24" step="0.5" value="12"></label>
        <label>Довжина схилу<b></b><input type="range" min="2" max="12" step="0.5" value="6"></label>
        <div class="hx-two"><button type="button">1 схил</button><button type="button" class="on">2 схили</button></div>
        <output></output><a class="hero-order-btn" href="#contacts">ЗАПИТАТИ ЦІНУ</a></form></div>`);
    first.append(tape, ral, calc);
    const names = make(`<div class="hx hx-names">${["Металеві рішення", "Профнастил", "Металочерепиця", "Комплектуючі"].map(n => `<button type="button">${n}</button>`).join("")}</div>`);
    hero.append(cats, names);

    // ---------- накладки лягають точно на фото за будь-якого розміру вікна
    const W = 1672, H = 941; let S = 1, vx = 0, vy = 0;
    const px = (x, y) => [(x - vx) * S, (y - vy) * S];
    const placed = [];
    function fit() {
        const w = hero.clientWidth, h = hero.clientHeight;
        S = Math.max(w / W, h / H); vx = (W - w / S) / 2; vy = (H - h / S) * (has("up") ? 0 : .5);
        const box = `${vx} ${vy} ${w / S} ${h / S}`;
        pic.setAttribute("viewBox", box); draw.firstElementChild.setAttribute("viewBox", box);
        const r = text.getBoundingClientRect(), o = hero.getBoundingClientRect();
        const T = { l: r.left - o.left - 14, r: r.left - o.left + Math.min(r.width, 720), t: r.top - o.top - 30, b: r.bottom - o.top + 20 };
        placed.forEach(p => {
            const [x, y] = px(...(w < 761 && p.small || [p.x, p.y])); p.el.style.left = x + "px"; p.el.style.top = y + "px"; p.px = x; p.py = y;
            const m = p.m || 0;
            p.el.classList.toggle("off", x < 24 + m || x > w - 24 - m || y < 96 || y > h - 60 || (x + m > T.l && x - m < T.r && y > T.t && y < T.b));
            if (p.lead) p.lead.style.display = p.el.classList.contains("off") ? "none" : "";
        });
        draw.style.setProperty("--u", 1 / S);
    }
    addEventListener("resize", fit);

    // ---------- Г4 колір даху
    let shade = 0, auto = 0;
    const roofs = pic.querySelector(".hx-roofs"), sheets = [...ral.querySelectorAll("button")], caption = ral.querySelector("p");
    const roofImage = i => {
        const id = "hxr" + RAL[i][0]; let e = document.getElementById(id);
        if (!e) { e = document.createElementNS("http://www.w3.org/2000/svg", "image"); e.id = id; e.setAttribute("class", "hx-roof"); e.setAttribute("href", `images/hero/roof-${RAL[i][0]}.webp`); e.setAttribute("x", 540); e.setAttribute("width", 1132); e.setAttribute("height", 445); roofs.append(e); e.getBoundingClientRect(); }
        return e;
    };
    function paint(i) {
        shade = i;
        const now = i ? roofImage(i) : null;
        clearTimeout(paint.t);
        if (now && roofs.lastChild !== now) { now.classList.remove("on"); roofs.append(now); now.getBoundingClientRect(); }   // новий колір лягає зверху
        if (now) now.classList.add("on");
        paint.t = setTimeout(() => [...roofs.children].forEach(e => e !== now && e.classList.remove("on")), i ? 750 : 0);      // старий зникає під ним
        sheets.forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-pressed", k === i); });
        caption.innerHTML = `Дах у кольорі <b>RAL ${RAL[i][0]}</b>, ${RAL[i][1]}`;
    }
    sheets.forEach((b, i) => { b.addEventListener("click", () => { clearInterval(auto); auto = 0; busy(); paint(i); }); });

    // ---------- Г5 креслення
    const TAGS = [{"t": "Коник", "x": 800, "y": 116, "d": 2.6}, {"t": "Вітрова планка", "x": 352, "y": 176, "d": 2.8}, {"t": "Єндова", "x": 1262, "y": 292, "d": 3.0}, {"t": "Ринва", "x": 1376, "y": 452, "d": 3.2}, {"t": "Софіт", "x": 1580, "y": 486, "d": 3.4}];
    const leads = [...draw.querySelectorAll(".l")];
    TAGS.forEach((t, i) => { const e = make(`<i style="--d:${t.d}s">${t.t}</i>`); draw.append(e); placed.push({ el: e, x: t.x, y: t.y, m: 40, lead: leads[i] }); });
    let drawT = [];
    function redraw() {
        drawT.forEach(clearTimeout); draw.classList.remove("go");
        const run = () => { draw.classList.add("go"); if (hold) drawT = [setTimeout(() => draw.classList.remove("go"), 10500), setTimeout(run, 12500)]; };
        drawT = [setTimeout(run, 900)];
    }

    // ---------- Г6 точки
    const SPOTS = [
        [1330, 250, "Покрівля", "Металочерепиця і профнастил", 965, 250],
        [1236, 402, "Водостік", "Металеві та ПВХ системи"],
        [1530, 440, "Підшивка даху", "Софіт ASKO NEO, суцільний і перфорований"],
        [960, 560, "Фасад", "Стіновий профнастил", 893, 712],
        [612, 176, "Планки", "Коники, вітрові планки, захист карнизу", 690, 163]];
    let spotT = 0, spot = -1;
    const cards = SPOTS.map((s, i) => {
        const b = make(`<button type="button" aria-label="${s[2]}"></button>`), c = make(`<a class="hx-card" href="${CATALOG}"><b>${s[2]}</b><small>${s[3]}</small><u>Дивитись у каталозі</u></a>`);
        points.append(b, c); const p = { el: b, x: s[0], y: s[1], small: s[4] ? [s[4], s[5]] : null, card: c, b }; placed.push(p);
        const pick = () => { clearInterval(spotT); spotT = 0; busy(); open(i); };
        b.addEventListener("click", pick); b.addEventListener("pointerenter", pick);
        return p;
    });
    function open(i) {
        spot = i;
        cards.forEach((p, k) => {
            const on = k === i && !p.b.classList.contains("off"); p.b.classList.toggle("on", on); p.card.classList.toggle("on", on);
            if (on) {
                const w = hero.clientWidth, h = hero.clientHeight, cw = p.card.offsetWidth, ch = p.card.offsetHeight;
                p.card.style.left = (p.px + 28 + cw > w - 86 ? Math.max(12, p.px - cw - 28) : p.px + 28) + "px";
                p.card.style.top = Math.min(Math.max(p.py - 34, 92), h - ch - 16) + "px";
            }
        });
    }
    const nextSpot = () => { for (let n = 1; n <= cards.length; n++) { const i = (spot + n) % cards.length; if (!cards[i].b.classList.contains("off")) return open(i); } };

    // ---------- Г7 світло
    const off = pic.querySelector(".hx-off"), lamps = [...pic.querySelectorAll(".hx-lamps ellipse")]; let nightA = [];
    lamps.forEach(l => { l.setAttribute("fill", "url(#hxg)"); l.setAttribute("opacity", 0); });
    function lights() {
        nightA.forEach(cancelAnimationFrame); nightA = [];
        if (!has("night") || calm) { off.style.opacity = 0; return; }
        if (!off.getAttribute("href")) off.setAttribute("href", "images/hero/banner-off.webp");
        const t0 = performance.now(), at = [1.2, 1.7, 2.4, 3.1, 3.9, 4.7], id = lights.id = (lights.id || 0) + 1;
        const flick = t => t < 0 ? 0 : t < .09 ? .7 : t < .17 ? .15 : t < .26 ? .85 : t < .33 ? .4 : Math.min(1, .6 + (t - .33) * 1.2);
        const tick = now => {
            if (id !== lights.id || !has("night")) return;
            const t = (now - t0) / 1000;
            lamps.forEach((l, i) => l.setAttribute("opacity", flick(t - at[i]).toFixed(3)));
            off.style.opacity = t < 5.2 ? Math.min(1, t * 3 + (lights.warm ? 0 : 1)) : Math.max(0, 1 - (t - 5.2) / 1.1);
            lights.warm = true;
            if (t < 6.4) requestAnimationFrame(tick); else { off.style.opacity = 0; if (hold) setTimeout(() => id === lights.id && lights(), 6500); }
        };
        requestAnimationFrame(tick);
    }

    // ---------- Г8 слово
    const h1 = text.querySelector("h1"), plain = h1.innerHTML; let wordT = 0;
    function words() {
        clearInterval(wordT);
        if (!has("words")) { h1.innerHTML = plain; return; }
        const L = ["БУДІВНИЦТВА", "ДАХУ", "ФАСАДУ", "ОГОРОЖІ"]; let n = 0;
        h1.innerHTML = `МЕТАЛЕВІ РІШЕННЯ<br>ДЛЯ <em class="hx-w">${L.map((w, i) => `<b class="${i ? "" : "on"}"${i ? ' aria-hidden="true"' : ""}>${w}</b>`).join("")}</em>`;
        const b = [...h1.querySelectorAll("b")];
        wordT = setInterval(() => { b.forEach(e => e.classList.remove("was")); b[n].classList.replace("on", "was"); n = (n + 1) % b.length; b[n].style.transition = "none"; b[n].getBoundingClientRect(); b[n].style.transition = ""; b[n].classList.add("on"); }, 2100);
    }

    // ---------- Г9 лінія
    const path = line.querySelector("path");
    const forms = [() => .06, x => { const f = (x % 50) / 50; return f < .2 ? 0 : f < .32 ? (f - .2) / .12 : f < .68 ? 1 : f < .8 ? 1 - (f - .68) / .12 : 0; }, x => Math.pow(.5 - .5 * Math.cos(x / 60 * Math.PI * 2), 1.25), x => { const u = x % 100; return u > 46 && u < 48 ? (u - 46) / 2 : u >= 48 && u < 53 ? 1 : u >= 53 && u < 55 ? 1 - (u - 53) / 2 : .03; }];
    let lineId = 0;
    function profile() {
        const id = ++lineId, t0 = performance.now(), seg = 2.3;
        const tick = now => {
            if (id !== lineId || !has("line")) return;
            const T = Math.max(0, now - t0) / 1000, i = Math.floor(T / seg), l = (T % seg) / seg, m = l < .62 ? 0 : (l - .62) / .38, e = m < .5 ? 4 * m * m * m : 1 - Math.pow(2 - 2 * m, 3) / 2;
            const A = forms[i % 4], B = forms[(i + 1) % 4]; let d = "M";
            for (let x = 0; x <= 296; x += 1) d += `${x ? "L" : ""}${x + 2} ${(27 - 23 * (A(x) * (1 - e) + B(x) * e)).toFixed(1)}`;
            path.setAttribute("d", d); if (!calm || T < .1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }

    // ---------- Г10 площа
    const [len, slope] = calc.querySelectorAll("input"), out = calc.querySelector("output"), two = [...calc.querySelectorAll(".hx-two button")]; let sides = 2;
    const n1 = v => String(v).replace(".", ",");
    function area() {
        const L = +len.value, K = +slope.value;
        [len, slope].forEach(i => { i.style.setProperty("--p", (i.value - i.min) / (i.max - i.min) * 100 + "%"); i.previousElementSibling.textContent = n1(i.value) + " м"; });
        out.innerHTML = `${n1(Math.round(L * K * sides * 10) / 10)} м²<small>без запасу на обрізку</small>`;
        const l = 34 + L * 2.2, sx = 8 + K * 1.5, sy = 9 + K * 1.75, wall = 20, x0 = 75 - (l - sx) / 2 - sx / 2, y0 = 44 - (sy + wall - l * .12) / 2, up = -l * .12;
        const q = (...a) => "M" + a.map(v => `${v[0].toFixed(1)} ${v[1].toFixed(1)}`).join(" L") + "Z";
        const R = [x0, y0], R1 = [x0 + l, y0 + up], E = [x0 + sx, y0 + sy], E1 = [x0 + l + sx, y0 + sy + up], G = [x0 - sx, sides > 1 ? y0 + sy : y0], d = v => [v[0], (v === G ? y0 + sy : v[1]) + wall];
        const [walls, front, roof] = calc.querySelectorAll("svg path");
        walls.setAttribute("d", q(E, E1, d(E1), d(E))); front.setAttribute("d", sides > 1 ? q(R, E, d(E), d(G), G) : q(R, E, d(E), [R[0], y0 + sy + wall])); roof.setAttribute("d", q(R, R1, E1, E));
    }
    [len, slope].forEach(i => i.addEventListener("input", () => { busy(); area(); }));
    two.forEach((b, i) => b.addEventListener("click", () => { busy(); sides = i + 1; two.forEach(e => e.classList.toggle("on", e === b)); area(); }));
    calc.querySelector("form").addEventListener("submit", e => e.preventDefault()); area();

    // ---------- Г11 назви слайдів
    const tabs = [...names.children];
    tabs.forEach((b, i) => b.addEventListener("click", () => show(i)));
    function mark() { tabs.forEach((b, i) => { b.classList.remove("on"); b.style.setProperty("--ms", length(i) + "ms"); }); tabs[index].getBoundingClientRect(); tabs[index].classList.add("on"); }

    // ---------- запуск вибраного
    function start() {
        clearInterval(auto); clearInterval(spotT); auto = spotT = 0; open(-1); spot = -1;
        fit(); mark(); lights();
        if (index !== 0) { draw.classList.remove("go"); return; }
        if (has("ral")) { paint(shade); if (!calm) auto = setInterval(() => paint((shade + 1) % RAL.length), 2600); if (!start.pre) { start.pre = 1; RAL.forEach((c, i) => i && roofImage(i)); } }
        else { shade = 0; paint(0); }
        if (has("draw")) redraw();
        if (has("points")) { spotT = setInterval(nextSpot, 2800); setTimeout(nextSpot, 700); }
        if (has("line")) profile();
    }
    onShow.push(start);
    window.heroFx = { set(f) { root.dataset.hx = f; words(); if (index !== 0) show(0); else start(); requestAnimationFrame(fit); plan(); }, hold(v) { hold = v; root.classList.toggle("hx-hold", v); plan(); start(); }, show, paint(i) { clearInterval(auto); auto = 0; paint(i); }, open(i) { clearInterval(spotT); open(i); } };
    if (document.fonts) document.fonts.ready.then(fit);
    words(); start(); plan();
});
