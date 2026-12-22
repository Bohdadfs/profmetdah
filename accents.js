// =========================================
// ДРІБНІ «ПРОФІЛЬНІ» АКЦЕНТИ
// =========================================
document.addEventListener("DOMContentLoaded", () => {
    const NS = "http://www.w3.org/2000/svg";
    const onShow = (el, cb, th = 0.4) => {
        if (!("IntersectionObserver" in window)) { cb(el); return; }
        const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { cb(e.target); o.unobserve(e.target); } }), { threshold: th });
        o.observe(el);
    };

    // 1. значок профілю над «Про компанію»
    const about = document.querySelector(".about-x-content");
    if (about) onShow(about, el => el.classList.add("fx-acc-on"), 0.3);

    // 3. «дашки» внизу першого екрана
    const hero = document.querySelector(".hero-slider");
    if (hero) {
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("class", "fx-acc-scroll");
        svg.setAttribute("viewBox", "0 0 34 40");
        svg.setAttribute("aria-hidden", "true");
        svg.innerHTML = '<path d="M5 12 L17 4 L29 12"/><path d="M5 22 L17 14 L29 22"/><path d="M5 32 L17 24 L29 32"/>';
        // дашки вгору → «гортай далі» вниз: перевертаємо
        svg.style.transform = "scaleY(-1)";
        hero.appendChild(svg);
    }

    // 4. роздільник між «Наші роботи» і FAQ
    const faq = document.querySelector(".faq-section");
    if (faq) {
        const d = document.createElement("div");
        d.className = "fx-acc-divider";
        d.setAttribute("aria-hidden", "true");
        faq.before(d);
    }

    // 5. силует дахів над футером
    const footer = document.querySelector("footer.footer");
    if (footer) {
        const W = 1440, H = 70, base = 69;
        // будиночки різної висоти й ширини; один дах — червоний
        const houses = [[40, 120, 34], [190, 90, 26], [330, 150, 44], [560, 110, 30], [720, 170, 52], [960, 100, 28], [1110, 140, 40], [1300, 100, 30]];
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("class", "fx-acc-roofline");
        svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
        svg.setAttribute("preserveAspectRatio", "xMidYMax slice");
        svg.setAttribute("aria-hidden", "true");
        let d = `M0 ${base}`;
        houses.forEach(([x, w, h]) => {
            d += ` L${x} ${base} L${x} ${base - h * .35} L${x + w / 2} ${base - h} L${x + w} ${base - h * .35} L${x + w} ${base}`;
        });
        d += ` L${W} ${base}`;
        const p = document.createElementNS(NS, "path");
        p.setAttribute("d", d);
        svg.appendChild(p);
        // червоний дах на найвищому будинку
        const [rx, rw, rh] = houses[4];
        const r = document.createElementNS(NS, "path");
        r.setAttribute("class", "fx-acc-red");
        r.setAttribute("d", `M${rx - 8} ${base - rh * .35 + 6} L${rx + rw / 2} ${base - rh - 4} L${rx + rw + 8} ${base - rh * .35 + 6}`);
        svg.appendChild(r);
        footer.before(svg);
        [p, r].forEach(el => el.style.setProperty("--len", Math.ceil(el.getTotalLength())));
        onShow(svg, el => el.classList.add("fx-acc-on"), 0.6);
    }
});
