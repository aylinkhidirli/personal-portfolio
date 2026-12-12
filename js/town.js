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
    const lightingButtons = document.querySelectorAll("[data-town-mode]");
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
    let townMode = "day";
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
            wall: "#ead8bd",
            side: "#b87559",
            roof: "#a85240",
            trim: "#f7e7c9",
            facadeStyle: "brick",
            signText: "ABOUT ME CAFE",
            tower: { x: 0.1, y: 0.12, width: 112, depth: 88, height: 145, style: "clock" },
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
            wall: "#d8e2df",
            side: "#4b6478",
            roof: "#617d91",
            trim: "#f3e7d0",
            facadeStyle: "plaster",
            signText: "PROJECTS STUDIO",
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
            wall: "#dfb88a",
            side: "#aa5b46",
            roof: "#b76147",
            trim: "#f7e4c4",
            facadeStyle: "brick",
            signText: "INTERESTS GARDEN",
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
            wall: "#40546e",
            side: "#26384d",
            roof: "#bb684b",
            trim: "#f6dcb7",
            facadeStyle: "brick",
            signText: "CONTACT POST",
            storefront: true,
            awning: "#6d8d96",
            door: { x: 2020, y: 2050 },
            summary: "The post office points to my Contact page and its public ways to connect.",
            href: "contact.html"
        }
    ];

    const shops = [
        { x: 35, y: 500, width: 210, depth: 220, wallHeight: 118, roofHeight: 56, wall: "#c57850", side: "#8f473d", roof: "#9c4a3a", trim: "#f8e2c5", facadeStyle: "brick", signText: "SKILLS WORKSHOP", label: "FLOWER SHOP", storefront: true, awning: "#7c3543" },
        { x: 1945, y: 500, width: 205, depth: 245, wallHeight: 120, roofHeight: 58, wall: "#587189", side: "#34485e", roof: "#6d4650", trim: "#f3dfbf", facadeStyle: "plaster", signText: "ACHIEVEMENTS GALLERY", label: "TEA HOUSE", storefront: true, awning: "#385d4c" },
        { x: 850, y: 35, width: 250, depth: 175, wallHeight: 110, roofHeight: 52, wall: "#e6d3b5", side: "#a8624b", roof: "#62798c", trim: "#f6e5cb", facadeStyle: "brick", signText: "RESUME BOOKSTORE", label: "STATIONER", storefront: true, awning: "#34485e", tower: { x: 0.66, y: 0.08, width: 86, depth: 74, height: 115, style: "spire" } }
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
    const lighting = {
        day: {
            sky: ["#83c3df", "#c5e1e3", "#f0dfc3"],
            ground: ["#d0c2a8", "#bca98b", "#a38f70"],
            grass: "#8fa779",
            skyline: "rgba(54, 80, 99, 0.2)",
            sun: "#ffe7ad"
        },
        golden: {
            sky: ["#c87669", "#e7a477", "#f4d0a0"],
            ground: ["#c6a37d", "#b3916e", "#96795e"],
            grass: "#87916c",
            skyline: "rgba(87, 67, 75, 0.28)",
            sun: "#ffd17c"
        },
        night: {
            sky: ["#182842", "#354b70", "#778397"],
            ground: ["#657081", "#535d6c", "#424b5a"],
            grass: "#62705f",
            skyline: "rgba(24, 35, 57, 0.62)",
            sun: "#f6e8bd"
        }
    };

    function mixColor(color, tint, amount) {
        const from = color.match(/[a-f\d]{2}/gi).map((part) => parseInt(part, 16));
        const to = tint.match(/[a-f\d]{2}/gi).map((part) => parseInt(part, 16));
        return `rgb(${from.map((part, index) => Math.round(part + (to[index] - part) * amount)).join(",")})`;
    }

    function currentLighting() {
        return lighting[townMode];
    }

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

    function drawCloud(x, y, scale, color) {
        context.save();
        context.translate(x, y);
        context.scale(scale, scale);
        context.fillStyle = color;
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
        context.strokeStyle = townMode === "night" ? "rgba(233, 223, 199, 0.58)" : "rgba(54, 72, 81, 0.72)";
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
        const palette = currentLighting();
        const sky = context.createLinearGradient(0, 0, 0, viewHeight);
        sky.addColorStop(0, palette.sky[0]);
        sky.addColorStop(0.62, palette.sky[1]);
        sky.addColorStop(1, palette.sky[2]);
        context.fillStyle = sky;
        context.fillRect(0, 0, viewWidth, viewHeight);
        drawDistantSkyline();
        context.fillStyle = townMode === "night" ? "rgba(244, 231, 195, 0.18)" : "rgba(255, 238, 190, 0.42)";
        context.beginPath();
        context.arc(viewWidth * 0.82 - camera.x * 0.025, viewHeight * (townMode === "golden" ? 0.23 : 0.17), townMode === "night" ? 37 : 34, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = palette.sun;
        context.beginPath();
        context.arc(viewWidth * 0.82 - camera.x * 0.025, viewHeight * (townMode === "golden" ? 0.23 : 0.17), townMode === "night" ? 20 : 23, 0, Math.PI * 2);
        context.fill();
        if (townMode === "night") {
            for (let index = 0; index < 24; index += 1) {
                const x = (index * 173 + 37) % Math.max(viewWidth, 1);
                const y = (index * 47 + 19) % Math.max(viewHeight * 0.36, 1);
                context.fillStyle = `rgba(255, 244, 211, ${0.24 + (index % 4) * 0.1})`;
                context.beginPath();
                context.arc(x, y, index % 5 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
                context.fill();
            }
        }
        const cloudColor = townMode === "night" ? "rgba(199, 210, 224, 0.22)" : townMode === "golden" ? "rgba(255, 228, 205, 0.66)" : "rgba(255, 249, 235, 0.7)";
        if (!reducedMotion) {
            const cloudOffset = (time * 0.006) % (viewWidth + 180);
            drawCloud((cloudOffset + 70 - camera.x * 0.08) % (viewWidth + 140) - 70, viewHeight * 0.08 - camera.y * 0.025, 0.8, cloudColor);
            drawCloud((cloudOffset * 0.65 + viewWidth * 0.58 - camera.x * 0.05) % (viewWidth + 160) - 80, viewHeight * 0.16 - camera.y * 0.018, 0.55, cloudColor);
        } else {
            drawCloud(viewWidth * 0.18, viewHeight * 0.08, 0.8, cloudColor);
            drawCloud(viewWidth * 0.72, viewHeight * 0.16, 0.55, cloudColor);
        }
        if (townMode !== "night") {
            drawBirds(time);
        }
    }

    function drawDistantSkyline() {
        const baseline = viewHeight * 0.37 - camera.y * 0.035;
        const period = 270;
        const offset = ((-camera.x * 0.12) % period + period) % period;
        context.save();
        context.fillStyle = currentLighting().skyline;
        for (let index = -1; index < Math.ceil(viewWidth / period) + 2; index += 1) {
            const x = index * period + offset;
            const width = 64 + (index % 3 + 3) % 3 * 18;
            const height = 48 + (index % 4 + 4) % 4 * 13;
            context.fillRect(x, baseline - height, width, height);
            context.beginPath();
            context.moveTo(x - 9, baseline - height);
            context.lineTo(x + width / 2, baseline - height - 19);
            context.lineTo(x + width + 9, baseline - height);
            context.closePath();
            context.fill();
            if (index % 3 === 0) {
                context.fillRect(x + width * 0.67, baseline - height - 66, 11, 66);
                context.beginPath();
                context.moveTo(x + width * 0.67 - 9, baseline - height - 66);
                context.lineTo(x + width * 0.67 + 5.5, baseline - height - 92);
                context.lineTo(x + width * 0.67 + 20, baseline - height - 66);
                context.closePath();
                context.fill();
            }
        }
        context.restore();
    }

    function drawAutumnLeaves(time) {
        if (reducedMotion) return;
        const colors = ["#c76d4b", "#df9a58", "#b44f45", "#d9b866"];
        for (let index = 0; index < 11; index += 1) {
            const seed = index * 137.5;
            const travel = (time * (0.012 + (index % 3) * 0.003) + seed) % (viewHeight + 80);
            const x = (seed + Math.sin(time * 0.0007 + index) * 28 - camera.x * 0.035) % (viewWidth + 40);
            context.save();
            context.translate((x + viewWidth + 40) % (viewWidth + 40), travel - 40);
            context.rotate(Math.sin(time * 0.001 + index) * 0.8);
            context.fillStyle = colors[index % colors.length];
            context.beginPath();
            context.moveTo(0, -5);
            context.quadraticCurveTo(8, -2, 0, 6);
            context.quadraticCurveTo(-8, -2, 0, -5);
            context.fill();
            context.restore();
        }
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
        edgeShade.addColorStop(0, townMode === "night" ? "#303b4f" : "#856d51");
        edgeShade.addColorStop(1, townMode === "night" ? "#1f2a3c" : "#51463c");
        polygon(underside, edgeShade);

        const surface = context.createLinearGradient(0, center.y - EARTH_RADIUS * ISO_Y, 0, center.y + EARTH_RADIUS * ISO_Y);
        const groundColors = currentLighting().ground;
        surface.addColorStop(0, groundColors[0]);
        surface.addColorStop(0.6, groundColors[1]);
        surface.addColorStop(1, groundColors[2]);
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
        glow.addColorStop(0, townMode === "night" ? "rgba(198, 208, 226, 0.08)" : "rgba(255, 250, 230, 0.2)");
        glow.addColorStop(1, townMode === "night" ? "rgba(14, 23, 39, 0.28)" : "rgba(67, 57, 43, 0.16)");
        polygon(boundary, glow);

        for (let x = 45; x < WORLD_SIZE; x += 105) {
            for (let y = 35; y < WORLD_SIZE; y += 82) {
                if (Math.hypot(x - WORLD_CENTER, y - WORLD_CENTER) > EARTH_RADIUS) continue;
                const point = project(x, y);
                const shade = ((x * 3 + y * 5) % 4) / 100;
                context.fillStyle = townMode === "night"
                    ? `rgba(220, 216, 199, ${0.04 + shade * 0.45})`
                    : `rgba(84, 69, 53, ${0.08 + shade})`;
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
        const grassColor = currentLighting().grass;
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
            polygon(points, grassColor, townMode === "night" ? "rgba(36, 46, 60, 0.34)" : "rgba(78, 105, 68, 0.24)");
            const center = project(patch.x, patch.y);
            context.fillStyle = townMode === "night" ? "rgba(209, 195, 154, 0.08)" : "rgba(204, 219, 171, 0.18)";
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
        const nightTint = townMode === "night" ? 0.48 : 0;
        const goldenTint = townMode === "golden" ? 0.12 : 0;
        const wall = mixColor(building.wall, townMode === "night" ? "#1b2940" : "#df9866", nightTint || goldenTint);
        const side = mixColor(building.side, townMode === "night" ? "#152338" : "#df9866", nightTint || goldenTint);
        const roof = mixColor(building.roof, townMode === "night" ? "#18243a" : "#df9866", nightTint || goldenTint * 0.65);
        const trim = townMode === "night" ? mixColor(building.trim, "#a9b5c5", 0.28) : building.trim;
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

        polygon([p1, p2, t2, t1], side);
        polygon([p3, p2, t2, t3], wall);
        drawFacadeTexture(building, p3, p2, t2, t3, trim);

        const baseLeft = project(x, y + depth, 15);
        const baseRight = project(x + width, y + depth, 15);
        polygon([p3, p2, baseRight, baseLeft], mixColor(side, "#362c35", townMode === "night" ? 0.22 : 0.08));
        polygon([t0, t1, t2, t3], roof);
        polygon([t0, t1, ridgeB, ridgeA], roof, mixColor(trim, "#6a4650", 0.24));
        polygon([ridgeA, ridgeB, t2, t3], mixColor(roof, "#5e4148", 0.16), "rgba(81, 57, 48, 0.3)");

        context.strokeStyle = townMode === "night" ? "rgba(230, 218, 196, 0.16)" : "rgba(83, 66, 54, 0.25)";
        context.lineWidth = 1.3;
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

        context.strokeStyle = trim;
        context.lineWidth = 3;
        context.beginPath();
        context.moveTo(t0.x, t0.y);
        context.lineTo(t1.x, t1.y);
        context.lineTo(ridgeB.x, ridgeB.y);
        context.stroke();

        for (const floor of [0.52, 0.98]) {
            const corniceFront = project(x, y + depth, wallHeight * floor);
            const corniceSide = project(x + width, y, wallHeight * floor);
            const corniceCorner = project(x + width, y + depth, wallHeight * floor);
            context.strokeStyle = trim;
            context.globalAlpha = floor === 0.98 ? 0.9 : 0.5;
            context.lineWidth = floor === 0.98 ? 5 : 3;
            context.beginPath();
            context.moveTo(corniceFront.x, corniceFront.y);
            context.lineTo(corniceCorner.x, corniceCorner.y);
            context.lineTo(corniceSide.x, corniceSide.y);
            context.stroke();
        }
        context.globalAlpha = 1;

        if (building.tower) drawTower(building, building.tower, wall, side, roof, trim);

        for (const height of [wallHeight * 0.78, wallHeight * 0.4]) {
            for (const fraction of [0.23, 0.77]) {
                const frontWindow = project(x + width * fraction, y + depth, height);
                const sideWindow = project(x + width, y + depth * fraction, height);
                const windowWidth = width < 270 ? 16 : 21;
                drawWindow(frontWindow, windowWidth, 27, nearby, building.storefront, trim);
                drawWindow(sideWindow, windowWidth, 27, nearby, building.storefront, trim);
            }
        }

        if (building.storefront) {
            for (const fraction of [0.27, 0.73]) {
                const display = project(x + width * fraction, y + depth, wallHeight * 0.08);
                drawWindow(display, Math.min(40, width * 0.16), wallHeight * 0.37, nearby, true, trim);
            }
        }

        const door = project(x + width / 2, y + depth + 1);
        context.fillStyle = nearby ? "#33253c" : "#4f3c3b";
        context.shadowColor = townMode === "night" || nearby ? "#ffd78b" : "transparent";
        context.shadowBlur = townMode === "night" || nearby ? 12 : 0;
        context.beginPath();
        context.roundRect(door.x - 13, door.y - 43, 26, 44, [13, 13, 0, 0]);
        context.fill();
        context.shadowBlur = 0;
        context.strokeStyle = trim;
        context.lineWidth = 2;
        context.stroke();
        context.fillStyle = townMode === "night" ? "#f5ca7a" : "#99bdbe";
        context.fillRect(door.x - 8, door.y - 35, 16, 18);
        context.strokeStyle = mixColor(trim, "#604c4a", 0.28);
        context.lineWidth = 1.5;
        context.strokeRect(door.x - 8, door.y - 35, 16, 18);
        context.fillStyle = "#e3bd78";
        context.beginPath();
        context.arc(door.x + 8, door.y - 12, 2.2, 0, Math.PI * 2);
        context.fill();

        if (building.storefront) {
            drawAwning(building, wallHeight);
            drawPlanter(project(x + width * 0.19, y + depth + 19), "#df9c9b");
            drawPlanter(project(x + width * 0.81, y + depth + 19), "#e8c56d");
        }

        const chimney = project(x + width * 0.79, y + depth * 0.2, wallHeight + roofHeight * 0.52);
        context.fillStyle = mixColor("#9e6552", townMode === "night" ? "#263448" : "#df9866", townMode === "night" ? 0.45 : goldenTint);
        context.fillRect(chimney.x - 6, chimney.y - 23, 12, 24);
        context.fillStyle = "#b77a61";
        context.fillRect(chimney.x - 8, chimney.y - 25, 16, 4);

        if (building.signText || building.label) {
            drawSign(project(x + width / 2, y + depth + 10, wallHeight * 0.53), building.signText || building.label, trim, roof);
        }
    }

    function drawFacadeTexture(building, lowerLeft, lowerRight, upperRight, upperLeft, trim) {
        context.save();
        context.beginPath();
        context.moveTo(lowerLeft.x, lowerLeft.y);
        context.lineTo(lowerRight.x, lowerRight.y);
        context.lineTo(upperRight.x, upperRight.y);
        context.lineTo(upperLeft.x, upperLeft.y);
        context.closePath();
        context.clip();
        context.strokeStyle = townMode === "night" ? "rgba(235, 220, 190, 0.18)" : "rgba(95, 60, 48, 0.2)";
        context.lineWidth = 1;
        const step = building.facadeStyle === "brick" ? 18 : 28;
        for (let height = step; height < building.wallHeight; height += step) {
            const left = project(building.x, building.y + building.depth, height);
            const right = project(building.x + building.width, building.y + building.depth, height);
            context.beginPath();
            context.moveTo(left.x, left.y);
            context.lineTo(right.x, right.y);
            context.stroke();
            if (building.facadeStyle === "brick") {
                const offset = Math.floor(height / step) % 2 ? 0.12 : 0;
                for (let fraction = offset + 0.16; fraction < 0.96; fraction += 0.22) {
                    const seam = project(building.x + building.width * fraction, building.y + building.depth, height - step * 0.65);
                    const seamTop = project(building.x + building.width * fraction, building.y + building.depth, height);
                    context.beginPath();
                    context.moveTo(seam.x, seam.y);
                    context.lineTo(seamTop.x, seamTop.y);
                    context.stroke();
                }
            }
        }
        if (building.facadeStyle !== "brick") {
            context.strokeStyle = mixColor(trim, "#715c53", townMode === "night" ? 0.35 : 0.2);
            context.lineWidth = 2;
            for (const fraction of [0.08, 0.92]) {
                const base = project(building.x + building.width * fraction, building.y + building.depth, 12);
                const top = project(building.x + building.width * fraction, building.y + building.depth, building.wallHeight - 8);
                context.beginPath();
                context.moveTo(base.x, base.y);
                context.lineTo(top.x, top.y);
                context.stroke();
            }
        }
        context.restore();
    }

    function drawTower(building, tower, wall, side, roof, trim) {
        const x = building.x + building.width * tower.x;
        const y = building.y + building.depth * tower.y;
        const width = tower.width;
        const depth = tower.depth;
        const baseHeight = building.wallHeight + building.roofHeight * 0.55;
        const topHeight = baseHeight + tower.height;
        const b0 = project(x, y, baseHeight);
        const b1 = project(x + width, y, baseHeight);
        const b2 = project(x + width, y + depth, baseHeight);
        const b3 = project(x, y + depth, baseHeight);
        const t0 = project(x, y, topHeight);
        const t1 = project(x + width, y, topHeight);
        const t2 = project(x + width, y + depth, topHeight);
        const t3 = project(x, y + depth, topHeight);
        const peak = project(x + width / 2, y + depth / 2, topHeight + (tower.style === "clock" ? 38 : 68));
        polygon([b1, b2, t2, t1], side);
        polygon([b3, b2, t2, t3], wall);
        polygon([t0, t1, peak], roof);
        polygon([t1, t2, peak], mixColor(roof, "#694850", 0.2));
        polygon([t2, t3, peak], roof);
        polygon([t3, t0, peak], mixColor(roof, "#694850", 0.16));
        context.strokeStyle = trim;
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(t0.x, t0.y);
        context.lineTo(peak.x, peak.y);
        context.lineTo(t2.x, t2.y);
        context.stroke();
        if (tower.style === "clock") {
            const clock = project(x + width / 2, y + depth, baseHeight + tower.height * 0.58);
            context.fillStyle = "#f8edda";
            context.strokeStyle = "#684b45";
            context.lineWidth = 2;
            context.beginPath();
            context.arc(clock.x, clock.y - 15, 13, 0, Math.PI * 2);
            context.fill();
            context.stroke();
            context.strokeStyle = "#563c45";
            context.lineWidth = 1.5;
            context.beginPath();
            context.moveTo(clock.x, clock.y - 15);
            context.lineTo(clock.x, clock.y - 23);
            context.moveTo(clock.x, clock.y - 15);
            context.lineTo(clock.x + 6, clock.y - 13);
            context.stroke();
        } else {
            const aperture = project(x + width / 2, y + depth, baseHeight + tower.height * 0.45);
            drawWindow(aperture, 15, 28, false, false, trim);
        }
    }

    function drawWindow(point, width, height, nearby, flowerBox, trim) {
        const radius = Math.min(width * 0.48, height * 0.3);
        const left = point.x - width / 2;
        const top = point.y - height;
        const warm = townMode === "night" || (townMode === "golden" && flowerBox);
        const glass = warm ? "#ffd27a" : nearby ? "#9cc8c6" : "#85adb6";
        context.save();
        context.shadowColor = warm ? "rgba(255, 203, 111, 0.8)" : "transparent";
        context.shadowBlur = warm ? (townMode === "night" ? 11 : 5) : 0;
        context.fillStyle = mixColor(trim, "#5e4d4a", townMode === "night" ? 0.05 : 0.16);
        context.beginPath();
        context.moveTo(left - 3, point.y + 2);
        context.lineTo(left - 3, top + radius);
        context.quadraticCurveTo(left - 3, top - 3, point.x, top - 3);
        context.quadraticCurveTo(point.x + width / 2 + 3, top - 3, point.x + width / 2 + 3, top + radius);
        context.lineTo(point.x + width / 2 + 3, point.y + 2);
        context.closePath();
        context.fill();
        context.fillStyle = glass;
        context.beginPath();
        context.moveTo(left, point.y);
        context.lineTo(left, top + radius);
        context.quadraticCurveTo(left, top, point.x, top);
        context.quadraticCurveTo(point.x + width / 2, top, point.x + width / 2, top + radius);
        context.lineTo(point.x + width / 2, point.y);
        context.closePath();
        context.fill();
        context.shadowBlur = 0;
        context.strokeStyle = trim;
        context.lineWidth = Math.max(1.3, width * 0.07);
        context.beginPath();
        context.moveTo(point.x, top + 1);
        context.lineTo(point.x, point.y);
        context.moveTo(left, point.y - height * 0.42);
        context.lineTo(point.x + width / 2, point.y - height * 0.42);
        context.stroke();
        if (flowerBox) {
            context.fillStyle = "#8b6045";
            context.fillRect(left - 3, point.y + 3, width + 6, 5);
            context.fillStyle = "#79a36a";
            for (const offset of [-width * 0.25, 0, width * 0.25]) {
                context.beginPath();
                context.arc(point.x + offset, point.y, 2.5, 0, Math.PI * 2);
                context.fill();
            }
        }
        context.restore();
    }

    function drawAwning(building, wallHeight) {
        const centerX = building.x + building.width / 2;
        const width = Math.min(150, building.width * 0.62);
        const left = project(centerX - width / 2, building.y + building.depth, wallHeight * 0.43);
        const right = project(centerX + width / 2, building.y + building.depth, wallHeight * 0.43);
        const outerRight = project(centerX + width / 2, building.y + building.depth + 42, wallHeight * 0.36);
        const outerLeft = project(centerX - width / 2, building.y + building.depth + 42, wallHeight * 0.36);
        const awningColor = mixColor(building.awning, townMode === "night" ? "#18243a" : "#df9866", townMode === "night" ? 0.38 : townMode === "golden" ? 0.1 : 0);
        polygon([left, right, outerRight, outerLeft], awningColor);
        context.strokeStyle = townMode === "night" ? "rgba(255, 226, 179, 0.78)" : "#fff1d7";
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

    function drawSign(point, text, trim = "#fff4df", roof = "#765b4a") {
        context.save();
        context.font = "700 10px Trebuchet MS, sans-serif";
        const width = Math.min(166, context.measureText(text).width + 18);
        context.fillStyle = "rgba(46, 37, 39, 0.22)";
        context.beginPath();
        context.roundRect(point.x - width / 2 + 3, point.y - 12 + 4, width, 21, 4);
        context.fill();
        context.fillStyle = mixColor(trim, "#f5e1bc", townMode === "night" ? 0.18 : 0);
        context.strokeStyle = mixColor(roof, "#352c3b", townMode === "night" ? 0.24 : 0);
        context.lineWidth = 2;
        context.beginPath();
        context.roundRect(point.x - width / 2, point.y - 14, width, 21, 4);
        context.fill();
        context.stroke();
        context.fillStyle = townMode === "night" ? "#2d3442" : "#4a3544";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(text, point.x, point.y - 4, width - 8);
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

        const treePalettes = [
            ["#5c8b59", "#6d9b63", "#82a96d", "#92b374"],
            ["#b45f43", "#d1834f", "#c77548", "#e0a35f"],
            ["#668a56", "#b87948", "#d09250", "#a95043"],
            ["#658c5b", "#7d9a62", "#bb7350", "#d9a45b"]
        ];
        const colors = treePalettes[Math.abs(Math.floor(tree.x + tree.y)) % treePalettes.length];
        const clusters = [
            { x: -18, y: -58, radius: 25, color: colors[0] },
            { x: 13, y: -64, radius: 28, color: colors[1] },
            { x: -4, y: -83, radius: 27, color: colors[2] },
            { x: 22, y: -86, radius: 19, color: colors[3] }
        ];
        for (const cluster of clusters) {
            context.fillStyle = cluster.color;
            context.beginPath();
            context.arc(point.x + cluster.x, point.y + cluster.y, cluster.radius, 0, Math.PI * 2);
            context.fill();
        }
        context.fillStyle = townMode === "night" ? "rgba(255, 218, 147, 0.42)" : "rgba(241, 220, 165, 0.44)";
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
        const lit = townMode !== "day";
        const nearby = Math.hypot(lamp.x - player.x, lamp.y - player.y) < 190;
        if (lit || (nearby && !reducedMotion)) {
            const glow = context.createRadialGradient(point.x, point.y - 54, 2, point.x, point.y - 54, townMode === "night" ? 70 : 48);
            glow.addColorStop(0, townMode === "night" ? "rgba(255, 201, 111, 0.4)" : "rgba(255, 214, 131, 0.25)");
            glow.addColorStop(1, "rgba(255, 190, 94, 0)");
            context.fillStyle = glow;
            context.beginPath();
            context.arc(point.x, point.y - 54, townMode === "night" ? 70 : 48, 0, Math.PI * 2);
            context.fill();
        }
        context.fillStyle = "rgba(58, 52, 48, 0.18)";
        context.beginPath();
        context.ellipse(point.x + 4, point.y + 3, 11, 4, 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = townMode === "night" ? "#252c39" : "#493f43";
        context.fillRect(point.x - 2, point.y - 45, 4, 45);
        context.fillRect(point.x - 8, point.y - 47, 16, 4);
        context.fillStyle = townMode === "night" ? "#252c39" : "#4d4244";
        context.beginPath();
        context.roundRect(point.x - 8, point.y - 65, 16, 19, [5, 5, 3, 3]);
        context.fill();
        context.fillStyle = lit ? "#ffd175" : "#f4d28a";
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
        drawAutumnLeaves(time);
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
    lightingButtons.forEach((button) => {
        button.addEventListener("click", () => {
            townMode = button.dataset.townMode;
            lightingButtons.forEach((choice) => {
                choice.setAttribute("aria-pressed", String(choice === button));
            });
        });
    });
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
