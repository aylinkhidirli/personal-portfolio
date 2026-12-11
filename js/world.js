const worldToggle = document.querySelector("#world-toggle");
const worldPanel = document.querySelector("#world-panel");
const worldStatus = document.querySelector("#world-status");
const stationPanel = document.querySelector("#station-panel");
const stationTitle = document.querySelector("#station-title");
const stationContent = document.querySelector("#station-content");
const stationClose = document.querySelector("#station-close");

const stationDetails = {
    education: {
        title: "Education",
        text: "I am a Computer Science student at ADA University. I am curious about AI and computer science and enjoy exploring connections between different branches of technology."
    },
    activities: {
        title: "Activities and experience",
        text: "My activities include Sabahın Alimləri 2025, TriCrypt, CipherBud, my July 2025 IT internship at GPOLICY LLC, and a computer vision project using OpenCV."
    },
    skills: {
        title: "Skills and tools",
        text: "Confirmed tools include Microsoft MakeCode, Bug Arena, LEGO Mindstorms EV3, JavaScript, OpenCV, breadboards, logic gates, and EV3 sensors and motors."
    },
    journey: {
        title: "My journey",
        text: "My work has moved between circuits, robotics, coding workshops, cryptography, cybersecurity education, and computer vision. I learn by experimenting."
    },
    learning: {
        title: "Currently learning",
        text: "I am exploring unfamiliar fields and intersections in technology. I am also learning about Chinese, Korean, and Japanese writing systems and cultures."
    }
};

function openStation(id) {
    const detail = stationDetails[id];
    if (!detail) return;
    stationTitle.textContent = detail.title;
    stationContent.textContent = detail.text;
    stationPanel.hidden = false;
    stationClose.focus();
}

document.querySelectorAll("[data-jump]").forEach((button) => {
    button.addEventListener("click", () => {
        const id = button.dataset.jump;
        const textSection = document.querySelector("#" + id);
        if (textSection) textSection.scrollIntoView({ behavior: "smooth", block: "start" });
        openStation(id);
    });
});

if (stationClose) {
    stationClose.addEventListener("click", () => {
        stationPanel.hidden = true;
    });
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (worldToggle && worldPanel) {
    if (prefersReducedMotion.matches) {
        worldToggle.textContent = "Open world as an option";
        worldStatus.textContent = "Reduced motion is enabled, so the text view is the default.";
    }
    worldToggle.addEventListener("click", () => {
        const open = worldToggle.getAttribute("aria-expanded") === "true";
        worldToggle.setAttribute("aria-expanded", String(!open));
        worldPanel.hidden = open;
        worldToggle.textContent = open ? "Open the world" : "Close the world";
        if (!open) {
            worldStatus.textContent = "Use arrow keys, WASD, or the touch buttons to explore.";
            initializeWorld();
            document.dispatchEvent(new CustomEvent("portfolio-world-opened"));
        }
    });
}

let worldStarted = false;

function initializeWorld() {
    if (worldStarted) return;
    worldStarted = true;

    const canvas = document.querySelector("#worldCanvas");
    const stage = document.querySelector("#world-stage");
    if (!canvas || !stage) return;

    const context = canvas.getContext("2d");
    const world = {
        width: 900,
        height: 580,
        player: { x: 450, y: 440, size: 22 },
        keys: {},
        visible: true,
        frameId: null
    };

    const stations = [
        { id: "education", x: 150, y: 180, label: "Education", color: "#5b3aa8", shape: "school" },
        { id: "activities", x: 360, y: 150, label: "Activities", color: "#c4372f", shape: "tower" },
        { id: "skills", x: 575, y: 230, label: "Skills", color: "#2c8a8f", shape: "workshop" },
        { id: "journey", x: 735, y: 150, label: "Journey", color: "#8f8a2e", shape: "garden" },
        { id: "learning", x: 720, y: 390, label: "Learning", color: "#e88da8", shape: "library" },
        { id: "projects", x: 310, y: 420, label: "Projects", color: "#c4372f", link: "projects.html", shape: "project" },
        { id: "interests", x: 520, y: 420, label: "Interests", color: "#8f8a2e", link: "interests.html", shape: "garden" },
        { id: "contact", x: 820, y: 460, label: "Contact", color: "#2c8a8f", link: "contact.html", shape: "mail" }
    ];

    function resizeCanvas() {
        const rect = stage.getBoundingClientRect();
        const scale = rect.width / world.width;
        canvas.style.height = world.height * scale + "px";
    }

    function drawRoundedRect(x, y, width, height, radius, fill) {
        context.beginPath();
        context.roundRect(x, y, width, height, radius);
        context.fillStyle = fill;
        context.fill();
    }

    function drawStation(station) {
        const distance = Math.hypot(world.player.x - station.x, world.player.y - station.y);
        if (distance < 58) context.shadowBlur = 18;
        context.shadowColor = "#f3d9e8";
        context.fillStyle = "#fff6ea";
        context.strokeStyle = "#2a1747";
        context.lineWidth = 3;
        drawRoundedRect(station.x - 42, station.y - 36, 84, 72, 16, station.color);
        context.strokeRect(station.x - 42, station.y - 36, 84, 72);
        context.shadowBlur = 0;

        context.fillStyle = "#fff6ea";
        context.beginPath();
        context.arc(station.x, station.y - 14, 14, 0, Math.PI * 2);
        context.fill();
        context.stroke();

        context.fillStyle = "#2a1747";
        context.font = "600 14px DM Sans, sans-serif";
        context.textAlign = "center";
        context.fillText(station.label, station.x, station.y + 58);
    }

    function drawWorld() {
        context.clearRect(0, 0, world.width, world.height);
        context.fillStyle = "#f2b27a";
        context.fillRect(0, 0, world.width, world.height);

        context.fillStyle = "#e88da8";
        context.beginPath();
        context.moveTo(0, 250);
        context.quadraticCurveTo(180, 190, 360, 260);
        context.quadraticCurveTo(570, 330, 900, 220);
        context.lineTo(900, 580);
        context.lineTo(0, 580);
        context.fill();

        context.fillStyle = "#fff6ea";
        context.beginPath();
        context.moveTo(0, 430);
        context.bezierCurveTo(180, 350, 280, 470, 470, 390);
        context.bezierCurveTo(610, 330, 730, 460, 900, 400);
        context.lineTo(900, 455);
        context.bezierCurveTo(710, 500, 560, 400, 420, 470);
        context.bezierCurveTo(260, 530, 160, 430, 0, 500);
        context.fill();

        stations.forEach(drawStation);

        context.fillStyle = "#2a1747";
        context.beginPath();
        context.arc(world.player.x, world.player.y, world.player.size, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#f3d9e8";
        context.beginPath();
        context.arc(world.player.x - 7, world.player.y - 5, 3, 0, Math.PI * 2);
        context.arc(world.player.x + 7, world.player.y - 5, 3, 0, Math.PI * 2);
        context.fill();
    }

    function update() {
        const speed = 3.4;
        if (world.keys.ArrowLeft || world.keys.a) world.player.x -= speed;
        if (world.keys.ArrowRight || world.keys.d) world.player.x += speed;
        if (world.keys.ArrowUp || world.keys.w) world.player.y -= speed;
        if (world.keys.ArrowDown || world.keys.s) world.player.y += speed;
        world.player.x = Math.max(30, Math.min(world.width - 30, world.player.x));
        world.player.y = Math.max(60, Math.min(world.height - 35, world.player.y));
    }

    function loop() {
        if (!world.visible || document.hidden || worldPanel.hidden) {
            world.frameId = null;
            return;
        }
        update();
        drawWorld();
        world.frameId = requestAnimationFrame(loop);
    }

    function startLoop() {
        if (!world.frameId) world.frameId = requestAnimationFrame(loop);
    }

    document.addEventListener("keydown", (event) => {
        if (!worldPanel.hidden && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "w", "a", "s", "d"].includes(event.key)) {
            event.preventDefault();
            world.keys[event.key] = true;
        }
        if (!worldPanel.hidden && (event.key === "Enter" || event.key === " ")) {
            const nearby = stations.find((station) => Math.hypot(world.player.x - station.x, world.player.y - station.y) < 65);
            if (nearby) {
                if (nearby.link) window.location.href = nearby.link;
                else openStation(nearby.id);
            }
        }
    });
    document.addEventListener("keyup", (event) => { world.keys[event.key] = false; });

    document.querySelectorAll(".world-controls button").forEach((button) => {
        const direction = button.dataset.direction;
        const map = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" };
        const key = map[direction];
        button.addEventListener("pointerdown", () => { world.keys[key] = true; });
        button.addEventListener("pointerup", () => { world.keys[key] = false; });
        button.addEventListener("pointerleave", () => { world.keys[key] = false; });
    });

    canvas.addEventListener("pointerdown", (event) => {
        const rect = canvas.getBoundingClientRect();
        const x = (event.clientX - rect.left) * (world.width / rect.width);
        const y = (event.clientY - rect.top) * (world.height / rect.height);
        const nearby = stations.find((station) => Math.hypot(x - station.x, y - station.y) < 70);
        if (nearby) {
            if (nearby.link) window.location.href = nearby.link;
            else openStation(nearby.id);
        } else {
            world.player.x += (x - world.player.x) * 0.18;
            world.player.y += (y - world.player.y) * 0.18;
        }
    });

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            world.visible = false;
            if (world.frameId) cancelAnimationFrame(world.frameId);
            world.frameId = null;
        } else {
            world.visible = true;
            startLoop();
        }
    });

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries) => {
            world.visible = entries[0].isIntersecting;
            if (world.visible) startLoop();
            else if (world.frameId) {
                cancelAnimationFrame(world.frameId);
                world.frameId = null;
            }
        });
        observer.observe(stage);
    }

    window.addEventListener("resize", resizeCanvas);
    document.addEventListener("portfolio-world-opened", startLoop);
    resizeCanvas();
    drawWorld();
    startLoop();
}
