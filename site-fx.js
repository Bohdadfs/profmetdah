// =====================================================
// АНІМАЦІЇ БЛОКІВ ГОЛОВНОЇ: Д2 рулетка, Д3 дощ
// =====================================================
document.addEventListener("DOMContentLoaded", () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---------- Д2. рулетка між текстом і кнопкою «Зателефонувати нам»
    const lead = document.querySelector(".contacts .section-heading");
    if (lead) {
        let s = '<svg width="480" height="32"><rect width="480" height="32" fill="#fff"/><path d="M0 .75H480M0 31.25H480" stroke="#17191e" stroke-width="1.5"/>';
        for (let i = 1; i < 60; i++) {
            const big = i % 5 === 0;
            s += `<path d="M${i * 8} 0V${big ? 14 : 7}" stroke="${big ? "#d71920" : "#17191e"}" stroke-width="${big ? 2 : 1}"/>`;
            if (big) s += `<text x="${i * 8}" y="27" font-size="11.5" font-weight="700" font-family="Manrope, sans-serif" text-anchor="middle" fill="#17191e">${i * 2}</text>`;
        }
        const tape = document.createElement("div");
        tape.className = "fx-tape";
        tape.setAttribute("aria-hidden", "true");
        tape.innerHTML = `<div class="fx-tape-line">${s}</svg></div><div class="fx-tape-hook"></div><div class="fx-tape-case"></div>`;
        lead.after(tape);
        new IntersectionObserver((es, o) => es.forEach(e => {
            if (e.isIntersecting) { tape.classList.add("fx-on"); o.disconnect(); }
        }), { threshold: 1 }).observe(tape);
    }

    // ---------- Д3. дощ розбивається об дах, під яким стоїть текст картки
    const box = document.querySelector(".svc-cta");
    if (box) {
        box.classList.add("fx-rain");
        const cv = document.createElement("canvas");
        cv.className = "fx-rain-canvas";
        cv.setAttribute("aria-hidden", "true");
        box.prepend(cv);
        const c = cv.getContext("2d");
        let W = 0, H = 0, top = 0, eave = 0, L = 0, R = 0, drops = [], bits = [], runs = [];
        const size = () => {
            const d = Math.min(devicePixelRatio || 1, 2);
            W = cv.clientWidth; H = cv.clientHeight;
            cv.width = W * d; cv.height = H * d;
            c.setTransform(d, 0, 0, d, 0, 0);
            const small = W < 700;
            top = small ? 34 : 30; eave = small ? 88 : 112;
            L = small ? 20 : 26; R = W - L;
            drops = [];
        };
        size();
        new ResizeObserver(size).observe(cv);
        const roof = x => x < L || x > R ? H + 30 : top + Math.abs(x - W / 2) / (W / 2 - L) * (eave - top);
        const step = (t, dt) => {
            c.clearRect(0, 0, W, H);
            const n = Math.round(W / 6);
            while (drops.length < n) drops.push({ x: Math.random() * W * 1.04, y: -Math.random() * 220, v: 330 + Math.random() * 190, l: 9 + Math.random() * 11 });
            c.lineCap = "round"; c.lineJoin = "round";
            c.strokeStyle = "rgba(190,205,222,.55)"; c.lineWidth = 1.2; c.beginPath();
            drops.forEach(d => {
                d.y += d.v * dt; d.x -= d.v * dt * .1;
                const y = roof(d.x);
                if (d.y >= y || d.y > H + 20) {
                    if (y < H) {
                        for (let i = 0; i < 3; i++) bits.push({ x: d.x, y: y - 4, vx: (Math.random() - .5) * 80, vy: -40 - Math.random() * 60, a: 1 });
                        if (Math.random() < .3) runs.push({ x: d.x, s: d.x < W / 2 ? -1 : 1 });
                    }
                    d.y = -10 - Math.random() * 120; d.x = Math.random() * W * 1.04;
                    return;
                }
                c.moveTo(d.x, d.y); c.lineTo(d.x + d.l * .1, d.y - d.l);
            });
            c.stroke();

            // ринви й труби, у трубах біжить вода
            [L, R].forEach((x, i) => {
                const s = i ? 1 : -1, gx = x + s * 4, px = x + s * 4;
                c.lineWidth = 3; c.strokeStyle = "#8f97a0";
                c.beginPath(); c.arc(gx, eave + 5, 8, 0, Math.PI); c.stroke();
                c.lineWidth = 6; c.strokeStyle = "#5b626b"; c.lineCap = "butt";
                c.beginPath(); c.moveTo(px, eave + 14); c.lineTo(px, H); c.stroke();
                c.lineWidth = 2; c.strokeStyle = "rgba(190,215,240,.75)"; c.setLineDash([10, 22]); c.lineDashOffset = -t * 130 + i * 9;
                c.beginPath(); c.moveTo(px, eave + 14); c.lineTo(px, H); c.stroke(); c.setLineDash([]);
            });
            c.lineCap = "round"; c.lineWidth = 8; c.strokeStyle = "#d71920";
            c.beginPath(); c.moveTo(L, eave); c.lineTo(W / 2, top); c.lineTo(R, eave); c.stroke();
            c.lineWidth = 1.5; c.strokeStyle = "rgba(255,255,255,.35)";
            c.beginPath(); c.moveTo(L, eave - 2.5); c.lineTo(W / 2, top - 2.5); c.lineTo(R, eave - 2.5); c.stroke();

            c.fillStyle = "#cfe0f2";
            bits = bits.filter(b => (b.a -= dt * 3) > 0);
            bits.forEach(b => { b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = b.a; c.fillRect(b.x, b.y, 1.8, 1.8); });
            c.globalAlpha = 1;
            runs = runs.filter(r => r.x > L && r.x < R);
            runs.forEach(r => { r.x += r.s * 170 * dt; c.beginPath(); c.arc(r.x, roof(r.x) - 5, 1.9, 0, Math.PI * 2); c.fill(); });
        };
        if (reduce) {
            step(0, .5);
        } else {
            let id = 0, last = 0;
            const frame = now => { const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; step(now / 1000, dt); id = requestAnimationFrame(frame); };
            // малюємо лише тоді, коли картку видно
            new IntersectionObserver(es => es.forEach(e => {
                if (e.isIntersecting && !id) { last = 0; id = requestAnimationFrame(frame); }
                if (!e.isIntersecting && id) { cancelAnimationFrame(id); id = 0; }
            })).observe(box);
        }
    }
});
