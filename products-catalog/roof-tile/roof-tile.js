const roofTileProfiles = [
    { id: "monterey", name: "Monterey" },
    { id: "madera", name: "Madera" },
    { id: "modern", name: "Modern" },
    { id: "adamante", name: "Adamante" },
    { id: "era", name: "Era" },
    { id: "armorium", name: "Armorium" },
    { id: "retro", name: "Retro" },
    { id: "frigge", name: "Frigge" },
    { id: "decorey", name: "Decorey" }
];

const roofTileColors = [
    { name: "Винний", ral: "RAL 3005", color: "#681b27" },
    { name: "Графіт", ral: "RAL 7024", color: "#45494c" },
    { name: "Коричневий", ral: "RAL 8017", color: "#513326" },
    { name: "Зелений", ral: "RAL 6005", color: "#07543a" },
    { name: "Синій", ral: "RAL 5005", color: "#07519a" }
];
const profileContainer = document.getElementById("roof-profile-filters");
const colorContainer = document.getElementById("roof-color-filters");

// Фільтр профілів
profileContainer.innerHTML = `
    <h3>Вид металочерепиці</h3>
    ${roofTileProfiles.map(profile => `
        <label class="roof-filter-option">
            <input type="checkbox" value="${profile.id}">
            ${profile.name}
        </label>
    `).join("")}
`;

// Фільтр кольорів
colorContainer.innerHTML = `
    <h3>Колір RAL</h3>
    ${roofTileColors.map(color => `
        <label class="roof-color-option">
            <input type="checkbox" value="${color.ral}">
            <span style="background-color: ${color.color}"></span>
            ${color.ral} — ${color.name}
        </label>
    `).join("")}
`;