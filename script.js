document.addEventListener('DOMContentLoaded', () => {
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('is-open');
            navToggle.classList.toggle('is-open');
            navToggle.setAttribute('aria-expanded', isOpen);
        });

        // Close dropdown when any link is clicked
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('is-open');
                navToggle.classList.remove('is-open');
                navToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }
});

// ============================================================================
// ABOUT ME SECTION - Read More/Less Toggle
// ============================================================================

// Get DOM elements for the read more functionality
const btn = document.getElementById('read-more-btn');
const textWindow = document.getElementById('about-text-window');

// Listen for clicks on the "Read More" button
btn.addEventListener('click', function() {
    // Toggle the 'is-expanded' class to show/hide full text
    textWindow.classList.toggle('is-expanded');

    // Update button text based on whether content is expanded
    if (textWindow.classList.contains('is-expanded')) {
        btn.textContent = 'Read Less';
    } else {
        btn.textContent = 'Read More';
    }
});

// ============================================================================
// CAROUSEL SECTION - Dynamic Project Card Rendering & Navigation
// ============================================================================

// DOM element references for carousel functionality
const viewport = document.querySelector(".carousel-viewport");
const track = document.getElementById("carousel-track");
const template = document.getElementById("project-card-template");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");

// State variables to track carousel position
let currentIndex = 0;
let cards = [];

// Map project status values to CSS class names for styling
const statusClassByStatus = {
    finished: "is-finished",
    complete: "is-finished",
    "in progress": "is-in-progress",
    progress: "is-in-progress",
    planned: "is-planned",
    pending: "is-planned"
};

/**
 * Create a project card element from the template with project data
 * @param {object} project - The project data object
 * @param {number} index - The index of the project in the array
 * @returns {HTMLElement} The cloned and populated card element
 */
function createProjectCard(project, index) {
    // Clone the template to create a new card
    const card = template.content.firstElementChild.cloneNode(true);
    const status = project.status || "Planned";
    const accent = project.accent || "accent-violet";

    // Add accent color class (determines card theme colors)
    card.classList.add(accent);

    // Populate card title
    card.querySelector(".carousel-card-title").textContent = project.title;

    // Set up status indicator dot and label
    const statusSpan = card.querySelector(".carousel-card-status");
    statusSpan.classList.add(statusClassByStatus[status.toLowerCase()] || "is-planned");
    statusSpan.setAttribute("aria-label", `Status: ${status}`);
    
    // Add icon to the circular image placeholder
    // card.querySelector(".carousel-card-image .material-symbols-outlined").textContent = project.image || "work";

    const imageBox = card.querySelector(".carousel-card-image");

    if (project.image) {
        // Create an <img> element and insert it into the image box
        const img = document.createElement("img");
        img.src = project.image;
        img.alt = project.title;
        imageBox.appendChild(img);
    } else {
        // No image — fall back to the icon, same as before
        imageBox.classList.add("no-image");
        imageBox.querySelector(".material-symbols-outlined").textContent = project.icon || "work";
    }

    // Add project description
    card.querySelector(".carousel-card-description").textContent = project.description;

    // Populate technology tags list
    const techList = card.querySelector(".carousel-card-tech");
    (project.technologies || []).forEach((tech) => {
        const item = document.createElement("li");
        item.textContent = tech;
        techList.appendChild(item);
    });

    // Set the link to the project
    // const link = card.querySelector(".carousel-card-link");
    // link.href = project.link || "#";

    // Set the link to the project
    const link = card.querySelector(".carousel-card-link");
    if (project.link) {
        link.href = project.link;
    } else {
        link.remove(); // no link — remove the button entirely from the DOM
    }

    // Clicking the card itself navigates to that project
    card.addEventListener("click", () => updateCarousel(index));

    // Allow keyboard navigation: Enter or Space to select card
    card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            updateCarousel(index);
        }
    });

    // Prevent card click event when clicking the link
    link.addEventListener("click", (e) => e.stopPropagation());

    return card;
}

/**
 * Render all projects by creating and inserting cards into the carousel track
 * @param {array} projects - Array of project data objects from projects.json
 */
function renderProjects(projects) {
    // Clear existing cards
    track.innerHTML = "";

    // Create and add each project card to the track
    projects.forEach((project, index) => {
        track.appendChild(createProjectCard(project, index));
    });

    // Cache references to all carousel cards for later use
    cards = track.querySelectorAll(".carousel-card");
}

/**
 * Update carousel to show the card at the given index as active
 * @param {number} index - The index of the card to display
 * @param {object} options - Optional settings (smooth: bool for scroll animation)
 */
function updateCarousel(index, { smooth = true } = {}) {
    // Exit if no cards exist
    if (!cards.length) {
        return;
    }

    // Update current position tracker
    currentIndex = index;
    const activeCard = cards[currentIndex];

    // Remove 'active' class from all cards and add it only to the selected one
    cards.forEach((card, i) => {
        card.classList.toggle("active", i === currentIndex);
    });

    // Scroll the viewport to center the active card
    activeCard.scrollIntoView({
        behavior: smooth ? "smooth" : "auto",  // Smooth scrolling or instant
        inline: "center",                       // Center horizontally
        block: "nearest"                        // Don't scroll vertically
    });

    // Update button disabled states based on carousel position
    updateButtons();
}

/**
 * Enable/disable navigation buttons based on carousel position
 * Disables prev button at start, disables next button at end
 */
function updateButtons() {
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === cards.length - 1;
}

// Next button: move carousel forward one card
nextBtn.addEventListener("click", () => {
    if (currentIndex < cards.length - 1) {
        updateCarousel(currentIndex + 1);
    }
});

// Previous button: move carousel backward one card
prevBtn.addEventListener("click", () => {
    if (currentIndex > 0) {
        updateCarousel(currentIndex - 1);
    }
});

// Arrow key navigation: left/right arrows move between projects
document.querySelector(".carousel-container").addEventListener("keydown", (e) => {
    // Right arrow: move to next project
    if (e.key === "ArrowRight" && currentIndex < cards.length - 1) {
        e.preventDefault();
        updateCarousel(currentIndex + 1);
    }
    // Left arrow: move to previous project
    else if (e.key === "ArrowLeft" && currentIndex > 0) {
        e.preventDefault();
        updateCarousel(currentIndex - 1);
    }
});

// Re-center the active card when window is resized (no animation)
window.addEventListener("resize", () => {
    updateCarousel(currentIndex, { smooth: false });
});

/**
 * Initialize the carousel by fetching projects from projects.json
 * and rendering them into the DOM
 */
async function initCarousel() {
    try {
        // Fetch the projects data file
        const response = await fetch("projects.json");
        if (!response.ok) {
            throw new Error(`Failed to load projects.json: ${response.status}`);
        }

        // Parse the JSON data
        const projects = await response.json();

        // Render all projects into the carousel
        renderProjects(projects);

        // Display the first project as active
        updateCarousel(0);
    } catch (error) {
        // Log error to console for debugging
        console.error(error);

        // Show error message in carousel if data fails to load
        track.innerHTML = "<li class='carousel-card'><div class='carousel-card-body'><p>Unable to load projects.</p></div></li>";
    }
}

// Start the carousel initialization when the page loads
initCarousel();

// ============================================================================
// TECH STACK SECTION - Template-based Icon Grid + Tooltips
// ============================================================================

const techGrid = document.getElementById("tech-grid");
const techFilter = document.getElementById("tech-category-filter");
const techTemplate = document.getElementById("tech-item-template");

let allTech = [];
let allProjects = [];

/**
 * Create a single tech grid item from the template, populated with tech data
 */
function createTechItem(tech) {
    // Clone the template
    const item = techTemplate.content.firstElementChild.cloneNode(true);
    item.setAttribute("aria-label", tech.displayName);

    // Show icon OR fallback name, depending on whether icon exists
    // const iconEl = item.querySelector(".tech-icon");
    const fallbackEl = item.querySelector(".tech-fallback-name");


    // if (tech.icon) {
    //     if (tech.icon.startsWith("/") || tech.icon.startsWith("./")) {
    //         // Local image file (PNG, SVG, JPG, etc.)
    //         const img = document.createElement("img");
    //         img.src = tech.icon;
    //         img.alt = tech.displayName;
    //         img.className = "tech-icon-img";

    //         iconEl.replaceWith(img);
    //     } else {
    //         // Devicon class
    //         iconEl.className = `tech-icon ${tech.icon}`;
    //         iconEl.style.display = "";
    //     }

    //     fallbackEl.style.display = "none";
    // } else {
    //     iconEl.style.display = "none";
    //     fallbackEl.textContent = tech.displayName;
    //     fallbackEl.style.display = "";
    // }

    /* Changed to only have the name of the technology */
    fallbackEl.textContent = tech.displayName;
    fallbackEl.style.display = "";

    const tooltipIcon = item.querySelector(".tech-tooltip-icon");

    if (tech.icon) {
        const isFilePath =
            tech.icon.includes("/") ||
            tech.icon.endsWith(".png") ||
            tech.icon.endsWith(".svg") ||
            tech.icon.endsWith(".jpg") ||
            tech.icon.endsWith(".jpeg") ||
            tech.icon.endsWith(".webp");

        if (isFilePath) {
            tooltipIcon.className = "tech-tooltip-icon tech-tooltip-icon-img";
            tooltipIcon.style.backgroundImage = `url(${tech.icon})`;
            tooltipIcon.style.display = "";
        } else {
            tooltipIcon.className = `tech-tooltip-icon ${tech.icon}`;
            tooltipIcon.style.display = "";
        }
    } else {
        tooltipIcon.style.display = "none";
    }

    item.querySelector(".tech-tooltip-name").textContent = tech.displayName;

    // Populate years of experience
    const yoeText = `${tech.yoe} ${tech.yoe === 1 ? "year" : "years"} of experience`;
    item.querySelector(".tech-tooltip-yoe").textContent = yoeText;

    // // Populate associated project tags
    // const projectList = item.querySelector(".tech-tooltip-projects");
    // const noProjectsEl = item.querySelector(".tech-tooltip-no-projects");

    // const associatedProjects = (tech.projects || [])
    //     .map((projId) => allProjects.find((p) => p.id === projId))
    //     .filter(Boolean);

    // if (associatedProjects.length === 0) {
    //     noProjectsEl.style.display = "";
    // } else {
    //     associatedProjects.forEach((proj) => {
    //         const li = document.createElement("li");
    //         if (proj.link) {
    //             const a = document.createElement("a");
    //             a.href = proj.link;
    //             a.target = "_blank";
    //             a.rel = "noopener noreferrer";
    //             a.textContent = proj.title;
    //             a.addEventListener("click", (e) => e.stopPropagation());
    //             li.appendChild(a);
    //         } else {
    //             const span = document.createElement("span");
    //             span.textContent = proj.title;
    //             li.appendChild(span);
    //         }
    //         projectList.appendChild(li);
    //     });
    // }

    return item;
}

/**
 * Render the tech grid, optionally filtered by category
 */
function renderTechGrid(category = "All") {
    techGrid.innerHTML = "";

    const filtered = category === "All"
        ? allTech
        : allTech.filter((tech) => (tech.categories || []).includes(category));

    if (filtered.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "No technologies found in this category.";
        techGrid.appendChild(empty);
        return;
    }

    filtered.forEach((tech) => {
        techGrid.appendChild(createTechItem(tech));
    });
}

// Re-render grid when the category filter changes
techFilter.addEventListener("change", () => {
    renderTechGrid(techFilter.value);
});

/**
 * Initialize the tech stack section by fetching tech.json and projects.json
 */
async function initTechStack() {
    try {
        const [techResponse, projectsResponse] = await Promise.all([
            fetch("tech.json"),
            fetch("projects.json")
        ]);

        if (!techResponse.ok) {
            throw new Error(`Failed to load tech.json: ${techResponse.status}`);
        }
        if (!projectsResponse.ok) {
            throw new Error(`Failed to load projects.json: ${projectsResponse.status}`);
        }

        allTech = await techResponse.json();
        allProjects = await projectsResponse.json();

        renderTechGrid(techFilter.value);
    } catch (error) {
        console.error(error);
        techGrid.innerHTML = "<p>Unable to load tech stack.</p>";
    }
}

initTechStack();

// ============================================================================
// EXPERIENCE & LEADERSHIP SECTION
// ============================================================================

const tlTemplate = document.getElementById("tl-entry-template");

// Accent colors rotate across entries — same pool as the carousel
const tlAccents = ["accent-violet", "accent-teal", "accent-plum", "accent-coral"];

/**
 * Format a "YYYY-MM" date string into a readable label like "Jan 2025"
 * Returns "Present" if the value is null or undefined
 */
function formatDate(dateStr) {
    if (!dateStr) return "Present";
    const [year, month] = dateStr.split("-");
    // Month is 0-indexed in JS Date, so subtract 1 (e.g. "01" → 0 = January)
    const date = new Date(year, parseInt(month, 10) - 1);
    return date.toLocaleString("default", { month: "short" }) + " " + year;
}

/**
 * Build one timeline entry element from the template
 * @param {object}  entry  - one object from the experience or leadership array
 * @param {number}  index  - position in list, used to pick rotating accent color
 * @param {boolean} isLast - if true, hides the spine line below the logo
 */
function createTlEntry(entry, index, isLast) {
    // Clone the inert template — same pattern as createProjectCard and createTechItem
    const el = tlTemplate.content.firstElementChild.cloneNode(true);

    // Apply rotating accent class, which sets --entry-accent for the bullet dots
    el.classList.add(tlAccents[index % tlAccents.length]);

    // --- Logo ---
    const img = el.querySelector(".tl-logo-img");
    if (entry.logo) {
        img.src = entry.logo;
        img.alt = entry.organization + " logo";
    } else {
        // No logo path: show the first letter of the org name as a fallback
        const fallback = document.createElement("span");
        fallback.textContent = entry.organization.charAt(0);
        fallback.style.cssText = "font-weight:700;font-size:1.1rem;color:var(--ink);";
        img.replaceWith(fallback);
    }

    // --- Spine: hide the connecting line after the last entry in the group ---
    if (isLast) {
        el.querySelector(".tl-spine").classList.add("is-hidden");
    }

    // --- Header ---
    el.querySelector(".tl-card-head-title").textContent = entry.title;

    // Org name: link if website exists, plain text otherwise
    const orgEl = el.querySelector(".tl-card-head-org");
    orgEl.textContent = entry.organization;
    if (entry.website) {
        orgEl.href = entry.website;
        // Prevent the link click from bubbling up to the entry's own handler
        orgEl.addEventListener("click", (e) => e.stopPropagation());
    } else {
        orgEl.removeAttribute("href");
    }

    // Date range: "Jan 2025 – Present" etc.
    el.querySelector(".tl-date").textContent =
        formatDate(entry.dateStart) + " – " + formatDate(entry.dateEnd);

    // --- Bullets ---
    const ul = el.querySelector(".tl-bullets");
    (entry.bullets || []).forEach((text) => {
        const li = document.createElement("li");
        li.textContent = text;
        ul.appendChild(li);
    });

    // Hide the card body entirely if there are no bullets (e.g. Aggie Coding Club)
    if (!entry.bullets || entry.bullets.length === 0) {
        el.querySelector(".tl-card-body").style.display = "none";
    }

    return el;
}

/**
 * Render an array of entries into a target container
 * Only removes .tl-entry elements, so the <p class="tl-label"> heading is preserved
 */
function renderTlList(entries, container) {
    container.querySelectorAll(".tl-entry").forEach((el) => el.remove());

    entries.forEach((entry, index) => {
        const isLast = index === entries.length - 1;
        container.appendChild(createTlEntry(entry, index, isLast));
    });
}

/**
 * Fetch experience.json and populate both the Experience and Leadership lists
 */
async function initExperienceLeadership() {
    try {
        const response = await fetch("experience_and_leadership.json");
        if (!response.ok) throw new Error(`Failed to load experience.json: ${response.status}`);

        const data = await response.json();

        renderTlList(data.experience, document.getElementById("experience-list"));
        renderTlList(data.leadership, document.getElementById("leadership-list"));

    } catch (error) {
        console.error(error);
        document.getElementById("experience-list").innerHTML +=
            "<p>Unable to load experience data.</p>";
    }
}

initExperienceLeadership();

// ============================================================================
// AWARDS TIMELINE
// ============================================================================

const awardTemplate = document.getElementById("award-node-template");

// Same accent pool as the rest of the page
const awardAccents = ["accent-violet", "accent-teal", "accent-plum", "accent-coral"];

/**
 * Build one award node from the template
 * @param {object} award - one object from the awards array
 * @param {number} index - used to pick the rotating accent color
 */
function createAwardNode(award, index) {
    const el = awardTemplate.content.firstElementChild.cloneNode(true);

    // Rotating accent class controls the dot color
    el.classList.add(awardAccents[index % awardAccents.length]);

    // --- Logo ---
    const img = el.querySelector(".award-logo-img");
    if (award.logo) {
        img.src = award.logo;
        img.alt = award.organization + " logo";
    } else {
        // Fallback: first letter of the org name
        const fallback = document.createElement("span");
        fallback.textContent = award.organization.charAt(0);
        fallback.style.cssText = "font-weight:700;font-size:1rem;color:var(--ink);";
        img.replaceWith(fallback);
    }

    // --- Text content ---
    el.querySelector(".award-title").textContent = award.title;
    el.querySelector(".award-org").textContent = award.organization;

    // Awards use a plain year string ("2024") rather than a "YYYY-MM" date,
    // so no formatting needed — just drop it in directly
    el.querySelector(".award-year").textContent = award.date;

    return el;
}

/**
 * Render all award nodes into the track
 */
function renderAwards(awards) {
    const track = document.getElementById("awards-track");
    track.innerHTML = "";

    awards.forEach((award, index) => {
        track.appendChild(createAwardNode(award, index));
    });
}

/**
 * Awards data is already fetched by initExperienceLeadership —
 * we reuse the same fetch rather than making a second request to the same file
 */
async function initAwards() {
    try {
        const response = await fetch("experience_and_leadership.json");
        if (!response.ok) throw new Error(`Failed to load experience_and_leadership.json: ${response.status}`);

        const data = await response.json();
        renderAwards(data.awards);

    } catch (error) {
        console.error(error);
        document.getElementById("awards-track").innerHTML =
            "<p>Unable to load awards.</p>";
    }
}

initAwards();

// ============================================================================
// CONTACT FORM
// ============================================================================