const techGrid = document.getElementById("tech-grid");
const techFilter = document.getElementById("tech-category-filter");
const techTemplate = document.getElementById("tech-item-template");
let allTech = [];

function createTechItem(technology) {
    const item = techTemplate.content.firstElementChild.cloneNode(true);
    item.setAttribute("aria-label", technology.displayName);
    item.querySelector(".tech-fallback-name").textContent = technology.displayName;

    const icon = item.querySelector(".tech-tooltip-icon");
    if (technology.icon) {
        const isImage = /\/(?:[^/]+)$|\.(png|svg|jpe?g|webp)$/i.test(technology.icon);
        icon.className = isImage
            ? "tech-tooltip-icon tech-tooltip-icon-img"
            : `tech-tooltip-icon ${technology.icon}`;
        if (isImage) icon.style.backgroundImage = `url(${technology.icon})`;
    } else {
        icon.style.display = "none";
    }

    item.querySelector(".tech-tooltip-name").textContent = technology.displayName;
    item.querySelector(".tech-tooltip-yoe").textContent =
        `${technology.yoe} ${technology.yoe === 1 ? "year" : "years"} of experience`;
    return item;
}

function renderTechGrid(category = "All") {
    techGrid.innerHTML = "";
    const filtered = category === "All"
        ? allTech
        : allTech.filter((technology) => (technology.categories || []).includes(category));
    if (!filtered.length) {
        const empty = document.createElement("p");
        empty.textContent = "No technologies found in this category.";
        techGrid.appendChild(empty);
        return;
    }
    filtered.forEach((technology) => techGrid.appendChild(createTechItem(technology)));
}

techFilter.addEventListener("change", () => renderTechGrid(techFilter.value));

async function initTechStack() {
    try {
        const response = await fetch("json_files/tech.json");
        if (!response.ok) throw new Error(`Failed to load json_files/tech.json: ${response.status}`);
        allTech = await response.json();
        renderTechGrid(techFilter.value);
    } catch (error) {
        console.error(error);
        techGrid.innerHTML = "<p>Unable to load tech stack.</p>";
    }
}

initTechStack();
