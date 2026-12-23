/* =====================================================
   СТИЛІ КАТАЛОГУ (демо)
   Вигляд задає catalog-styles.css через data-style на <section class="catalog-section">.
   Тут лише дрібниці, яких не можна зробити стилями:
   поділ назви на тип і марку, вибраний колір RAL, список для «Великого показу».
===================================================== */
(() => {
    const section = document.querySelector(".catalog-section");
    const grid = document.getElementById("catalog-products");
    const colors = document.getElementById("filter-colors");
    if (!section || !grid) return;

    const TYPE = /^(Профнастил несучий|Профнастил стіновий|Профнастил|Фальц-настил|Металочерепиця)\s+(.+)$/;
    const list = document.createElement("div");
    list.className = "cs-list";
    grid.before(list);
    let chosen = "";

    const light = css => {
        const [r, g, b] = (css.match(/\d+/g) || [0, 0, 0]).map(Number);
        return (r * 299 + g * 587 + b * 114) / 1000 > 150;
    };

    // назва: «Профнастил» окремо, «ПК-20» окремо
    const dress = card => {
        const h3 = card.querySelector("h3");
        if (!h3 || h3.dataset.ready) return;
        h3.dataset.ready = "1";
        const m = h3.textContent.match(TYPE), mark = document.createElement("span");
        mark.className = "cs-mark";
        mark.textContent = m ? m[2] : h3.textContent;
        h3.classList.toggle("is-long", !m);
        h3.textContent = "";
        if (m) {
            const type = document.createElement("span");
            type.className = "cs-type";
            type.textContent = m[1];
            h3.append(type, " ");
        }
        h3.append(mark);
    };

    // вибраний колір RAL доступний у стилях як --ral
    const paint = () => {
        colors.querySelectorAll("label").forEach(label => {
            const swatch = label.querySelector(".filter-swatch");
            if (swatch) label.classList.toggle("is-light", light(getComputedStyle(swatch).backgroundColor));
        });
        const input = colors.querySelector('input[type="radio"]:checked');
        const swatch = input?.parentElement.querySelector(".filter-swatch");
        const ral = swatch ? getComputedStyle(swatch).backgroundColor : "rgb(104, 27, 39)";
        section.style.setProperty("--ral", ral);
        section.style.setProperty("--ral-name", JSON.stringify(input ? input.value : ""));
        section.classList.toggle("ral-light", light(ral));
    };

    // «Великий показ»: ліворуч назви, праворуч один товар великим планом
    const pick = (card, focus) => {
        chosen = card.querySelector(".catalog-product-article")?.textContent || "";
        grid.querySelectorAll(".catalog-product-card").forEach(c => c.classList.toggle("is-active", c === card));
        list.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.code === chosen));
        if (!card.querySelector(".cs-photo")) {
            const box = card.querySelector(".catalog-product-image"), photo = box.cloneNode(true);
            photo.querySelectorAll(".drawing, .drawing-toggle").forEach(e => e.remove());
            photo.classList.remove("has-drawing", "show-drawing");
            photo.classList.add("cs-photo");
            box.before(photo);
        }
        if (focus) {
            dispatchEvent(new Event("resize"));
            if (innerWidth <= 900) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
    };
    const stage = () => {
        list.innerHTML = "";
        const cards = [...grid.querySelectorAll(".catalog-product-card")];
        if (section.dataset.style !== "pokaz" || !cards.length) return grid.querySelectorAll(".cs-photo").forEach(e => e.remove());
        cards.forEach(card => {
            const b = document.createElement("button"), name = card.querySelector("h3"), first = card.querySelector(".catalog-specs dd");
            b.type = "button";
            b.dataset.code = card.querySelector(".catalog-product-article")?.textContent || "";
            const n = document.createElement("span"), s = document.createElement("span");
            n.textContent = name.textContent.trim();
            s.textContent = card.querySelector(".is-on-request") ? "" : card.querySelector(".catalog-product-price")?.textContent || "";
            b.append(n, s);
            b.addEventListener("click", () => pick(card, true));
            list.append(b);
        });
        pick(cards.find(c => c.querySelector(".catalog-product-article")?.textContent === chosen) || cards[0]);
        dispatchEvent(new Event("resize"));
    };

    const all = () => { grid.querySelectorAll(".catalog-product-card").forEach(dress); paint(); stage(); };
    new MutationObserver(all).observe(grid, { childList: true });
    new MutationObserver(paint).observe(colors, { childList: true });
    colors.addEventListener("change", paint);
    // після зміни стилю картки мають інший розмір, креслення перемальовуємо
    new MutationObserver(() => { stage(); dispatchEvent(new Event("resize")); }).observe(section, { attributes: true, attributeFilter: ["data-style"] });
    all();
})();
