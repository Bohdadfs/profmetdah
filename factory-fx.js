// =========================================
// «ЗАВОДСЬКІ» ЕФЕКТИ (демо)
// =========================================
document.addEventListener("DOMContentLoaded", () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const NS = "http://www.w3.org/2000/svg";

    const onVisible = (el, cb, opts = { threshold: 0.3 }) => {
        if (!("IntersectionObserver" in window)) { cb(true); return; }
        new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting)), opts).observe(el);
    };

    // ---------- 2. смуга металу, що профілюється при прокрутці
    const sheets = [];
    const makeSheet = (after, label) => {
        if (!after) return;
        const wrap = document.createElement("div");
        wrap.className = "fx-sheet";
        wrap.setAttribute("aria-hidden", "true");
        wrap.innerHTML = `
            <svg preserveAspectRatio="none">
                <defs>
                    <linearGradient id="fxMetal${sheets.length}" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stop-color="#e9ecef"/>
                        <stop offset=".45" stop-color="#9aa1a9"/>
                        <stop offset="1" stop-color="#5d636b"/>
                    </linearGradient>
                </defs>
                <path class="fx-sheet-body" fill="url(#fxMetal${sheets.length})"/>
                <path class="fx-sheet-edge" fill="none" stroke="#ffffff" stroke-width="1.2" opacity=".8"/>
                <g class="fx-rollers">
                    <circle r="12" fill="#2a2d33"/><circle r="12" fill="#2a2d33"/>
                    <line stroke="#d71920" stroke-width="2"/><line stroke="#d71920" stroke-width="2"/>
                </g>
            </svg>
            `;
        after.after(wrap);
        sheets.push(wrap);
    };
    makeSheet(document.querySelector(".products"), "ПРОФІЛЮВАННЯ ЛИСТА");

    const period = 58, rib = 26, base = 56, thick = 8;
    const trap = x => {
        const f = ((x % period) + period) % period / period;
        if (f < 0.3) return 0;
        if (f < 0.4) return (f - 0.3) / 0.1;
        if (f < 0.65) return 1;
        if (f < 0.75) return 1 - (f - 0.65) / 0.1;
        return 0;
    };
    const drawSheets = () => {
        sheets.forEach(wrap => {
            const r = wrap.getBoundingClientRect();
            if (r.bottom < -50 || r.top > innerHeight + 50) return;
            const W = Math.max(1, r.width);
            const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.85)));
            const front = p * (W + 120) - 60;     // де зараз вали
            const shift = (scrollY * 0.6) % period; // лист рухається
            const top = [], bot = [];
            for (let x = 0; x <= W + 2; x += 2) {
                const k = Math.min(1, Math.max(0, (front - x) / 70));
                const h = rib * trap(x + shift) * k;
                top.push(`${x},${(base - h).toFixed(2)}`);
                bot.push(`${x},${(base - h + thick).toFixed(2)}`);
            }
            const svg = wrap.querySelector("svg");
            svg.setAttribute("viewBox", `0 0 ${W} 100`);
            wrap.querySelector(".fx-sheet-body").setAttribute("d", `M${top.join(" L")} L${bot.reverse().join(" L")} Z`);
            wrap.querySelector(".fx-sheet-edge").setAttribute("d", `M${top.join(" L")}`);
            const [c1, c2] = wrap.querySelectorAll(".fx-rollers circle");
            const [l1, l2] = wrap.querySelectorAll(".fx-rollers line");
            const fx = Math.min(W - 12, Math.max(12, front - 35));
            c1.setAttribute("cx", fx); c1.setAttribute("cy", base - rib - 13);
            c2.setAttribute("cx", fx); c2.setAttribute("cy", base + thick + 13);
            const a = scrollY / 12;
            [[l1, base - rib - 13], [l2, base + thick + 13]].forEach(([l, cy], i) => {
                const s = i ? -1 : 1;
                l.setAttribute("x1", fx - 9 * Math.cos(a * s)); l.setAttribute("y1", cy - 9 * Math.sin(a * s));
                l.setAttribute("x2", fx + 9 * Math.cos(a * s)); l.setAttribute("y2", cy + 9 * Math.sin(a * s));
            });
            wrap.querySelector(".fx-rollers").style.opacity = p >= 1 ? 0 : 1;
        });
    };
    let tick = false;
    addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(() => { drawSheets(); tick = false; }); } }, { passive: true });
    addEventListener("resize", drawSheets);
    drawSheets();

    // ---------- 3. межа між відео «Виробництво» і блоком «Що ми робимо» згинається у профнастил
    const under = document.querySelector(".production + .installation");
    if (under) {
        const cv = document.createElement("canvas");
        cv.className = "fx-edge";
        cv.setAttribute("aria-hidden", "true");
        under.appendChild(cv);
        const c = cv.getContext("2d");
        const clamp01 = v => Math.min(1, Math.max(0, v));
        let W = 0, s = 1, over = 0, H = 0, d = 1, cur = 0, drawn = null, live = false, color = "#f8f8f8";
        const rib01 = (x, P) => {
            const f = ((x % P) + P) % P / P;
            return f < 0.3 ? 0 : f < 0.4 ? (f - 0.3) / 0.1 : f < 0.65 ? 1 : f < 0.75 ? 1 - (f - 0.65) / 0.1 : 0;
        };
        const layoutEdge = () => {
            W = under.clientWidth;
            s = Math.min(1.4, Math.max(0.72, W / 1300));
            d = Math.min(devicePixelRatio || 1, 2);
            over = Math.ceil(34 * s);
            H = over + 12;
            cv.width = W * d; cv.height = H * d;
            cv.style.height = H + "px";
            cv.style.top = -over + "px";
            color = getComputedStyle(under).backgroundColor;
            drawn = null;
        };
        const drawEdge = p => {
            const P = 84 * s, h = 26 * s, front = -90 * s + p * (W + 260 * s);
            const Y = x => {
                const t = clamp01((x - (front - 170 * s)) / (170 * s));
                return over + 1 - h * rib01(x, P) * (1 - t * t * (3 - 2 * t));
            };
            c.setTransform(d, 0, 0, d, 0, 0);
            c.clearRect(0, 0, W, H);
            c.beginPath(); c.moveTo(-5, H);
            for (let x = -5; x <= W + 5; x += 1.5) c.lineTo(x, Y(x));
            c.lineTo(W + 5, H); c.closePath();
            c.fillStyle = color; c.fill();
            const end = Math.min(W + 5, front);
            if (end <= -5) return;
            c.beginPath(); c.moveTo(-5, Y(-5));
            for (let x = -3.5; x <= end; x += 1.5) c.lineTo(x, Y(x));
            c.lineWidth = 4 * s; c.lineJoin = "round"; c.strokeStyle = "#d71920"; c.stroke();
        };
        const frameEdge = () => {
            const top = under.getBoundingClientRect().top;
            const goal = reduce ? 1 : clamp01((innerHeight * 0.92 - top) / (innerHeight * 0.74));
            cur += (goal - cur) * 0.14;                 // м'яко наздоганяє прокрутку
            if (Math.abs(goal - cur) < 0.0004) cur = goal;
            if (drawn !== cur && top < innerHeight + 200 && top > -400) { drawn = cur; drawEdge(cur); }
            if (cur !== goal) requestAnimationFrame(frameEdge); else live = false;
        };
        const wakeEdge = () => { if (!live) { live = true; requestAnimationFrame(frameEdge); } };
        addEventListener("scroll", wakeEdge, { passive: true });
        addEventListener("resize", () => { layoutEdge(); wakeEdge(); });
        layoutEdge(); wakeEdge();
    }

    // ---------- 6. металевий відблиск
    const logo = document.querySelector(".production-logo");
    const glints = [];
    if (logo) {
        const w = document.createElement("span");
        w.className = "fx-glint";
        logo.before(w); w.appendChild(logo);
        glints.push(w);
    }
    document.querySelectorAll(".products .section-heading h2, .svc-head h2, .about-x-title").forEach(h => {
        h.classList.add("fx-glint-text");
        glints.push(h);
    });
    if (!reduce) {
        glints.forEach(el => {
            let timer = null;
            const run = () => {
                el.classList.remove("fx-run"); void el.offsetWidth; el.classList.add("fx-run");
            };
            onVisible(el, vis => {
                clearInterval(timer);
                if (vis) { setTimeout(run, 600); timer = setInterval(run, 6500); }
            }, { threshold: 0.5 });
        });
    }

    // ---------- 10. конвеєр кроків 01 → 02 → 03
    const steps = document.querySelector(".svc-steps");
    if (steps && !reduce) {
        steps.classList.add("fx-conveyor");
        const lis = [...steps.querySelectorAll("li")];
        let started = false;
        onVisible(steps, vis => {
            if (!vis || started) return;
            started = true;
            lis.forEach((li, i) => {
                setTimeout(() => li.classList.add("fx-on"), i * 1100);
                if (i < lis.length - 1) setTimeout(() => li.classList.add("fx-flow"), i * 1100 + 400);
            });
            // «вантаж» бігає по стрічці між кроками
            setTimeout(() => {
                lis.slice(0, -1).forEach((li, i) => {
                    if (getComputedStyle(li, "::after").display === "none") return;
                    const dot = document.createElement("span");
                    dot.className = "fx-runner";
                    li.appendChild(dot);
                    dot.animate(
                        [{ right: "-12px", opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.85 }, { right: "-46px", opacity: 0 }],
                        { duration: 1400, delay: i * 700, iterations: Infinity, easing: "linear" }
                    );
                });
            }, lis.length * 1100);
        }, { threshold: 0.6 });
    }
});
