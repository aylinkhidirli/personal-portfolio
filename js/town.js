(() => {
    const canvas = document.querySelector("#town-canvas");
    if (!canvas) {
        console.error("The town scene could not start because #town-canvas is missing.");
        return;
    }
    const context = canvas.getContext("2d");
    if (!context) {
        console.error("The town scene could not start because Canvas 2D is unavailable.");
        return;
    }

    const interaction = document.querySelector("#town-interaction");
    const interactionLabel = document.querySelector("#town-interaction-label");
    const interactButton = document.querySelector("#town-interact-button");
    const districtPanel = document.querySelector("#town-district-panel");
    const districtTitle = document.querySelector("#town-district-title");
    const districtCopy = document.querySelector("#town-district-copy");
    const districtLink = document.querySelector("#town-district-link");
    const districtClose = document.querySelector("#town-district-close");
    const locationLabel = document.querySelector("#town-location");
    const runButton = document.querySelector(".town-run");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const WORLD_SIZE = 2200;
    const WORLD_CENTER = WORLD_SIZE / 2;
    const EARTH_RADIUS = 1450;
    const EARTH_THICKNESS = 72;
    const ISO_X = 0.58;
    const ISO_Y = 0.29;
    const TOWN_ZOOM = 0.56;
    const PLAYER_CLEARANCE = 150;
    const FRONT_CLEARANCE = 280;
    const APPROACH_RADIUS = 190;
    const ARRIVAL_RADIUS = 78;
    const PLAYER_FRAME_WIDTH = 128;
    const PLAYER_FRAME_HEIGHT = 180;
    const playerSprite = new Image();
    let spriteRequested = false;
    playerSprite.addEventListener("error", () => {
        console.error("The town character sprite could not be loaded from images/sprites/girl-spritesheet.png.");
    });

    const project = (x, y, height = 0) => ({
        x: (x - y) * ISO_X + WORLD_SIZE * ISO_X,
        y: (x + y) * ISO_Y - height
    });

    const unproject = (x, y) => {
        const horizontal = (x - WORLD_SIZE * ISO_X) / ISO_X;
        const vertical = y / ISO_Y;
        return {
            x: (horizontal + vertical) / 2,
            y: (vertical - horizontal) / 2
        };
    };

    const districts = [
        {
            id: "about",
            title: "School & Library",
            label: "SCHOOL · LIBRARY",
            x: 250,
            y: 250,
            width: 410,
            depth: 320,
            wallHeight: 150,
            roofHeight: 75,
            wall: "#f0d9b8",
            side: "#d8b98f",
            roof: "#b9654c",
            door: { x: 455, y: 870 },
            summary: "The school and library lead to my About page, with my education, skills, projects outside class, and experience.",
            href: "about.html"
        },
        {
            id: "projects",
            title: "The Lab",
            label: "THE LAB",
            x: 1510,
            y: 220,
            width: 430,
            depth: 330,
            wallHeight: 165,
            roofHeight: 78,
            wall: "#f4e3c9",
            side: "#d4c2a3",
            roof: "#688ca0",
            door: { x: 1725, y: 850 },
            summary: "The Lab represents my three course projects: Logic Gates, Hour of AI, and Robotics. Open Projects for their real descriptions, images, tools, and videos.",
            href: "projects.html"
        },
        {
            id: "interests",
            title: "Bookshop & Garden",
            label: "BOOKSHOP · GARDEN",
            x: 250,
            y: 1530,
            width: 420,
            depth: 350,
            wallHeight: 145,
            roofHeight: 72,
            wall: "#ead7ba",
            side: "#ceb99b",
            roof: "#bd7655",
            storefront: true,
            awning: "#a7654f",
            door: { x: 460, y: 2180 },
            summary: "A quieter corner of town. My Interests page shares a little about what I enjoy outside my course work.",
            href: "interests.html"
        },
        {
            id: "contact",
            title: "Post Office",
            label: "POST OFFICE",
            x: 1850,
            y: 1450,
            width: 340,
            depth: 300,
            wallHeight: 150,
            roofHeight: 72,
            wall: "#eadfc9",
            side: "#cfc2a9",
            roof: "#b77e61",
            storefront: true,
            awning: "#6d8d96",
            door: { x: 2020, y: 2050 },
            summary: "The post office points to my Contact page and its public ways to connect.",
            href: "contact.html"
        }
    ];

    const shops = [
        { x: 35, y: 500, width: 210, depth: 220, wallHeight: 118, roofHeight: 56, wall: "#ead8b8", side: "#c7b697", roof: "#a9624b", label: "FLOWER SHOP", storefront: true, awning: "#b96e5c" },
        { x: 1945, y: 500, width: 205, depth: 245, wallHeight: 120, roofHeight: 58, wall: "#efdbbd", side: "#cbb79a", roof: "#678c9b", label: "TEA HOUSE", storefront: true, awning: "#71949a" },
        { x: 850, y: 35, width: 250, depth: 175, wallHeight: 110, roofHeight: 52, wall: "#e9d8bd", side: "#c7b698", roof: "#af755b", label: "STATIONER", storefront: true, awning: "#b98757" }
    ];

    const allBuildings = [...districts, ...shops];
    const destinations = [
        {
            id: "home",
            title: "Central Plaza · Home",
            label: "Central Plaza",
            point: { x: 1100, y: 1220 },
            summary: "Return to the portfolio home page for my introduction, profile photo, and direct links.",
            href: "index.html"
        },
        ...districts.map((district) => ({
            ...district,
            point: district.door,
            label: district.title
        })),
        {
            id: "github",
            title: "GitHub Board",
            label: "GitHub Board",
            point: { x: 1100, y: 850 },
            summary: "Open the GitHub repository for this portfolio.",
            href: "https://github.com/aylinkhidirli/personal-portfolio",
            external: true
        }
    ];

    const paths = [
        [ { x: 1100, y: 1100 }, { x: 900, y: 950 }, { x: 810, y: 870 }, { x: 455, y: 870 } ],
        [ { x: 1100, y: 1100 }, { x: 1350, y: 1000 }, { x: 1410, y: 900 }, { x: 1725, y: 850 } ],
        [ { x: 1100, y: 1100 }, { x: 980, y: 1350 }, { x: 850, y: 1650 }, { x: 850, y: 2170 }, { x: 460, y: 2180 } ],
        [ { x: 1100, y: 1100 }, { x: 1450, y: 1300 }, { x: 1650, y: 1600 }, { x: 1650, y: 2040 }, { x: 2020, y: 2050 } ],
        [ { x: 1100, y: 1100 }, { x: 1100, y: 850 } ]
    ];

    const trees = [
        { x: 290, y: 120 }, { x: 700, y: 140 }, { x: 1210, y: 145 }, { x: 1440, y: 100 },
        { x: 1120, y: 285 }, { x: 1430, y: 430 }, { x: 2110, y: 460 }, { x: 2160, y: 720 },
        { x: 90, y: 960 }, { x: 120, y: 1250 }, { x: 785, y: 720 }, { x: 1980, y: 1330 },
        { x: 2130, y: 1480 }, { x: 125, y: 1780 }, { x: 710, y: 1880 }, { x: 1100, y: 2160 },
        { x: 1370, y: 2070 }, { x: 2020, y: 2100 }, { x: 900, y: 520 }, { x: 1340, y: 1700 },
        { x: 900, y: 1700 }, { x: 650, y: 1080 }, { x: 1610, y: 1090 }, { x: 1940, y: 1150 }
    ];

    const grassPatches = [
        ...trees.map((tree, index) => ({
            x: tree.x,
            y: tree.y + 20,
            width: index % 3 === 0 ? 230 : 180,
            depth: index % 3 === 0 ? 170 : 135
        })),
        { x: 760, y: 680, width: 360, depth: 245 },
        { x: 1450, y: 1160, width: 340, depth: 250 },
        { x: 950, y: 1770, width: 390, depth: 250 },
        { x: 350, y: 1320, width: 300, depth: 220 }
    ];

    const lamps = [
        { x: 775, y: 860 }, { x: 1385, y: 860 }, { x: 775, y: 1370 },
        { x: 1400, y: 1385 }, { x: 940, y: 1030 }, { x: 1275, y: 1170 },
        { x: 535, y: 850 }, { x: 1690, y: 870 }, { x: 550, y: 1650 }, { x: 1680, y: 1640 }
    ];

    const flowers = [];
    for (let index = 0; index < 68; index += 1) {
        const x = 170 + ((index * 173) % 1860);
        const y = 130 + ((index * 269) % 1910);
        if (allBuildings.some((building) => x > building.x - 25 && x < building.x + building.width + 25 && y > building.y - 20 && y < building.y + building.depth + 20)) continue;
        flowers.push({ x, y, color: ["#e8a39c", "#e7c56e", "#d9b4cf", "#f4eee0"][index % 4] });
    }

    const player = {
        x: 1100,
        y: 1220,
        vx: 0,
        vy: 0,
        direction: 0,
        walking: false,
        animationTime: 0
    };

    const camera = { x: 0, y: 0 };
    const keys = new Set();
    let activeDestination = null;
    let tapTarget = null;
    let running = false;
    let frameRequest = 0;
    let lastFrameTime = 0;
    let inView = true;
    let pixelRatio = 1;
    let viewWidth = 0;
    let viewHeight = 0;

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const screenDistance = (first, second) => {
        const a = project(first.x, first.y);
        const b = project(second.x, second.y);
        return Math.hypot(a.x - b.x, a.y - b.y) * TOWN_ZOOM;
    };

    function resizeCanvas() {
        const bounds = canvas.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        viewWidth = bounds.width;
        viewHeight = bounds.height;
        pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.round(viewWidth * pixelRatio);
        canvas.height = Math.round(viewHeight * pixelRatio);
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    function loadPlayerSprite() {
        if (spriteRequested) return;
        spriteRequested = true;
        playerSprite.src = "images/sprites/girl-spritesheet.png";
    }

    function drawCloud(x, y, scale) {
        context.save();
        context.translate(x, y);
        context.scale(scale, scale);
        context.fillStyle = "rgba(255, 249, 235, 0.7)";
        context.beginPath();
        context.ellipse(0, 8, 41, 12, 0, 0, Math.PI * 2);
        context.ellipse(-22, 4, 17, 16, 0, 0, Math.PI * 2);
        context.ellipse(1, -3, 21, 21, 0, 0, Math.PI * 2);
        context.ellipse(24, 5, 17, 14, 0, 0, Math.PI * 2);
        context.fill();
        context.restore();
    }

    function drawBirds(time) {
        const flock = [
            { offset: 0, y: 0.035, scale: 1 },
            { offset: 42, y: 0.065, scale: 0.72 },
            { offset: 89, y: 0.045, scale: 0.55 }
        ];
        context.save();
        context.strokeStyle = "rgba(54, 72, 81, 0.72)";
        context.lineWidth = 2;
        context.lineCap = "round";
        for (const bird of flock) {
            const travel = reducedMotion ? viewWidth * 0.55 + bird.offset : (time * 0.035 + bird.offset) % (viewWidth + 80) - 40;
            const x = travel;
            const y = viewHeight * bird.y;
            context.save();
            context.translate(x, y);
            context.scale(bird.scale, bird.scale);
            context.beginPath();
            context.moveTo(-9, 1);
            context.quadraticCurveTo(-4, -5, 0, 0);
            context.quadraticCurveTo(5, -5, 10, 1);
            context.stroke();
            context.restore();
        }
        context.restore();
    }

    function polygon(points, color, stroke = null) {
        context.beginPath();
        points.forEach((point, index) => {
            if (index === 0) context.moveTo(point.x, point.y);
            else context.lineTo(point.x, point.y);
        });
        context.closePath();
        context.fillStyle = color;
        context.fill();
        if (stroke) {
            context.strokeStyle = stroke;
            context.lineWidth = 1.5;
            context.stroke();
        }
    }

    function drawSky(time) {
        const sky = context.createLinearGradient(0, 0, 0, viewHeight);
        sky.addColorStop(0, "#8fc7df");
        sky.addColorStop(0.62, "#c7e1e2");
        sky.addColorStop(1, "#f2dfc2");
        context.fillStyle = sky;
        context.fillRect(0, 0, viewWidth, viewHeight);
        context.fillStyle = "rgba(255, 238, 190, 0.62)";
        context.beginPath();
        context.arc(viewWidth * 0.82, viewHeight * 0.18, 30, 0, Math.PI * 2);
        context.fill();
        if (!reducedMotion) {
            const cloudOffset = (time * 0.006) % (viewWidth + 180);
            drawCloud((cloudOffset + 70) % (viewWidth + 140) - 70, viewHeight * 0.08, 0.8);
            drawCloud((cloudOffset * 0.65 + viewWidth * 0.58) % (viewWidth + 160) - 80, viewHeight * 0.16, 0.55);
        } else {
            drawCloud(viewWidth * 0.18, viewHeight * 0.08, 0.8);
            drawCloud(viewWidth * 0.72, viewHeight * 0.16, 0.55);
        }
        drawBirds(time);
    }

    function earthBoundary() {
        const points = [];
        for (let step = 0; step < 96; step += 1) {
            const angle = (step / 96) * Math.PI * 2;
            points.push(project(
                WORLD_CENTER + Math.cos(angle) * EARTH_RADIUS,
                WORLD_CENTER + Math.sin(angle) * EARTH_RADIUS
            ));
        }
        return points;
    }

    function drawGround() {
        context.save();
        context.translate(-camera.x, -camera.y);
        context.scale(TOWN_ZOOM, TOWN_ZOOM);
        const boundary = earthBoundary();
        const underside = boundary.map((point) => ({ x: point.x, y: point.y + EARTH_THICKNESS }));
        const center = project(WORLD_CENTER, WORLD_CENTER);
        const edgeShade = context.createLinearGradient(0, center.y, 0, center.y + EARTH_THICKNESS);
        edgeShade.addColorStop(0, "#856d51");
        edgeShade.addColorStop(1, "#51463c");
        polygon(underside, edgeShade);

        const surface = context.createLinearGradient(0, center.y - EARTH_RADIUS * ISO_Y, 0, center.y + EARTH_RADIUS * ISO_Y);
        surface.addColorStop(0, "#d0c2a8");
        surface.addColorStop(0.6, "#bca98b");
        surface.addColorStop(1, "#a38f70");
        polygon(boundary, surface, "#e5d6b7");
        context.strokeStyle = "rgba(245, 231, 201, 0.7)";
        context.lineWidth = 8;
        context.beginPath();
        boundary.forEach((point, index) => {
            if (index === 0) context.moveTo(point.x, point.y);
            else context.lineTo(point.x, point.y);
        });
        context.closePath();
        context.stroke();

        const glow = context.createRadialGradient(center.x, center.y - 120, 30, center.x, center.y, EARTH_RADIUS * ISO_X);
        glow.addColorStop(0, "rgba(255, 250, 230, 0.2)");
        glow.addColorStop(1, "rgba(67, 57, 43, 0.16)");
        polygon(boundary, glow);

        for (let x = 45; x < WORLD_SIZE; x += 105) {
            for (let y = 35; y < WORLD_SIZE; y += 82) {
                if (Math.hypot(x - WORLD_CENTER, y - WORLD_CENTER) > EARTH_RADIUS) continue;
                const point = project(x, y);
                const shade = ((x * 3 + y * 5) % 4) / 100;
                context.fillStyle = `rgba(84, 69, 53, ${0.08 + shade})`;
                context.beginPath();
                context.ellipse(point.x, point.y, 7, 3.2, 0, 0, Math.PI * 2);
                context.fill();
            }
        }
        context.restore();
    }

    function drawGreenSpaces() {
        context.save();
        context.translate(-camera.x, -camera.y);
        context.scale(TOWN_ZOOM, TOWN_ZOOM);
        for (const patch of grassPatches) {
            const points = [
                project(patch.x - patch.width * 0.46, patch.y - patch.depth * 0.12),
                project(patch.x - patch.width * 0.3, patch.y - patch.depth * 0.48),
                project(patch.x + patch.width * 0.18, patch.y - patch.depth * 0.52),
                project(patch.x + patch.width * 0.48, patch.y - patch.depth * 0.12),
                project(patch.x + patch.width * 0.38, patch.y + patch.depth * 0.32),
                project(patch.x - patch.width * 0.12, patch.y + patch.depth * 0.5),
                project(patch.x - patch.width * 0.48, patch.y + patch.depth * 0.2)
            ];
            polygon(points, "#8fa779", "rgba(78, 105, 68, 0.24)");
            const center = project(patch.x, patch.y);
            context.fillStyle = "rgba(204, 219, 171, 0.18)";
            context.beginPath();
            context.ellipse(center.x, center.y, patch.width * ISO_X * 0.21, patch.depth * ISO_Y * 0.2, 0, 0, Math.PI * 2);
            context.fill();
        }
        context.restore();
    }

    function drawPaths() {
        context.save();
        context.translate(-camera.x, -camera.y);
        context.scale(TOWN_ZOOM, TOWN_ZOOM);
        for (const path of paths) {
            const points = path.map((point) => project(point.x, point.y));
            context.beginPath();
            context.moveTo(points[0].x, points[0].y);
            for (const point of points.slice(1)) context.lineTo(point.x, point.y);
            context.lineCap = "round";
            context.lineJoin = "round";
            context.strokeStyle = "rgba(93, 79, 63, 0.18)";
            context.lineWidth = 142;
            context.stroke();
            context.strokeStyle = "#d8c6a9";
            context.lineWidth = 132;
            context.stroke();
            context.strokeStyle = "#eadcc3";
            context.lineWidth = 119;
            context.stroke();

            for (let segment = 0; segment < points.length - 1; segment += 1) {
                const start = points[segment];
                const end = points[segment + 1];
                const length = Math.hypot(end.x - start.x, end.y - start.y);
                const steps = Math.floor(length / 36);
                const normalX = -(end.y - start.y) / length;
                const normalY = (end.x - start.x) / length;
                context.strokeStyle = "rgba(150, 128, 99, 0.32)";
                context.lineWidth = 1;
                for (let step = 1; step < steps; step += 1) {
                    const amount = step / steps;
                    const x = start.x + (end.x - start.x) * amount;
                    const y = start.y + (end.y - start.y) * amount;
                    context.beginPath();
                    context.moveTo(x - normalX * 50, y - normalY * 50);
                    context.lineTo(x + normalX * 50, y + normalY * 50);
                    context.stroke();
                }
            }
        }
        context.restore();
    }

    function drawPlaza() {
        const point = project(1100, 1100);
        context.save();
        context.translate(-camera.x, -camera.y);
        context.scale(TOWN_ZOOM, TOWN_ZOOM);
        context.fillStyle = "rgba(65, 72, 53, 0.16)";
        context.beginPath();
        context.ellipse(point.x, point.y + 12, 170, 82, 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#d9c7aa";
        context.beginPath();
        context.ellipse(point.x, point.y, 168, 79, 0, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = "#f3e5cc";
        context.lineWidth = 9;
        context.beginPath();
        context.ellipse(point.x, point.y, 146, 65, 0, 0, Math.PI * 2);
        context.stroke();
        context.strokeStyle = "rgba(135, 113, 84, 0.36)";
        context.lineWidth = 1;
        for (let row = -4; row <= 4; row += 1) {
            context.beginPath();
            context.ellipse(point.x, point.y, 125 - Math.abs(row) * 7, 54 - Math.abs(row) * 3, 0, 0, Math.PI * 2);
            context.stroke();
        }
        context.restore();
    }

    function drawBuilding(building, nearby) {
        const x = building.x;
        const y = building.y;
        const width = building.width;
        const depth = building.depth;
        const wallHeight = building.wallHeight;
        const roofHeight = building.roofHeight;
        const p0 = project(x, y);
        const p1 = project(x + width, y);
        const p2 = project(x + width, y + depth);
        const p3 = project(x, y + depth);
        const t0 = project(x, y, wallHeight);
        const t1 = project(x + width, y, wallHeight);
        const t2 = project(x + width, y + depth, wallHeight);
        const t3 = project(x, y + depth, wallHeight);
        const ridgeA = project(x, y + depth / 2, wallHeight + roofHeight);
        const ridgeB = project(x + width, y + depth / 2, wallHeight + roofHeight);

        context.fillStyle = "rgba(56, 59, 45, 0.2)";
        context.beginPath();
        context.ellipse((p0.x + p2.x) / 2 + 10, (p0.y + p2.y) / 2 + 13, width * ISO_X * 0.8, depth * ISO_Y * 0.72, 0, 0, Math.PI * 2);
        context.fill();

        polygon([p1, p2, t2, t1], building.side);
        polygon([p3, p2, t2, t3], building.wall);
        polygon([t0, t1, t2, t3], building.roof);
        polygon([t0, t1, ridgeB, ridgeA], building.roof, "rgba(81, 57, 48, 0.3)");
        polygon([ridgeA, ridgeB, t2, t3], building.roof, "rgba(81, 57, 48, 0.3)");

        context.strokeStyle = "rgba(83, 66, 54, 0.25)";
        context.lineWidth = 1;
        for (const fraction of [0.2, 0.4, 0.6, 0.8]) {
            const roofLeft = {
                x: t0.x + (ridgeA.x - t0.x) * fraction,
                y: t0.y + (ridgeA.y - t0.y) * fraction
            };
            const roofRight = {
                x: t1.x + (ridgeB.x - t1.x) * fraction,
                y: t1.y + (ridgeB.y - t1.y) * fraction
            };
            context.beginPath();
            context.moveTo(roofLeft.x, roofLeft.y);
            context.lineTo(roofRight.x, roofRight.y);
            context.stroke();
        }
        for (const fraction of [0.2, 0.4, 0.6, 0.8]) {
            const roofFront = {
                x: ridgeA.x + (t3.x - ridgeA.x) * fraction,
                y: ridgeA.y + (t3.y - ridgeA.y) * fraction
            };
            const roofBack = {
                x: ridgeB.x + (t2.x - ridgeB.x) * fraction,
                y: ridgeB.y + (t2.y - ridgeB.y) * fraction
            };
            context.beginPath();
            context.moveTo(roofFront.x, roofFront.y);
            context.lineTo(roofBack.x, roofBack.y);
            context.stroke();
        }

        context.strokeStyle = "rgba(255, 245, 220, 0.55)";
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(t0.x, t0.y);
        context.lineTo(t1.x, t1.y);
        context.lineTo(ridgeB.x, ridgeB.y);
        context.stroke();

        const corniceFront = project(x, y + depth, wallHeight * 0.48);
        const corniceSide = project(x + width, y, wallHeight * 0.48);
        const corniceCorner = project(x + width, y + depth, wallHeight * 0.48);
        context.strokeStyle = "rgba(255, 242, 216, 0.55)";
        context.lineWidth = 3;
        context.beginPath();
        context.moveTo(corniceFront.x, corniceFront.y);
        context.lineTo(corniceCorner.x, corniceCorner.y);
        context.lineTo(corniceSide.x, corniceSide.y);
        context.stroke();

        for (const height of [wallHeight * 0.7, wallHeight * 0.28]) {
            for (const fraction of [0.23, 0.77]) {
                const frontWindow = project(x + width * fraction, y + depth, height);
                const sideWindow = project(x + width, y + depth * fraction, height);
                drawWindow(frontWindow, 17, 24, nearby, building.storefront);
                drawWindow(sideWindow, 17, 24, nearby, building.storefront);
            }
        }

        const door = project(x + width / 2, y + depth + 1);
        context.fillStyle = nearby ? "#503a3d" : "#6f5146";
        context.beginPath();
        context.roundRect(door.x - 10, door.y - 36, 20, 37, [8, 8, 0, 0]);
        context.fill();
        context.fillStyle = "#e3bd78";
        context.beginPath();
        context.arc(door.x + 5, door.y - 17, 1.8, 0, Math.PI * 2);
        context.fill();

        if (building.storefront) {
            drawAwning(building, wallHeight);
            drawPlanter(project(x + width * 0.19, y + depth + 19), "#df9c9b");
            drawPlanter(project(x + width * 0.81, y + depth + 19), "#e8c56d");
        }

        const chimney = project(x + width * 0.79, y + depth * 0.2, wallHeight + roofHeight * 0.52);
        context.fillStyle = "#9e6552";
        context.fillRect(chimney.x - 6, chimney.y - 23, 12, 24);
        context.fillStyle = "#b77a61";
        context.fillRect(chimney.x - 8, chimney.y - 25, 16, 4);

        if (building.label) {
            drawSign(project(x + width / 2, y + depth + 10, 45), building.label);
        }
    }

    function drawWindow(point, width, height, nearby, flowerBox) {
        context.fillStyle = "#f4e3c9";
        context.fillRect(point.x - width / 2 - 3, point.y - height - 3, width + 6, height + 6);
        context.fillStyle = nearby ? "#93c0c4" : "#83aeb7";
        context.fillRect(point.x - width / 2, point.y - height, width, height);
        context.fillStyle = "#627b83";
        context.fillRect(point.x - width / 2 - 6, point.y - height, 4, height);
        context.fillRect(point.x + width / 2 + 2, point.y - height, 4, height);
        context.strokeStyle = "#f7e9d2";
        context.lineWidth = 1.5;
        context.strokeRect(point.x - width / 2, point.y - height, width, height);
        context.beginPath();
        context.moveTo(point.x, point.y - height);
        context.lineTo(point.x, point.y);
        context.moveTo(point.x - width / 2, point.y - height / 2);
        context.lineTo(point.x + width / 2, point.y - height / 2);
        context.stroke();
        if (flowerBox) {
            context.fillStyle = "#8b6045";
            context.fillRect(point.x - width / 2 - 2, point.y + 2, width + 4, 4);
            context.fillStyle = "#79a36a";
            context.beginPath();
            context.arc(point.x - 3, point.y, 3, 0, Math.PI * 2);
            context.arc(point.x + 4, point.y + 1, 3, 0, Math.PI * 2);
            context.fill();
        }
    }

    function drawAwning(building, wallHeight) {
        const centerX = building.x + building.width / 2;
        const width = Math.min(150, building.width * 0.62);
        const left = project(centerX - width / 2, building.y + building.depth, wallHeight * 0.43);
        const right = project(centerX + width / 2, building.y + building.depth, wallHeight * 0.43);
        const outerRight = project(centerX + width / 2, building.y + building.depth + 42, wallHeight * 0.36);
        const outerLeft = project(centerX - width / 2, building.y + building.depth + 42, wallHeight * 0.36);
        polygon([left, right, outerRight, outerLeft], building.awning);
        context.strokeStyle = "#fff1d7";
        context.lineWidth = 4;
        for (let stripe = 1; stripe < 6; stripe += 2) {
            const amount = stripe / 6;
            const inner = {
                x: left.x + (right.x - left.x) * amount,
                y: left.y + (right.y - left.y) * amount
            };
            const outer = {
                x: outerLeft.x + (outerRight.x - outerLeft.x) * amount,
                y: outerLeft.y + (outerRight.y - outerLeft.y) * amount
            };
            context.beginPath();
            context.moveTo(inner.x, inner.y);
            context.lineTo(outer.x, outer.y);
            context.stroke();
        }
        context.strokeStyle = "rgba(75, 58, 49, 0.35)";
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(outerLeft.x, outerLeft.y);
        context.lineTo(outerRight.x, outerRight.y);
        context.stroke();
    }

    function drawPlanter(point, flowerColor) {
        context.fillStyle = "rgba(55, 60, 45, 0.16)";
        context.beginPath();
        context.ellipse(point.x, point.y + 5, 14, 5, 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#a76d4e";
        context.fillRect(point.x - 12, point.y - 10, 24, 10);
        context.fillStyle = "#6c925d";
        context.fillRect(point.x - 10, point.y - 13, 20, 5);
        context.fillStyle = flowerColor;
        for (const offset of [-7, 0, 7]) {
            context.beginPath();
            context.arc(point.x + offset, point.y - 15 - (offset === 0 ? 2 : 0), 3, 0, Math.PI * 2);
            context.fill();
        }
    }

    function drawSign(point, text) {
        context.save();
        context.font = "700 9px Trebuchet MS, sans-serif";
        const width = context.measureText(text).width + 15;
        context.fillStyle = "#fff4df";
        context.strokeStyle = "#765b4a";
        context.lineWidth = 1;
        context.beginPath();
        context.roundRect(point.x - width / 2, point.y - 12, width, 16, 4);
        context.fill();
        context.stroke();
        context.fillStyle = "#4a3544";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(text, point.x, point.y - 4);
        context.restore();
    }

    function drawTree(tree) {
        const point = project(tree.x, tree.y);
        context.fillStyle = "rgba(51, 65, 45, 0.2)";
        context.beginPath();
        context.ellipse(point.x + 8, point.y + 6, 33, 13, 0, 0, Math.PI * 2);
        context.fill();

        context.fillStyle = "#79583f";
        context.beginPath();
        context.roundRect(point.x - 6, point.y - 46, 12, 49, 5);
        context.fill();

        const clusters = [
            { x: -18, y: -58, radius: 25, color: "#5c8b59" },
            { x: 13, y: -64, radius: 28, color: "#6d9b63" },
            { x: -4, y: -83, radius: 27, color: "#82a96d" },
            { x: 22, y: -86, radius: 19, color: "#92b374" }
        ];
        for (const cluster of clusters) {
            context.fillStyle = cluster.color;
            context.beginPath();
            context.arc(point.x + cluster.x, point.y + cluster.y, cluster.radius, 0, Math.PI * 2);
            context.fill();
        }
        context.fillStyle = "rgba(241, 220, 165, 0.44)";
        context.beginPath();
        context.arc(point.x - 11, point.y - 91, 6, 0, Math.PI * 2);
        context.fill();
    }

    function drawFlowers(patch) {
        const point = project(patch.x, patch.y);
        context.strokeStyle = "#668d58";
        context.lineWidth = 1.5;
        context.beginPath();
        context.moveTo(point.x, point.y);
        context.lineTo(point.x, point.y - 9);
        context.stroke();
        context.fillStyle = patch.color;
        for (let petal = 0; petal < 5; petal += 1) {
            const angle = petal * (Math.PI * 2 / 5);
            context.beginPath();
            context.arc(point.x + Math.cos(angle) * 3, point.y - 11 + Math.sin(angle) * 3, 2.4, 0, Math.PI * 2);
            context.fill();
        }
        context.fillStyle = "#e4bd64";
        context.beginPath();
        context.arc(point.x, point.y - 11, 2, 0, Math.PI * 2);
        context.fill();
    }

    function drawLamp(lamp, time) {
        const point = project(lamp.x, lamp.y);
        const closeToPlayer = Math.hypot(lamp.x - player.x, lamp.y - player.y) < 190;
        const glow = !reducedMotion && closeToPlayer && Math.floor(time / 650) % 2 === 0;
        if (glow) {
            context.fillStyle = "rgba(255, 214, 131, 0.16)";
            context.beginPath();
            context.arc(point.x, point.y - 48, 31, 0, Math.PI * 2);
            context.fill();
        }
        context.fillStyle = "rgba(58, 52, 48, 0.18)";
        context.beginPath();
        context.ellipse(point.x + 4, point.y + 3, 11, 4, 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#493f43";
        context.fillRect(point.x - 2, point.y - 45, 4, 45);
        context.fillRect(point.x - 8, point.y - 47, 16, 4);
        context.fillStyle = "#4d4244";
        context.beginPath();
        context.roundRect(point.x - 8, point.y - 65, 16, 19, [5, 5, 3, 3]);
        context.fill();
        context.fillStyle = "#f4d28a";
        context.beginPath();
        context.roundRect(point.x - 4, point.y - 61, 8, 10, 3);
        context.fill();
    }

    function drawBench(point) {
        const base = project(point.x, point.y);
        context.fillStyle = "rgba(59, 56, 45, 0.16)";
        context.beginPath();
        context.ellipse(base.x, base.y + 5, 26, 7, 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#90664a";
        context.fillRect(base.x - 23, base.y - 20, 46, 6);
        context.fillRect(base.x - 23, base.y - 11, 46, 6);
        context.fillRect(base.x - 18, base.y - 6, 4, 13);
        context.fillRect(base.x + 14, base.y - 6, 4, 13);
    }

    function drawFountain(point) {
        const base = project(point.x, point.y);
        context.fillStyle = "rgba(48, 58, 53, 0.2)";
        context.beginPath();
        context.ellipse(base.x + 5, base.y + 10, 53, 25, 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#c8b79e";
        context.beginPath();
        context.ellipse(base.x, base.y, 51, 23, 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#82b8bd";
        context.beginPath();
        context.ellipse(base.x, base.y - 2, 40, 15, 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#e8d8ba";
        context.beginPath();
        context.ellipse(base.x, base.y - 18, 19, 9, 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#85c1c7";
        context.beginPath();
        context.ellipse(base.x, base.y - 20, 13, 5, 0, 0, Math.PI * 2);
        context.fill();
    }

    function drawGithubBoard(point, nearby) {
        const base = project(point.x, point.y);
        context.fillStyle = "#74563f";
        context.fillRect(base.x - 3, base.y - 56, 6, 58);
        context.fillStyle = nearby ? "#fff2d6" : "#f2e3c6";
        context.strokeStyle = "#765b4a";
        context.lineWidth = 2;
        context.fillRect(base.x - 38, base.y - 76, 76, 31);
        context.strokeRect(base.x - 38, base.y - 76, 76, 31);
        context.fillStyle = "#50364d";
        context.font = "700 11px Trebuchet MS, sans-serif";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText("GITHUB", base.x, base.y - 60);
    }

    function drawPlayer() {
        const point = project(player.x, player.y);
        context.fillStyle = "rgba(56, 59, 45, 0.23)";
        context.beginPath();
        context.ellipse(point.x, point.y - 1, 19, 8, 0, 0, Math.PI * 2);
        context.fill();
        if (!playerSprite.complete || !playerSprite.naturalWidth) {
            context.fillStyle = "#563a50";
            context.beginPath();
            context.arc(point.x, point.y - 35, 11, 0, Math.PI * 2);
            context.fill();
            context.fillRect(point.x - 8, point.y - 30, 16, 27);
            return;
        }
        const frame = player.walking && Math.floor(player.animationTime / (running ? 115 : 170)) % 2 === 1 ? 1 : 0;
        const sourceX = player.direction * PLAYER_FRAME_WIDTH;
        const sourceY = frame * PLAYER_FRAME_HEIGHT;
        const width = 64;
        const height = width * PLAYER_FRAME_HEIGHT / PLAYER_FRAME_WIDTH;
        context.drawImage(
            playerSprite,
            sourceX,
            sourceY,
            PLAYER_FRAME_WIDTH,
            PLAYER_FRAME_HEIGHT,
            point.x - width / 2,
            point.y - height + 5,
            width,
            height
        );
    }

    function drawActiveMarker(destination, time) {
        if (!destination) return;
        const point = project(destination.point.x, destination.point.y);
        const pulse = reducedMotion ? 0 : Math.sin(time / 250) * 2;
        context.strokeStyle = "rgba(87, 52, 83, 0.78)";
        context.lineWidth = 3;
        context.beginPath();
        context.ellipse(point.x, point.y + 2, 25 + pulse, 11 + pulse / 3, 0, 0, Math.PI * 2);
        context.stroke();
        context.fillStyle = "#563a50";
        context.beginPath();
        context.moveTo(point.x, point.y - 37 - pulse);
        context.lineTo(point.x - 8, point.y - 50 - pulse);
        context.lineTo(point.x + 8, point.y - 50 - pulse);
        context.closePath();
        context.fill();
    }

    function drawWorld(time) {
        drawSky(time);
        drawGround();
        drawGreenSpaces();
        drawPaths();
        drawPlaza();

        const nearbyBuildingIds = activeDestination?.id;
        const items = [];
        for (const building of allBuildings) {
            const foot = project(building.x + building.width, building.y + building.depth);
            const destination = districts.find((item) => item.x === building.x && item.y === building.y);
            items.push({
                depth: foot.y,
                draw: () => drawBuilding(building, destination?.id === nearbyBuildingIds)
            });
        }
        for (const tree of trees) {
            items.push({ depth: project(tree.x, tree.y).y, draw: () => drawTree(tree) });
        }
        for (const lamp of lamps) {
            items.push({ depth: project(lamp.x, lamp.y).y, draw: () => drawLamp(lamp, time) });
        }
        for (const flower of flowers) {
            items.push({ depth: project(flower.x, flower.y).y, draw: () => drawFlowers(flower) });
        }
        for (const bench of [{ x: 970, y: 930 }, { x: 1220, y: 1260 }]) {
            items.push({ depth: project(bench.x, bench.y).y, draw: () => drawBench(bench) });
        }
        const fountainDepth = project(1100, 1020).y;
        items.push({ depth: fountainDepth, draw: () => drawFountain({ x: 1100, y: 1020 }) });
        const board = destinations.find((destination) => destination.id === "github");
        items.push({
            depth: project(board.point.x, board.point.y).y,
            draw: () => drawGithubBoard(board.point, nearbyBuildingIds === "github")
        });
        items.push({ depth: project(player.x, player.y).y, draw: drawPlayer });
        if (activeDestination) {
            items.push({
                depth: project(activeDestination.point.x, activeDestination.point.y).y,
                draw: () => drawActiveMarker(activeDestination, time)
            });
        }

        context.save();
        context.translate(-camera.x, -camera.y);
        context.scale(TOWN_ZOOM, TOWN_ZOOM);
        items.sort((first, second) => first.depth - second.depth);
        for (const item of items) item.draw();
        context.restore();
    }

    function moveVectorFromScreen(x, y) {
        const horizontal = x / ISO_X;
        const vertical = y / ISO_Y;
        return {
            x: (horizontal + vertical) / 2,
            y: (vertical - horizontal) / 2
        };
    }

    function isBlocked(x, y) {
        if (x < 0 || y < 0 || x > WORLD_SIZE || y > WORLD_SIZE) return true;
        if (Math.hypot(x - WORLD_CENTER, y - WORLD_CENTER) > EARTH_RADIUS - PLAYER_CLEARANCE) return true;
        for (const building of allBuildings) {
            if (
                x > building.x - PLAYER_CLEARANCE &&
                x < building.x + building.width + PLAYER_CLEARANCE &&
                y > building.y - PLAYER_CLEARANCE &&
                y < building.y + building.depth + FRONT_CLEARANCE
            ) return true;
        }
        for (const tree of trees) {
            if (Math.hypot(x - tree.x, y - tree.y) < 33) return true;
        }
        return false;
    }

    function getInputVector() {
        let x = 0;
        let y = 0;
        if (keys.has("ArrowLeft") || keys.has("a")) x -= 1;
        if (keys.has("ArrowRight") || keys.has("d")) x += 1;
        if (keys.has("ArrowUp") || keys.has("w")) y -= 1;
        if (keys.has("ArrowDown") || keys.has("s")) y += 1;
        if (x || y) {
            tapTarget = null;
            const length = Math.hypot(x, y);
            return { x: x / length, y: y / length };
        }
        if (tapTarget) {
            const here = project(player.x, player.y);
            const target = project(tapTarget.x, tapTarget.y);
            const dx = target.x - here.x;
            const dy = target.y - here.y;
            const distance = Math.hypot(dx, dy);
            if (distance < 9) {
                tapTarget = null;
                return { x: 0, y: 0 };
            }
            return { x: dx / distance, y: dy / distance };
        }
        return { x: 0, y: 0 };
    }

    function updatePlayer(delta) {
        const input = districtPanel.hidden ? getInputVector() : { x: 0, y: 0 };
        const desired = moveVectorFromScreen(input.x, input.y);
        const speed = (running ? 255 : 155) / TOWN_ZOOM;
        const targetVx = desired.x * speed;
        const targetVy = desired.y * speed;
        const response = 1 - Math.exp(-delta * (input.x || input.y ? 12 : 9));
        player.vx += (targetVx - player.vx) * response;
        player.vy += (targetVy - player.vy) * response;

        const nextX = player.x + player.vx * delta;
        const nextY = player.y + player.vy * delta;
        let moved = false;
        if (!isBlocked(nextX, player.y)) {
            moved = moved || Math.abs(nextX - player.x) > 0.01;
            player.x = nextX;
        } else {
            player.vx = 0;
        }
        if (!isBlocked(player.x, nextY)) {
            moved = moved || Math.abs(nextY - player.y) > 0.01;
            player.y = nextY;
        } else {
            player.vy = 0;
        }

        const screenVx = (player.vx - player.vy) * ISO_X;
        const screenVy = (player.vx + player.vy) * ISO_Y;
        player.walking = moved && Math.hypot(screenVx, screenVy) > 10;
        if (player.walking) {
            player.animationTime += delta * 1000;
            if (Math.abs(screenVx) > Math.abs(screenVy)) player.direction = screenVx < 0 ? 2 : 3;
            else player.direction = screenVy < 0 ? 1 : 0;
        }
    }

    function updateCamera(delta) {
        const point = project(player.x, player.y);
        const maxX = Math.max(0, WORLD_SIZE * ISO_X * 2 * TOWN_ZOOM - viewWidth);
        const maxY = Math.max(0, WORLD_SIZE * ISO_Y * 2 * TOWN_ZOOM - viewHeight);
        const targetX = clamp(point.x * TOWN_ZOOM - viewWidth / 2, 0, maxX);
        const targetY = clamp(point.y * TOWN_ZOOM - viewHeight * 0.72, 0, maxY);
        const easing = 1 - Math.exp(-delta * 4.8);
        camera.x += (targetX - camera.x) * easing;
        camera.y += (targetY - camera.y) * easing;
    }

    function updateDestination() {
        let closest = null;
        let distance = APPROACH_RADIUS;
        for (const destination of destinations) {
            const candidateDistance = screenDistance(player, destination.point);
            if (candidateDistance < distance) {
                closest = destination;
                distance = candidateDistance;
            }
        }
        activeDestination = closest;
        if (interaction) {
            interaction.hidden = !closest;
            if (interactionLabel) {
                interactionLabel.textContent = closest
                    ? `${closest.title} ${distance <= ARRIVAL_RADIUS ? "is here" : "ahead"}`
                    : "";
            }
        }
        if (locationLabel) locationLabel.textContent = closest?.label || "Around town";
    }

    function showDestination() {
        if (!activeDestination || !districtPanel) return;
        districtTitle.textContent = activeDestination.title;
        districtCopy.textContent = activeDestination.summary;
        districtLink.href = activeDestination.href;
        districtLink.textContent = activeDestination.external ? "Open GitHub" : activeDestination.id === "home" ? "Go to Home" : "Read this section";
        if (activeDestination.external) {
            districtLink.target = "_blank";
            districtLink.rel = "noopener noreferrer";
        } else {
            districtLink.removeAttribute("target");
            districtLink.removeAttribute("rel");
        }
        districtPanel.hidden = false;
        tapTarget = null;
        keys.clear();
        if (runButton) runButton.setAttribute("aria-pressed", "false");
        running = false;
        districtClose?.focus();
    }

    function closeDestination() {
        if (!districtPanel || districtPanel.hidden) return;
        districtPanel.hidden = true;
        canvas.focus();
    }

    function renderFrame(time) {
        frameRequest = 0;
        if (document.hidden || !inView) return;
        const delta = lastFrameTime ? Math.min((time - lastFrameTime) / 1000, 0.04) : 0;
        lastFrameTime = time;
        updatePlayer(delta);
        updateDestination();
        updateCamera(delta);
        drawWorld(time);
        frameRequest = window.requestAnimationFrame(renderFrame);
    }

    function startLoop() {
        if (frameRequest || document.hidden || !inView) return;
        lastFrameTime = 0;
        frameRequest = window.requestAnimationFrame(renderFrame);
    }

    function stopLoop() {
        if (!frameRequest) return;
        window.cancelAnimationFrame(frameRequest);
        frameRequest = 0;
        lastFrameTime = 0;
    }

    function refreshLoop() {
        if (document.hidden || !inView) stopLoop();
        else startLoop();
    }

    function keyToAction(event) {
        const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
        const movementKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"];
        const target = event.target;
        const isFormControl = target instanceof HTMLElement && target.closest("a, button, input, textarea, select, [contenteditable='true']");

        if (key === "Escape") {
            closeDestination();
            return;
        }
        if (districtPanel && !districtPanel.hidden) return;
        if (movementKeys.includes(key)) {
            if (isFormControl) return;
            event.preventDefault();
            keys.add(key);
        } else if (["Enter", " ", "e"].includes(key) && !isFormControl && activeDestination) {
            event.preventDefault();
            showDestination();
        } else if (key === "Shift") {
            running = true;
            if (runButton) runButton.setAttribute("aria-pressed", "true");
        }
    }

    function releaseKey(event) {
        const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
        keys.delete(key);
        if (key === "Shift") {
            running = false;
            if (runButton) runButton.setAttribute("aria-pressed", "false");
        }
    }

    canvas.addEventListener("pointerdown", (event) => {
        if (districtPanel && !districtPanel.hidden) return;
        canvas.focus({ preventScroll: true });
        const bounds = canvas.getBoundingClientRect();
        const screenX = (event.clientX - bounds.left + camera.x) / TOWN_ZOOM;
        const screenY = (event.clientY - bounds.top + camera.y) / TOWN_ZOOM;
        const target = unproject(screenX, screenY);
        if (target.x >= 0 && target.y >= 0 && target.x <= WORLD_SIZE && target.y <= WORLD_SIZE) {
            tapTarget = target;
        }
    });

    document.addEventListener("keydown", keyToAction);
    document.addEventListener("keyup", releaseKey);
    window.addEventListener("blur", () => {
        keys.clear();
        running = false;
        if (runButton) runButton.setAttribute("aria-pressed", "false");
    });
    document.addEventListener("visibilitychange", refreshLoop);
    interactButton?.addEventListener("click", showDestination);
    districtClose?.addEventListener("click", closeDestination);
    runButton?.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        running = true;
        runButton.setAttribute("aria-pressed", "true");
        runButton.setPointerCapture(event.pointerId);
    });
    const stopRunning = () => {
        running = false;
        runButton?.setAttribute("aria-pressed", "false");
    };
    runButton?.addEventListener("pointerup", stopRunning);
    runButton?.addEventListener("pointercancel", stopRunning);
    runButton?.addEventListener("lostpointercapture", stopRunning);

    for (const button of document.querySelectorAll("[data-town-key]")) {
        const key = button.getAttribute("data-town-key");
        button.addEventListener("pointerdown", (event) => {
            event.preventDefault();
            keys.add(key);
            button.setPointerCapture(event.pointerId);
        });
        const stop = () => keys.delete(key);
        button.addEventListener("pointerup", stop);
        button.addEventListener("pointercancel", stop);
        button.addEventListener("lostpointercapture", stop);
        button.addEventListener("click", () => button.focus());
    }

    if ("ResizeObserver" in window) {
        new ResizeObserver(resizeCanvas).observe(canvas);
    } else {
        window.addEventListener("resize", resizeCanvas);
    }
    if ("IntersectionObserver" in window) {
        inView = false;
        new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            if (inView) loadPlayerSprite();
            refreshLoop();
        }).observe(canvas);
    } else {
        loadPlayerSprite();
    }

    resizeCanvas();
    updateDestination();
    refreshLoop();
})();
