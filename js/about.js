const readMoreButton = document.getElementById("read-more-btn");
const aboutTextWindow = document.getElementById("about-text-window");

if (readMoreButton && aboutTextWindow) {
    readMoreButton.addEventListener("click", () => {
        const isExpanded = aboutTextWindow.classList.toggle("is-expanded");
        readMoreButton.textContent = isExpanded ? "Read Less" : "Read More";
    });
}
