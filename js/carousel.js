const viewport = document.querySelector(".carousel-viewport");
const track = document.getElementById("carousel-track");
const template = document.getElementById("project-card-template");
const prevButton = document.getElementById("prev-btn");
const nextButton = document.getElementById("next-btn");
const statusClasses = {
    finished: "is-finished",
    complete: "is-finished",
    "in progress": "is-in-progress",
    progress: "is-in-progress",
    planned: "is-planned",
    pending: "is-planned"
};

let currentIndex = 0;
let cards = [];

function createProjectCard(project, index) {
    const card = template.content.firstElementChild.cloneNode(true);
    const status = project.status || "Planned";
    card.classList.add(project.accent || "accent-violet");
    card.querySelector(".carousel-card-title").textContent = project.title;

    const statusElement = card.querySelector(".carousel-card-status");
    statusElement.classList.add(statusClasses[status.toLowerCase()] || "is-planned");
    statusElement.setAttribute("aria-label", `Status: ${status}`);

    const imageBox = card.querySelector(".carousel-card-image");
    if (project.image) {
        const image = document.createElement("img");
        image.src = project.image;
        image.alt = project.title;
        imageBox.appendChild(image);
    } else {
        imageBox.classList.add("no-image");
        imageBox.querySelector(".material-symbols-outlined").textContent = project.icon || "work";
    }

    card.querySelector(".carousel-card-description").textContent = project.description;
    const technologyList = card.querySelector(".carousel-card-tech");
    (project.technologies || []).forEach((technology) => {
        const item = document.createElement("li");
        item.textContent = technology;
        technologyList.appendChild(item);
    });

    const link = card.querySelector(".carousel-card-link");
    if (project.link) {
        link.href = project.link;
        link.addEventListener("click", (event) => event.stopPropagation());
    } else {
        link.remove();
    }

    card.addEventListener("click", () => updateCarousel(index));
    card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            updateCarousel(index);
        }
    });
    return card;
}

function updateButtons() {
    prevButton.disabled = currentIndex === 0;
    nextButton.disabled = currentIndex === cards.length - 1;
}

function updateCarousel(index, { smooth = true } = {}) {
    if (!cards.length) return;
    currentIndex = index;
    const activeCard = cards[currentIndex];
    cards.forEach((card, cardIndex) => card.classList.toggle("active", cardIndex === currentIndex));
    const cardLeft = activeCard.offsetLeft;
    viewport.scrollTo({
        left: cardLeft - viewport.offsetWidth / 2 + activeCard.offsetWidth / 2,
        behavior: smooth ? "smooth" : "auto"
    });
    updateButtons();
}

async function initCarousel() {
    try {
        const response = await fetch("json_files/projects.json");
        if (!response.ok) throw new Error(`Failed to load json_files/projects.json: ${response.status}`);
        const projects = await response.json();
        track.innerHTML = "";
        projects.forEach((project, index) => track.appendChild(createProjectCard(project, index)));
        cards = track.querySelectorAll(".carousel-card");
        updateCarousel(0);
    } catch (error) {
        console.error(error);
        track.innerHTML = "<li class='carousel-card'><div class='carousel-card-body'><p>Unable to load projects.</p></div></li>";
    }
}

prevButton.addEventListener("click", () => {
    if (currentIndex > 0) updateCarousel(currentIndex - 1);
});
nextButton.addEventListener("click", () => {
    if (currentIndex < cards.length - 1) updateCarousel(currentIndex + 1);
});
document.querySelector(".carousel-container").addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" && currentIndex < cards.length - 1) updateCarousel(currentIndex + 1);
    if (event.key === "ArrowLeft" && currentIndex > 0) updateCarousel(currentIndex - 1);
});
window.addEventListener("resize", () => updateCarousel(currentIndex, { smooth: false }));
initCarousel();
