/* ДЕМО: допоміжне для варіантів ліній — шахівниця і колір RAL */
(() => {
    const grid = document.getElementById("catalog-products");
    if (!grid) return;
    const update = () => {
        const cards = [...grid.querySelectorAll(".catalog-product-card")], columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
        cards.forEach((card, i) => card.classList.toggle("alt", (Math.floor(i / columns) + i % columns) % 2 === 0));
        // колір беремо з першого товару, який зараз перефарбований; для комплектуючих — червоний сайту
        const metal = grid.querySelector(".metal-color-enabled"), color = (metal && getComputedStyle(metal).getPropertyValue("--metal-color").trim()) || "#c83232";
        const [r, g, b] = [1, 3, 5].map(n => parseInt(color.slice(n, n + 2), 16)), white = r + g + b > 600;
        document.body.style.setProperty("--pick", white ? "#c3c9cf" : color);
        document.body.style.setProperty("--on-pick", white ? "#1b1d1f" : "#fff");
    };
    let queued = 0; const later = () => { cancelAnimationFrame(queued); queued = requestAnimationFrame(update); };
    new MutationObserver(later).observe(grid, { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] });
    addEventListener("resize", later); addEventListener("load", later); later();
})();
