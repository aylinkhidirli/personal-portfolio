(() => {
    const canvas = document.querySelector("#town-canvas");
    const locationLabel = document.querySelector("#town-location");
    const runButton = document.querySelector(".town-run");
    if (!canvas || !locationLabel || !runButton) return;

    const context = canvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const world = { width: 2200, height: 1500 };
    const player = {
        x: 1100,
        y: 900,
        radius: 15,
        direction: "front",
        moving: false,
        running: false,
        frame: 0,
        frameTimer: 0,
        target: null
    };
    const camera = { x: 0, y: 0 };
    const keys = new Set();
    const buildings = [
        { x: 250, y: 215, width: 310, height: 220, label: "SCHOOL & LIBRARY", roof: "#b86b4a", wall: "#fff0d9", side: "#e7d4b8", awning: "#7193aa" },
        { x: 1630, y: 215, width: 330, height: 225, label: "THE LAB", roof: "#a9513d", wall: "#fff4df", side: "#e7d4b8", awning: "#7da0b3" },
        { x: 260, y: 1035, width: 320, height: 220, label: "BOOKSHOP & GARDEN", roof: "#ad6246", wall: "#fff2dc", side: "#e3d0b1", awning: "#7c9a79" },
        { x: 1630, y: 1040, width: 320, height: 215, label: "POST OFFICE", roof: "#bd7350", wall: "#fff1dc", side: "#e4d1b3", awning: "#6d91a9" }
    ];
    const blockedAreas = buildings.map(({ x, y, width, height }) => ({
        left: x - 12,
        top: y - 10,
        right: x + width + 18,
        bottom: y + height + 12
    }));
    const trees = [
        [100, 160], [720, 190], [1050, 170], [1440, 180], [2070, 180],
        [105, 650], [665, 540], [1530, 540], [2085, 640],
        [100, 1315], [720, 1320], [1080, 1370], [1450, 1320], [2080, 1320],
        [775, 850], [1425, 840]
    ];
    const flowers = Array.from({ length: 42 }, (_, index) => ({
        x: 95 + ((index * 173) % 2020),
        y: 120 + ((index * 241) % 1260),
        color: ["#e88da8", "#fff0d9", "#d68145", "#839b72"][index % 4],
        phase: index * 0.6
    })).filter((flower) => !blockedAreas.some((area) =>
        flower.x > area.left - 30 && flower.x < area.right + 30 &&
        flower.y > area.top - 30 && flower.y < area.bottom + 30
    ));
    const sprite = new Image();
    let spriteReady = false;
    let cssWidth = 0;
    let cssHeight = 0;
    let previousTime = 0;
    let animationId = 0;
    let pageVisible = true;
    let gameVisible = false;
    let displayedLocation = "";

    sprite.addEventListener("load", () => { spriteReady = true; });
    sprite.addEventListener("error", () => {
        locationLabel.textContent = "The Town · sprite unavailable; using a simple character";
    });
    sprite.src = "images/sprites/girl-spritesheet.png";

    function resizeCanvas() {
        const bounds = canvas.getBoundingClientRect();
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
        cssWidth = Math.max(1, bounds.width);
        cssHeight = Math.max(1, bounds.height);
        canvas.width = Math.round(cssWidth * pixelRatio);
        canvas.height = Math.round(cssHeight * pixelRatio);
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    function polygon(points, fill, stroke) {
        context.beginPath();
        context.moveTo(points[0][0], points[0][1]);
        for (let index = 1; index < points.length; index += 1) {
            context.lineTo(points[index][0], points[index][1]);
        }
        context.closePath();
        context.fillStyle = fill;
        context.fill();
        if (stroke) {
            context.strokeStyle = stroke;
            context.lineWidth = 3;
            context.stroke();
        }
    }

    function drawPath() {
        context.lineCap = "round";
        context.lineJoin = "round";
        context.strokeStyle = "#cfad7f";
        context.lineWidth = 142;
        context.beginPath();
        context.moveTo(420, 500);
        context.bezierCurveTo(700, 600, 845, 665, 1100, 735);
        context.bezierCurveTo(1370, 665, 1505, 600, 1800, 500);
        context.moveTo(420, 1310);
        context.bezierCurveTo(700, 1160, 845, 950, 1100, 865);
        context.bezierCurveTo(1370, 950, 1510, 1160, 1790, 1310);
        context.stroke();
        context.strokeStyle = "#e7cfaa";
        context.lineWidth = 112;
        context.stroke();

        context.fillStyle = "#f4e3c4";
        context.beginPath();
        context.arc(1100, 800, 190, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = "#c39a6f";
        context.lineWidth = 8;
        context.stroke();
        context.fillStyle = "#d4a778";
        context.beginPath();
        context.arc(1100, 800, 112, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#f4e3c4";
        context.beginPath();
        context.arc(1100, 800, 84, 0, Math.PI * 2);
        context.fill();
    }

    function drawCloud(x, y, scale) {
        context.save();
        context.translate(x, y);
        context.scale(scale, scale);
        context.fillStyle = "rgba(255, 249, 235, .74)";
        context.beginPath();
        context.arc(0, 10, 22, Math.PI, 0);
        context.arc(24, 0, 30, Math.PI, 0);
        context.arc(53, 12, 21, Math.PI, 0);
        context.lineTo(53, 24);
        context.lineTo(0, 24);
        context.closePath();
        context.fill();
        context.restore();
    }

    function drawDistantHills() {
        const drift = (camera.x * 0.035) % 70;
        context.fillStyle = "#91a981";
        context.beginPath();
        context.moveTo(0, 205);
        context.quadraticCurveTo(cssWidth * 0.2 - drift, 92, cssWidth * 0.42, 190);
        context.quadraticCurveTo(cssWidth * 0.7 + drift, 72, cssWidth, 190);
        context.lineTo(cssWidth, 270);
        context.lineTo(0, 270);
        context.closePath();
        context.fill();
    }

    function drawTree(x, y, time) {
        const sway = reducedMotion.matches ? 0 : Math.sin(time * 0.0015 + x) * 2;
        context.fillStyle = "#9c6545";
        context.fillRect(x - 7, y + 9, 14, 33);
        context.fillStyle = "#78916e";
        context.beginPath();
        context.arc(x + sway, y, 29, 0, Math.PI * 2);
        context.arc(x - 17 + sway, y + 10, 21, 0, Math.PI * 2);
        context.arc(x + 17 + sway, y + 12, 22, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "rgba(255, 240, 217, .34)";
        context.beginPath();
        context.arc(x - 8 + sway, y - 9, 8, 0, Math.PI * 2);
        context.fill();
    }

    function drawBuilding(building) {
        const { x, y, width, height } = building;
        context.fillStyle = "rgba(79, 56, 45, .16)";
        context.beginPath();
        context.ellipse(x + width / 2 + 12, y + height + 15, width * 0.58, 29, 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = building.wall;
        context.fillRect(x, y + 42, width, height - 42);
        polygon([[x + width - 34, y + 56], [x + width + 16, y + 38], [x + width + 16, y + height - 2], [x + width - 34, y + height - 2]], building.side);
        polygon([[x - 22, y + 54], [x + 42, y - 12], [x + width - 36, y - 12], [x + width + 22, y + 54]], building.roof, "#7b4335");
        polygon([[x + 42, y - 12], [x + width - 36, y - 12], [x + width + 22, y + 54], [x + width - 25, y + 54]], building.roof);

        context.fillStyle = "#7294a8";
        for (const windowX of [x + 48, x + width - 91]) {
            context.fillRect(windowX, y + 90, 43, 48);
            context.strokeStyle = "#fff4df";
            context.lineWidth = 4;
            context.strokeRect(windowX, y + 90, 43, 48);
            context.beginPath();
            context.moveTo(windowX + 21, y + 91);
            context.lineTo(windowX + 21, y + 137);
            context.moveTo(windowX + 1, y + 113);
            context.lineTo(windowX + 42, y + 113);
            context.stroke();
        }
        context.fillStyle = "#875343";
        context.fillRect(x + width / 2 - 28, y + height - 74, 56, 74);
        context.fillStyle = "#d9b685";
        context.beginPath();
        context.arc(x + width / 2 + 16, y + height - 37, 3, 0, Math.PI * 2);
        context.fill();

        context.fillStyle = building.awning;
        context.fillRect(x + width / 2 - 68, y + 42, 136, 25);
        for (let stripe = 0; stripe < 4; stripe += 1) {
            context.fillStyle = stripe % 2 === 0 ? "#fff4df" : building.awning;
            context.fillRect(x + width / 2 - 68 + stripe * 34, y + 42, 17, 25);
        }
        context.fillStyle = "#fff6ea";
        context.strokeStyle = "#8b6045";
        context.lineWidth = 2;
        context.beginPath();
        context.roundRect(x + width / 2 - 104, y + height + 27, 208, 35, 10);
        context.fill();
        context.stroke();
        context.fillStyle = "#392b39";
        context.font = "700 13px 'DM Sans', sans-serif";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(building.label, x + width / 2, y + height + 45);
    }

    function drawAmbient(time) {
        for (let index = 0; index < 3; index += 1) {
            const drift = reducedMotion.matches ? 0 : time * 0.008;
            const x = ((drift + index * 510 - camera.x * 0.035) % (cssWidth + 180)) - 90;
            const y = 55 + index * 36 - camera.y * (reducedMotion.matches ? 0 : 0.012);
            drawCloud(x, y, 0.8 + index * 0.14);
        }
        for (const flower of flowers) {
            const sway = Math.sin(time * 0.002 + flower.phase) * 2;
            context.fillStyle = flower.color;
            context.beginPath();
            context.arc(flower.x + sway, flower.y, 3, 0, Math.PI * 2);
            context.fill();
        }
    }

    function drawPlayer(time) {
        if (spriteReady) {
            const columns = { front: 0, back: 1, left: 2, right: 3 };
            const row = player.moving ? player.frame : 0;
            const frameWidth = 128;
            const frameHeight = 180;
            const drawWidth = 64;
            const drawHeight = 90;
            context.imageSmoothingEnabled = true;
            context.drawImage(
                sprite,
                columns[player.direction] * frameWidth,
                row * frameHeight,
                frameWidth,
                frameHeight,
                player.x - drawWidth / 2,
                player.y - drawHeight + 8,
                drawWidth,
                drawHeight
            );
            return;
        }

        context.fillStyle = "rgba(42, 23, 71, .16)";
        context.beginPath();
        context.ellipse(player.x, player.y + 3, 18, 8, 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#2a1747";
        context.beginPath();
        context.arc(player.x, player.y - 27, 12, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#f3d9e8";
        context.beginPath();
        context.arc(player.x - 4, player.y - 29, 2, 0, Math.PI * 2);
        context.arc(player.x + 4, player.y - 29, 2, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#7193aa";
        context.fillRect(player.x - 12, player.y - 17, 24, 25);
        context.fillStyle = "#fff6ea";
        context.fillRect(player.x - 9, player.y + 5, 7, 10);
        context.fillRect(player.x + 3, player.y + 5, 7, 10);
    }

    function drawWorld(time) {
        context.clearRect(0, 0, cssWidth, cssHeight);
        const sky = context.createLinearGradient(0, 0, 0, cssHeight);
        sky.addColorStop(0, "#a9d2df");
        sky.addColorStop(0.52, "#dce8d3");
        sky.addColorStop(1, "#b8c99a");
        context.fillStyle = sky;
        context.fillRect(0, 0, cssWidth, cssHeight);
        drawAmbient(time);
        drawDistantHills();

        context.save();
        context.translate(-camera.x, -camera.y);
        context.fillStyle = "#a9bc8d";
        context.fillRect(0, camera.y + 220, world.width, world.height);

        drawPath();
        trees.forEach(([x, y]) => drawTree(x, y, time));
        flowers.forEach((flower) => {
            context.fillStyle = flower.color;
            context.beginPath();
            context.arc(flower.x, flower.y, 3, 0, Math.PI * 2);
            context.fill();
        });
        buildings.forEach(drawBuilding);

        context.fillStyle = "rgba(42, 23, 71, .12)";
        context.beginPath();
        context.ellipse(1100, 728, 56, 16, 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#b86b4a";
        context.fillRect(1074, 650, 52, 72);
        context.fillStyle = "#f3d9e8";
        context.beginPath();
        context.arc(1100, 650, 26, Math.PI, Math.PI * 2);
        context.fill();
        context.fillStyle = "#2a1747";
        context.font = "700 18px Fredoka, sans-serif";
        context.textAlign = "center";
        context.fillText("CENTRAL PLAZA", 1100, 860);

        drawPlayer(time);
        context.restore();
    }

    function blockedAt(x, y) {
        return blockedAreas.some((area) =>
            x + player.radius > area.left &&
            x - player.radius < area.right &&
            y + player.radius > area.top &&
            y - player.radius < area.bottom
        );
    }

    function moveTo(x, y) {
        const dx = x - player.x;
        const dy = y - player.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 1) return;
        const speed = player.running ? 260 : 150;
        const step = Math.min(distance, speed * currentDelta);
        const previousX = player.x;
        const previousY = player.y;
        const nextX = player.x + (dx / distance) * step;
        const nextY = player.y + (dy / distance) * step;
        if (!blockedAt(nextX, player.y)) player.x = nextX;
        if (!blockedAt(player.x, nextY)) player.y = nextY;
        setDirection(dx, dy);
        if (distance <= step + 1 || (player.x === previousX && player.y === previousY)) player.target = null;
    }

    function setDirection(dx, dy) {
        if (Math.abs(dx) > Math.abs(dy)) player.direction = dx < 0 ? "left" : "right";
        else player.direction = dy < 0 ? "back" : "front";
    }

    let currentDelta = 0;

    function update(delta, time) {
        currentDelta = delta;
        const horizontal = Number(keys.has("ArrowRight") || keys.has("d")) - Number(keys.has("ArrowLeft") || keys.has("a"));
        const vertical = Number(keys.has("ArrowDown") || keys.has("s")) - Number(keys.has("ArrowUp") || keys.has("w"));
        player.running = keys.has("Shift") || runButton.getAttribute("aria-pressed") === "true";
        player.moving = horizontal !== 0 || vertical !== 0;

        if (player.moving) {
            player.target = null;
            const length = Math.hypot(horizontal, vertical);
            const speed = player.running ? 260 : 150;
            const dx = (horizontal / length) * speed * delta;
            const dy = (vertical / length) * speed * delta;
            if (!blockedAt(player.x + dx, player.y)) player.x += dx;
            if (!blockedAt(player.x, player.y + dy)) player.y += dy;
            setDirection(dx, dy);
        } else if (player.target) {
            const oldX = player.x;
            const oldY = player.y;
            moveTo(player.target.x, player.target.y);
            player.moving = player.x !== oldX || player.y !== oldY;
        }

        player.x = Math.max(player.radius, Math.min(world.width - player.radius, player.x));
        player.y = Math.max(player.radius, Math.min(world.height - player.radius, player.y));
        if (player.moving) {
            player.frameTimer += delta * 1000;
            const frameSpeed = reducedMotion.matches ? 260 : (player.running ? 105 : 175);
            if (player.frameTimer >= frameSpeed) {
                player.frame = player.frame === 0 ? 1 : 0;
                player.frameTimer %= frameSpeed;
            }
        } else {
            player.frame = 0;
            player.frameTimer = 0;
        }

        const targetX = player.x - cssWidth / 2;
        const targetY = player.y - cssHeight / 2;
        camera.x += (Math.max(0, Math.min(world.width - cssWidth, targetX)) - camera.x) * Math.min(1, delta * 5);
        camera.y += (Math.max(0, Math.min(world.height - cssHeight, targetY)) - camera.y) * Math.min(1, delta * 5);
        updateLocation();
    }

    function updateLocation() {
        if (Math.hypot(player.x - 1100, player.y - 800) < 225) {
            if (displayedLocation !== "Central plaza") {
                displayedLocation = "Central plaza";
                locationLabel.textContent = displayedLocation;
            }
            return;
        }
        let nearest = "Central plaza";
        let nearestDistance = Infinity;
        for (const building of buildings) {
            const centerX = building.x + building.width / 2;
            const centerY = building.y + building.height / 2;
            const distance = Math.hypot(player.x - centerX, player.y - centerY);
            if (distance < nearestDistance) {
                nearestDistance = distance;
                nearest = building.label.toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
            }
        }
        const nextLocation = nearestDistance < 300 ? nearest : "Town paths";
        if (nextLocation !== displayedLocation) {
            displayedLocation = nextLocation;
            locationLabel.textContent = nextLocation;
        }
    }

    function frame(time) {
        animationId = 0;
        if (!pageVisible || !gameVisible || document.hidden) return;
        const delta = Math.min(Math.max((time - previousTime) / 1000, 0), 0.04);
        previousTime = time;
        update(delta, time);
        drawWorld(time);
        animationId = window.requestAnimationFrame(frame);
    }

    function start() {
        if (animationId || !pageVisible || !gameVisible || document.hidden) return;
        previousTime = performance.now();
        animationId = window.requestAnimationFrame(frame);
    }

    function stop() {
        if (!animationId) return;
        window.cancelAnimationFrame(animationId);
        animationId = 0;
    }

    function refreshLoop() {
        if (pageVisible && gameVisible && !document.hidden) start();
        else stop();
    }

    canvas.addEventListener("pointerdown", (event) => {
        const bounds = canvas.getBoundingClientRect();
        const targetX = Math.max(player.radius, Math.min(world.width - player.radius, event.clientX - bounds.left + camera.x));
        const targetY = Math.max(player.radius, Math.min(world.height - player.radius, event.clientY - bounds.top + camera.y));
        player.target = { x: targetX, y: targetY };
        canvas.focus({ preventScroll: true });
    });

    document.addEventListener("keydown", (event) => {
        const isMoveKey = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d", "W", "A", "S", "D", "Shift"].includes(event.key);
        if (!isMoveKey) return;
        if (event.target instanceof HTMLElement && event.target.matches("input, textarea, select, a, button")) return;
        event.preventDefault();
        keys.add(event.key.length === 1 ? event.key.toLowerCase() : event.key);
    });
    document.addEventListener("keyup", (event) => {
        keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key);
    });
    window.addEventListener("blur", () => keys.clear());

    document.querySelectorAll("[data-town-key]").forEach((button) => {
        const key = button.dataset.townKey;
        const release = (event) => {
            event.preventDefault();
            keys.delete(key);
        };
        button.addEventListener("pointerdown", (event) => {
            event.preventDefault();
            button.setPointerCapture(event.pointerId);
            keys.add(key);
        });
        button.addEventListener("pointerup", release);
        button.addEventListener("pointercancel", release);
        button.addEventListener("lostpointercapture", release);
    });

    const releaseRun = (event) => {
        event.preventDefault();
        runButton.setAttribute("aria-pressed", "false");
    };
    runButton.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        runButton.setPointerCapture(event.pointerId);
        runButton.setAttribute("aria-pressed", "true");
    });
    runButton.addEventListener("pointerup", releaseRun);
    runButton.addEventListener("pointercancel", releaseRun);
    runButton.addEventListener("lostpointercapture", releaseRun);
    runButton.addEventListener("keydown", (event) => {
        if (event.key === " " || event.key === "Enter") runButton.setAttribute("aria-pressed", "true");
    });
    runButton.addEventListener("keyup", (event) => {
        if (event.key === " " || event.key === "Enter") runButton.setAttribute("aria-pressed", "false");
    });

    const resizeObserver = new ResizeObserver(() => {
        resizeCanvas();
        refreshLoop();
    });
    resizeObserver.observe(canvas);
    document.addEventListener("visibilitychange", refreshLoop);
    const visibilityObserver = new IntersectionObserver((entries) => {
        gameVisible = entries[0].isIntersecting;
        refreshLoop();
    });
    visibilityObserver.observe(canvas);

    resizeCanvas();
    gameVisible = true;
    drawWorld(performance.now());
    start();
})();
