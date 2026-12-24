// =========================================
// ВІКНО ДЗВІНКА: ДРІБНІ ПРИКРАСИ
// callback.js не змінюється: чекаємо, поки він додасть вікно, і доповнюємо його
// =========================================
(() => {
    const PHONE = '<path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>';
    const svg = (cls, box, inner, extra = "") => `<svg class="cm ${cls}" viewBox="${box}" aria-hidden="true" ${extra}>${inner}</svg>`;

    function decorate(overlay) {
        const modal = overlay.querySelector(".callback-modal"), row = overlay.querySelector(".callback-phone-row");
        const tel = document.getElementById("callbackPhone"), time = document.getElementById("callbackTime");
        if (!overlay.hasAttribute("data-mx")) overlay.dataset.mx = window.CALLBACK_MINI || "";

        modal.insertAdjacentHTML("afterbegin", `<div class="cm-deco" aria-hidden="true"><div class="cm cm-photo"></div><div class="cm cm-ribs"></div><div class="cm cm-mouse"></div><div class="cm cm-sheen"></div>${svg("cm-roofs", "0 0 980 74", `<path pathLength="1" d="M0 73 H62 V46 L46 50 L118 14 L190 50 L174 46 V73 H226 V36 L212 42 L286 6 L322 24 V10 H336 V31 L360 42 L346 36 V73 H470 V52 L456 56 L520 28 L584 56 L570 52 V73 H664 V40 L648 46 L726 8 L804 46 L788 40 V73 H846 V50 L832 54 L892 26 L952 54 L938 50 V73 H980"/>`, 'preserveAspectRatio="xMidYMax slice"')}<div class="cm cm-ral"><i style="--i:0;--c:#681b27"></i><i style="--i:1;--c:#8e402a"></i><i style="--i:2;--c:#513326"></i><i style="--i:3;--c:#07543a"></i><i style="--i:4;--c:#354733"></i><i style="--i:5;--c:#07519a"></i><i style="--i:6;--c:#373f43"></i><i style="--i:7;--c:#45494c"></i><i style="--i:8;--c:#a5a5a5"></i><i style="--i:9;--c:#f4f4f4"></i></div></div>
            <svg class="cm cm-cap" viewBox="0 0 1000 78" preserveAspectRatio="none" aria-hidden="true"><path d="M34 78 L150 8 H850 L966 78 Z" fill="#2f353b"/><path d="M200 8 L100.6 78" stroke="#161a1e" stroke-width="2.4"/><path d="M202 8 L103.6 78" stroke="#59626b" stroke-width="1.2"/><path d="M250 8 L167.1 78" stroke="#161a1e" stroke-width="2.4"/><path d="M252 8 L170.1 78" stroke="#59626b" stroke-width="1.2"/><path d="M300 8 L233.7 78" stroke="#161a1e" stroke-width="2.4"/><path d="M302 8 L236.7 78" stroke="#59626b" stroke-width="1.2"/><path d="M350 8 L300.3 78" stroke="#161a1e" stroke-width="2.4"/><path d="M352 8 L303.3 78" stroke="#59626b" stroke-width="1.2"/><path d="M400 8 L366.8 78" stroke="#161a1e" stroke-width="2.4"/><path d="M402 8 L369.8 78" stroke="#59626b" stroke-width="1.2"/><path d="M450 8 L433.4 78" stroke="#161a1e" stroke-width="2.4"/><path d="M452 8 L436.4 78" stroke="#59626b" stroke-width="1.2"/><path d="M500 8 L500.0 78" stroke="#161a1e" stroke-width="2.4"/><path d="M502 8 L503.0 78" stroke="#59626b" stroke-width="1.2"/><path d="M550 8 L566.6 78" stroke="#161a1e" stroke-width="2.4"/><path d="M552 8 L569.6 78" stroke="#59626b" stroke-width="1.2"/><path d="M600 8 L633.1 78" stroke="#161a1e" stroke-width="2.4"/><path d="M602 8 L636.1 78" stroke="#59626b" stroke-width="1.2"/><path d="M650 8 L699.7 78" stroke="#161a1e" stroke-width="2.4"/><path d="M652 8 L702.7 78" stroke="#59626b" stroke-width="1.2"/><path d="M700 8 L766.3 78" stroke="#161a1e" stroke-width="2.4"/><path d="M702 8 L769.3 78" stroke="#59626b" stroke-width="1.2"/><path d="M750 8 L832.8 78" stroke="#161a1e" stroke-width="2.4"/><path d="M752 8 L835.8 78" stroke="#59626b" stroke-width="1.2"/><path d="M800 8 L899.4 78" stroke="#161a1e" stroke-width="2.4"/><path d="M802 8 L902.4 78" stroke="#59626b" stroke-width="1.2"/><path d="M144 9 H856" stroke="#4a525a" stroke-width="9" stroke-linecap="round"/><path d="M26 75 H974" stroke="#161a1e" stroke-width="8" stroke-linecap="round"/></svg>
            <svg class="cm cm-drift" viewBox="0 0 980 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24 V17 C30 6 58 12 84 9 C130 1 170 10 214 7 C262 2 300 13 350 9 C402 3 452 11 498 6 C556 1 596 12 646 8 C704 3 748 13 800 8 C850 3 900 7 936 10 C962 9 976 13 980 18 V24 Z" fill="#fff"/></svg>
            <div class="cm cm-screws" aria-hidden="true"><i style="--i:0;--r:28deg"></i><i style="--i:1;--r:-40deg"></i><i style="--i:2;--r:64deg"></i><i style="--i:3;--r:-12deg"></i></div>
            <p class="cm cm-self"><s>Пн–Пт, 08:30–17:00</s>Або зателефонуйте самі: <a href="tel:+380681048767">+38 (068) 104-87-67</a></p>
            <div class="cm cm-edge" aria-hidden="true"></div>
            <div class="cm cm-spot cm-phone" aria-hidden="true"><u></u><u></u><svg viewBox="0 0 24 24">${PHONE}</svg></div>
            <div class="cm cm-spot cm-clock" aria-hidden="true"><svg viewBox="0 0 124 124"><circle cx="62" cy="62" r="55"/>${Array.from({ length: 12 }, (_, i) => `<path d="M62 14 V${i % 3 ? 19 : 24}" transform="rotate(${i * 30} 62 62)"/>`).join("")}<g class="h"><path d="M62 62 V38" stroke-width="5" style="stroke-width:5"/></g><g class="m"><path d="M62 62 V27"/></g><circle cx="62" cy="62" r="2.5"/></svg></div>`);
        overlay.querySelector(".callback-status").insertAdjacentHTML("beforebegin", svg("cm-line", "0 0 122 19", '<path pathLength="1" d="M1.5 17.5 H9 L18 1.5 H34 L43 17.5 H50 L59 1.5 H75 L84 17.5 H91 L100 1.5 H113 L120.5 17.5"/>'));
        row.querySelector("button").insertAdjacentHTML("afterbegin", svg("cm-ico", "0 0 24 24", PHONE));
        row.insertAdjacentHTML("beforeend", svg("cm-ok", "0 0 26 26", '<path pathLength="1" d="M4 14 L10.5 20.5 L22 7"/>'));

        overlay.insertAdjacentHTML("afterbegin", '<div class="cm cm-sky cm-rain" aria-hidden="true"></div><div class="cm cm-sky cm-snow" aria-hidden="true"></div><div class="cm cm-sky cm-snow" aria-hidden="true"></div>');
        // слова заголовка окремо; останні два («точно в:») можна підкреслити
        const h2 = overlay.querySelector("h2"), words = h2.textContent.trim().split(/\s+/).map((w, i) => `<span class="cm-wd"><b style="--i:${i}">${w}</b></span>`);
        h2.innerHTML = words.slice(0, -2).join(" ") + ` <em class="cm-under">${words.slice(-2).join(" ")}</em>`;

        const has = n => overlay.dataset.mx.split(" ").includes(n);

        // світло за мишкою
        const glow = modal.querySelector(".cm-mouse");
        modal.addEventListener("pointermove", e => { const b = modal.getBoundingClientRect(); glow.style.transform = `translate(${e.clientX - b.left}px, ${e.clientY - b.top}px)`; });

        // номер: 067 000 00 00
        tel.addEventListener("input", () => {
            if (!has("check")) return row.classList.remove("cm-full");
            let d = tel.value.replace(/\D/g, ""); if (d.startsWith("380")) d = d.slice(2); d = d.slice(0, 10);
            tel.value = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8)].filter(Boolean).join(" ");
            row.classList.toggle("cm-full", d.length === 10 && d[0] === "0");
        });

        // годинник показує вибраний час
        const h = modal.querySelector(".h"), m = modal.querySelector(".m");
        const hands = on => { const [a, b] = (time.value || "09:00").split(":").map(Number), t = on ? a % 12 + b / 60 : 0; h.style.transform = `rotate(${t * 30}deg)`; m.style.transform = `rotate(${on ? b * 6 + 360 : 0}deg)`; };
        time.addEventListener("input", () => hands(true));

        // вікно виростає саме з круглої кнопки
        const call = document.getElementById("floatingCall");
        const from = () => { if (!call) return; const c = call.getBoundingClientRect(), o = overlay.getBoundingClientRect(); overlay.style.setProperty("--gx", c.left + c.width / 2 - o.left - o.width / 2 + "px"); overlay.style.setProperty("--gy", c.top + c.height / 2 - o.top - o.height / 2 + "px"); };
        from(); addEventListener("resize", from);
        new MutationObserver(() => { const on = overlay.classList.contains("active"); from(); hands(on); }).observe(overlay, { attributes: true, attributeFilter: ["class"] });
        hands(false);
        document.dispatchEvent(new CustomEvent("callbackready"));
    }

    const find = () => { const o = document.getElementById("callbackOverlay"); if (o) decorate(o); return !!o; };
    const watch = () => { if (find()) return; const w = new MutationObserver(() => { if (document.getElementById("callbackOverlay")) { w.disconnect(); find(); } }); w.observe(document.body, { childList: true }); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
})();
