/* =====================================================
   ФОН КАТАЛОГУ: будинок, на який монтують профілі
   Вмикається атрибутом data-house на <section class="catalog-section">.
   Листи лягають на каркас, поки гортають каталог; у кінці списку видно всю садибу.
   Колір даху й паркану береться з фільтра «Колір RAL».
===================================================== */
(() => {
    const section = document.querySelector(".catalog-section");
    const scene = section?.querySelector(".hs");
    if (!scene) return;

    const RAL = {
        "RAL 3005": "#681b27", "RAL 7024": "#45494c", "RAL 8017": "#513326", "RAL 6005": "#07543a", "RAL 5005": "#07519a",
        "RAL 7016": "#373f43", "RAL 8019": "#3f3a3a", "RAL 6020": "#354733", "RAL 9005": "#17181a", "RAL 9003": "#f4f4f4"
    };
    const STEPS = 8;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const still = () => calm.matches || section.dataset.house === "zlit";
    let timer = 0;

    const put = done => {
        scene.querySelectorAll("[data-k]").forEach(layer => layer.classList.toggle("on", +layer.dataset.k <= done));
    };

    // у заголовку будинок складається сам, один раз
    const play = () => {
        clearInterval(timer);
        if (still()) return put(STEPS);
        let done = 0;
        put(0);
        timer = setInterval(() => { put(++done); if (done >= STEPS) clearInterval(timer); }, 480);
    };

    let queued = false;
    const update = () => {
        queued = false;
        const mode = section.dataset.house;
        if (!mode || mode === "shapka") return;
        const box = section.getBoundingClientRect();
        const list = section.querySelector(".catalog-layout").getBoundingClientRect();
        // список закінчився, показуємо садибу на повну яскравість
        const open = list.bottom < window.innerHeight * .8;
        scene.classList.toggle("open", open);
        if (still() || open) return put(STEPS);
        // один лист на кожні 60–300 px прокрутки
        const step = Math.min(300, Math.max(60, (box.height - window.innerHeight) / (STEPS + 2)));
        put(Math.max(0, Math.min(STEPS, Math.floor((window.innerHeight * .45 - box.top) / step))));
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };

    const paint = () => {
        const name = document.querySelector("#filter-colors input:checked")?.value;
        scene.style.setProperty("--hs-color", RAL[name] || RAL["RAL 3005"]);
        ask();
    };

    const start = () => { clearInterval(timer); scene.classList.remove("open"); section.dataset.house === "shapka" ? play() : update(); };
    new MutationObserver(start).observe(section, { attributes: true, attributeFilter: ["data-house"] });
    const colors = document.getElementById("filter-colors");
    if (colors) {
        colors.addEventListener("change", paint);
        new MutationObserver(paint).observe(colors, { childList: true, subtree: true });
    }
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    window.addEventListener("load", () => { paint(); start(); });
    paint();
})();
