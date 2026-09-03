const timelineTemplate = document.getElementById("tl-entry-template");
const awardTemplate = document.getElementById("award-node-template");
const accents = ["accent-violet", "accent-teal", "accent-plum", "accent-coral"];

function formatDate(dateString) {
    if (!dateString) return "Present";
    const [year, month] = dateString.split("-");
    return new Date(year, Number(month) - 1).toLocaleString("default", { month: "short" }) + ` ${year}`;
}

function createTimelineEntry(entry, index, isLast) {
    const element = timelineTemplate.content.firstElementChild.cloneNode(true);
    element.classList.add(accents[index % accents.length]);
    const image = element.querySelector(".tl-logo-img");
    if (entry.logo) {
        image.src = entry.logo;
        image.alt = `${entry.organization} logo`;
    } else {
        const fallback = document.createElement("span");
        fallback.textContent = entry.organization.charAt(0);
        fallback.style.cssText = "font-weight:700;font-size:1.1rem;color:var(--ink);";
        image.replaceWith(fallback);
    }
    if (isLast) element.querySelector(".tl-spine").classList.add("is-hidden");
    element.querySelector(".tl-card-head-title").textContent = entry.title;
    const organization = element.querySelector(".tl-card-head-org");
    organization.textContent = entry.organization;
    if (entry.website) {
        organization.href = entry.website;
        organization.addEventListener("click", (event) => event.stopPropagation());
    } else {
        organization.removeAttribute("href");
    }
    element.querySelector(".tl-date").textContent = `${formatDate(entry.dateStart)} - ${formatDate(entry.dateEnd)}`;
    const bullets = element.querySelector(".tl-bullets");
    (entry.bullets || []).forEach((text) => {
        const bullet = document.createElement("li");
        bullet.textContent = text;
        bullets.appendChild(bullet);
    });
    if (!entry.bullets || !entry.bullets.length) element.querySelector(".tl-card-body").style.display = "none";
    return element;
}

function renderTimeline(entries, container) {
    container.querySelectorAll(".tl-entry").forEach((entry) => entry.remove());
    entries.forEach((entry, index) => container.appendChild(createTimelineEntry(entry, index, index === entries.length - 1)));
}

function createAwardNode(award, index) {
    const element = awardTemplate.content.firstElementChild.cloneNode(true);
    element.classList.add(accents[index % accents.length]);
    const image = element.querySelector(".award-logo-img");
    if (award.logo) {
        image.src = award.logo;
        image.alt = `${award.organization} logo`;
    } else {
        const fallback = document.createElement("span");
        fallback.textContent = award.organization.charAt(0);
        fallback.style.cssText = "font-weight:700;font-size:1rem;color:var(--ink);";
        image.replaceWith(fallback);
    }
    element.querySelector(".award-title").textContent = award.title;
    element.querySelector(".award-org").textContent = award.organization;
    element.querySelector(".award-year").textContent = award.date;
    return element;
}

async function initExperienceAndAwards() {
    try {
        const response = await fetch("json_files/experience_and_leadership.json");
        if (!response.ok) throw new Error(`Failed to load experience data: ${response.status}`);
        const data = await response.json();
        renderTimeline(data.experience, document.getElementById("experience-list"));
        renderTimeline(data.leadership, document.getElementById("leadership-list"));
        const awardsTrack = document.getElementById("awards-track");
        awardsTrack.innerHTML = "";
        data.awards.forEach((award, index) => awardsTrack.appendChild(createAwardNode(award, index)));
    } catch (error) {
        console.error(error);
        document.getElementById("experience-list").innerHTML += "<p>Unable to load experience data.</p>";
        document.getElementById("awards-track").innerHTML = "<p>Unable to load awards.</p>";
    }
}

initExperienceAndAwards();
