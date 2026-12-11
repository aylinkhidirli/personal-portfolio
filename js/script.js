const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

const pageName = document.body.dataset.page;
const pageLinks = {
    home: "index.html",
    about: "about.html",
    projects: "projects.html",
    interests: "interests.html",
    contact: "contact.html"
};

if (pageName && navLinks) {
    navLinks.querySelectorAll("a").forEach((link) => {
        if (link.getAttribute("href") === pageLinks[pageName]) {
            link.setAttribute("aria-current", "page");
        }
    });
}

if ("startViewTransition" in document) {
    document.querySelectorAll('a[href$=".html"]').forEach((link) => {
        link.addEventListener("click", (event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            if (link.target === "_blank") return;
            event.preventDefault();
            document.startViewTransition(() => {
                window.location.href = link.href;
            });
        });
    });
}

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton && navLinks) {
        menuButton.setAttribute("aria-expanded", "false");
        navLinks.classList.remove("open");
        menuButton.focus();
    }
});

if (menuButton && navLinks) {
    menuButton.addEventListener("click", () => {
        const open = menuButton.getAttribute("aria-expanded") === "true";
        menuButton.setAttribute("aria-expanded", String(!open));
        navLinks.classList.toggle("open", !open);
    });
    navLinks.addEventListener("click", (event) => {
        if (event.target.closest("a")) {
            menuButton.setAttribute("aria-expanded", "false");
            navLinks.classList.remove("open");
        }
    });
}

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add("visible"));
}

const entrance = document.querySelector(".entrance");
if (entrance && !sessionStorage.getItem("portfolioEntranceSeen")) {
    sessionStorage.setItem("portfolioEntranceSeen", "true");
    window.setTimeout(() => entrance.classList.add("done"), 900);
} else if (entrance) {
    entrance.classList.add("done");
}