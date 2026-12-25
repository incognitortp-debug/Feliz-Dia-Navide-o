const paisaje = (() => {

    const el = id => document.getElementById(id);

    const { sin, cos, PI } = Math;

    let c, W, seed;

    function random() {
        seed = (
            Math.imul(1664525, seed) +
            1013904223
        ) >>> 0;

        return seed / 4294967296;
    }

    function rect(x, y, w, h, color) {
        c.fillStyle = color;
        c.fillRect(x, y, w, h);
    }

    function oval(x, y, a, b, color, angle = 0) {

        c.beginPath();

        c.ellipse(
            x, y, a, b,
            angle,
            0,
            2 * PI
        );

        c.fillStyle = color;
        c.fill();
    }

    function poly(fill, ...p) {

        c.beginPath();
        c.moveTo(p[0], p[1]);

        for (let i = 2; i < p.length; i += 2) {
            c.lineTo(p[i], p[i + 1]);
        }

        c.closePath();

        c.fillStyle = fill;

        c.fill();
    }

    function line(x, y, X, Y, width, color) {

        c.beginPath();

        c.moveTo(x, y);
        c.lineTo(X, Y);

        c.lineWidth = width;
        c.strokeStyle = color;

        c.stroke();
    }

    function grad(y, h, ...colors) {

        const g = c.createLinearGradient(
            0, y, 0, y + h
        );

        colors.forEach((col, i) => {
            g.addColorStop(
                i / (colors.length - 1),
                col
            );
        });

        return g;
    }

    function glow(x, y, r, color, ratio = 1) {

        c.save();

        c.translate(x, y);
        c.scale(1, ratio);

        const g = c.createRadialGradient(
            0, 0, 0,
            0, 0, r
        );

        g.addColorStop(0, color);

        g.addColorStop(
            1,
            color.slice(0, 7) + "00"
        );

        rect(-r, -r, 2 * r, 2 * r, g);

        c.restore();
    }

    function star(
        x,
        y,
        r,
        n = 5,
        color = "#fff3aa"
    ) {

        const pts = [];

        for (let i = 0; i < n * 2; i++) {

            const a = i * PI / n;

            const R = i % 2
                ? r * (n === 4 ? .17 : .43)
                : r;

            pts.push(
                x + sin(a) * R,
                y - cos(a) * R
            );
        }

        poly(color, ...pts);
    }

    function heavens(width, horizon) {

        rect(
            -width / 2,
            0,
            width,
            horizon,

            grad(
                0,
                horizon,
                "#020622",
                "#112769",
                "#475d9d",
                "#ffa288"
            )
        );

        c.save();

        c.globalCompositeOperation = "screen";

        for (
            let i = -width / 2;
            i < width / 2;
            i += 2
        ) {

            const y = horizon * (
                .43 +
                .09 * sin(i * .01) +
                .08 * sin(i * .006) +
                .015 * sin(i * .08)
            );

            const a =
                .12 +
                .095 * sin(i * .022) +
                random() * .08;

            rect(
                i,
                y - 200,
                2,
                200,

                grad(
                    y - 200,
                    200,
                    "#703afa00",
                    "#514fcd26",
                    "rgba(26,255,205," + a + ")",
                    "#3bffc400"
                )
            );
        }

        c.restore();

        for (let i = 0; i < width * 1.3; i++) {

            const x = (random() - .5) * width;
            const y = random() * horizon * .85;

            oval(
                x,
                y,
                random() * 1.3 + .2,
                1,
                "#fffbeebd"
            );

            if (i % 45 === 0) {

                glow(x, y, 13, "#90ccff99");

                star(
                    x,
                    y,
                    3 + random() * 5,
                    4,
                    "white"
                );
            }
        }
    }

    function pine(x, y, h) {

        c.save();

        c.translate(x, y);
        c.scale(h / 400, h / 400);

        rect(-5, -395, 10, 395, "#101f29");

        for (let i = 0; i < 150; i++) {

            const f = random();
            const v = -397 + f * 336;

            const u =
                (i % 2 ? 1 : -1) *
                (15 + f * 93) *
                (.47 + random() * .56);

            const drop = 15 + f * 34;

            line(
                0, v,
                u, v + drop,
                4,
                "#0a1e26"
            );

            for (let j = 0; j < 20; j++) {

                const q = j / 20;
                const b = v + q * drop;

                line(
                    u * q,
                    b,
                    u * q + u * .14,
                    b + 10 + random() * 20,
                    3,
                    "#0c2227"
                );

                if (i % 5 === 0) {

                    line(
                        u * q,
                        b - 2,
                        u * q + u * .09,
                        b + random() * 8,
                        3,
                        "#70889b96"
                    );
                }
            }
        }

        c.restore();
    }

    function house(x, y, s) {

        c.save();

        c.translate(x, y);
        c.scale(s, s);

        const h = 57 + random() * 35;
        const w = 40 + random() * 20;

        rect(
            -w,
            -h,
            w * 2,
            h,
            grad(-h, h, "#101825", "#393333")
        );

        for (let k = 6; k < h; k += 6) {
            rect(-w, -k, 2 * w, 1, "#090f1680");
        }

        poly(
            "#1f2329",
            -w, -h,
            0, -h - 42,
            w, -h
        );

        rect(
            w * .56,
            -h - 46,
            10,
            34,
            "#292931"
        );

        for (const d of [-1, 1]) {

            line(
                0, -h - 44,
                d * (w + 8), -h + 5,
                10, "#0e1620"
            );

            line(
                0, -h - 49,
                d * (w + 9), -h,
                6, "#b7c8d1"
            );
        }

        for (const i of [-1, 0, 1]) {

            const u = i * w * .66;

            rect(u - 9, -46, 18, 28, "#11151b");

            if (random() > .2) {

                rect(
                    u - 7,
                    -44,
                    14,
                    24,

                    grad(
                        -44,
                        24,
                        "#ffb255",
                        "#ffeab2"
                    )
                );

                rect(
                    u - 1, -44,
                    2, 24,
                    "#573826"
                );

                rect(
                    u - 7, -34,
                    14, 2,
                    "#67412a"
                );

                glow(
                    u,
                    -32,
                    29,
                    "#ff951963"
                );
            }

            rect(
                u - 10,
                -19,
                20,
                3,
                "#7e99a7"
            );
        }

        oval(0, -h - 14, 6, 6, "#ffc674");

        c.restore();
    }

    const clamp = x => Math.min(
        1,
        Math.max(0, x)
    );

    function ease(x) {

        x = clamp(x);

        return x * x * (3 - 2 * x);
    }

    function postal(t) {

        seed = 124;

        c = el("postcard").getContext("2d");

        c.setTransform(1, 0, 0, 1, 400, 0);

        heavens(800, 350);

        for (let i = -400; i < 420; i += 38) {
            pine(i, 355, 65 + random() * 130);
        }

        for (let i = -330; i < 390; i += 90) {
            house(i, 352, .78);
        }

        rect(
            -400,
            347,
            800,
            170,

            grad(
                347,
                170,
                "#d6eaff",
                "#898cc9"
            )
        );

        oval(0, 510, 475, 117, "#ecf3ff");

        const pos = t % 5500 / 5500;

        const x = 310 - pos * 700;
        const y = 42 + pos * 149;

        for (let i = 1; i < 92; i++) {

            oval(
                x + i * 2,
                y - i * .43,
                2,
                2 - i * .02,
                "#fff6bb77"
            );
        }

        glow(x, y, 44, "#fff3a1");

        star(x, y, 18, 4);

        for (const sign of [-1, 1]) {

            c.save();

            c.translate(67 * sign, 438);
            c.scale(sign, 1);

            oval(
                10, 5,
                105, 12,
                "#46518b55"
            );

            const fur = grad(
                -170,
                170,
                "#ffbe58",
                "#dd5811",
                "#8e2916"
            );

            oval(0, -49, 52, 62, fur);

            oval(
                74, -13,
                78, 25,
                "#d95410",
                -.19
            );

            oval(
                134, -28,
                27, 18,
                "#fff6e4",
                -.36
            );

            c.rotate(.025 * sin(t * .002));

            poly(
                "#dd510e",
                -52, -118,
                -49, -181,
                -7, -135,
                31, -136,
                63, -172,
                52, -104
            );

            oval(0, -116, 61, 47, fur);

            oval(
                0, -77,
                48, 12,
                sign === 1
                    ? "#048470"
                    : "#bd1232"
            );

            for (let j = -30; j < 40; j += 19) {

                line(
                    j, -86,
                    j + 4, -69,
                    4,
                    "#ffd684"
                );
            }

            c.restore();
        }

        for (let i = 0; i < 85; i++) {

            oval(
                random() * 800 - 400,
                (random() * 510 + t * .023) % 510,
                2,
                2,
                "#ffffffb3"
            );
        }
    }

    function flight(t, u) {

        c = el("sky").getContext("2d");

        const speed =
            ease(u / .17) *
            (1 - ease((u - .57) / .38));

        const strength =
            ease(u / .09) *
            (1 - ease((u - .65) / .35));

        const advance = 2.8 * (
            u < .16
                ? u * u / .32
                : u < .58
                    ? u - .08
                    : .5 + (u - .58) *
                      (1 - (u - .58) / .84)
        );

        c.save();

        c.translate(
            innerWidth / 2,
            innerHeight / 2
        );

        const scale = innerHeight / 1000;

        c.scale(scale, scale);

        c.globalCompositeOperation = "lighter";

        seed = 7242;

        const radius = Math.hypot(W, 1000) * .5;

        for (let j = 0; j < 9; j++) {

            const a = j * 2.4 + .12 * u;

            const z =
                1 - ((j * .317 + advance * .48) % 1);

            const d =
                (100 + random() * 100) /
                (.14 + z);

            const x = cos(a) * d;
            const y = sin(a) * d;

            c.globalAlpha =
                strength * .53 * sin(z * PI);

            const col = [
                "#fe527eba",
                "#39e1ffb8",
                "#a468ffc6",
                "#ff934cad"
            ][j % 4];

            for (let k = 0; k < 14; k++) {

                const m = random() * PI * 2;
                const b = random() * d * .47;

                glow(
                    x + b * cos(m),
                    y + b * sin(m),
                    d * (.19 + random() * .31),
                    col
                );
            }
        }

        seed = 624;

        for (let i = 0; i < 1080; i++) {

            const a = random() * PI * 2;

            const offset = random();
            const power = random();
            const shade = random();

            const depth =
                1 - ((offset + advance) % 1);

            const r =
                9 + power * power * radius * .44;

            const head = r / (depth + .009);

            const tail =
                r / (depth + .009 + speed * .18);

            if (tail > radius || head < 12) {
                continue;
            }

            const dx = cos(a);
            const dy = sin(a);

            if (
                Math.abs(dx * tail) > W / 2 ||
                Math.abs(dy * tail) > 500
            ) {
                continue;
            }

            const brightness =
                strength *
                (.35 + shade * .65) *
                Math.min(1, (1 - depth) * 6);

            const color =
                shade < .15
                    ? "#62dcff"
                    : shade < .28
                        ? "#ffa8bc"
                        : shade < .39
                            ? "#d2afff"
                            : "#fffaff";

            const size =
                .5 +
                shade * 1.15 +
                Math.min(1.6, head / radius);

            const len = head - tail;

            for (let j = 0; j < 3; j++) {

                const from = tail + len * j / 3;
                const to = from + len / 3;

                c.globalAlpha =
                    brightness * (.12 + j * .34);

                line(
                    dx * from,
                    dy * from,
                    dx * to,
                    dy * to,
                    size * (.35 + j * .29),
                    color
                );
            }

            c.globalAlpha = brightness;

            if (shade > .9) {
                glow(dx * head, dy * head, 9, color);
            }

            oval(
                dx * head,
                dy * head,
                size * .69,
                size * .69,
                color
            );
        }

        c.restore();
    }

    return {

        postal,

        flight,

        resize() {
            W = innerWidth / innerHeight * 1000;
        }
    };

})();

// FRASES DE LA INTRODUCCIÓN

const phrases = [

    "Solo quiero decirte",

    "Es un dia para compartir",

    "Y esta noche esperare tu regalo para mi",

    "¡Feliz Navidad!"

];

const $ = s => document.querySelector(s);

const main = $("main");
const boxes = $("#boxes");
const paper = $("#paper");

let state = "intro";
let openedAt = 0;

async function intro() {

    for (const sentence of phrases) {

        if (state !== "intro") return;

        const title = $("h1");

        title.textContent = sentence;

        title.classList.toggle(
            "saludo",
            sentence === phrases[phrases.length - 1]
        );

        if (
            sentence === phrases[phrases.length - 1]
        ) {

            await title.animate([

                {
                    opacity: 0,
                    transform: "scale(.75)",
                    filter: "blur(7px)"
                },

                {
                    offset: .22,
                    opacity: 1,
                    transform: "scale(1)",
                    filter: "blur(0)"
                },

                {
                    offset: .81,
                    opacity: 1,
                    transform: "scale(1.08)",
                    filter: "blur(0)"
                },

                {
                    opacity: 0,
                    transform: "scale(3.7)",
                    filter: "blur(7px)"
                }

            ], {

                duration: 2260,
                fill: "forwards",
                easing: "ease-in"

            }).finished;

            break;
        }

        await title.animate(

            [0, .2, .78, 1].map((offset, i) => ({

                offset,

                opacity:
                    i === 0 || i === 3 ? 0 : 1,

                transform:
                    "scale(" + (.83 + .3 * offset) + ")",

                filter:
                    i === 0 || i === 3
                        ? "blur(9px)"
                        : "none"

            })),

            {
                duration: 2300,
                fill: "forwards"
            }

        ).finished;
    }

    if (state === "intro") enter();
}

let startTime = 0;

const flightTime = 2650;

const treeTime = 13500;

// LIENZO DE EFECTOS

const sky = $("#sky");

const ctx = sky.getContext("2d");

const rand = Math.random;

const tau = Math.PI * 2;

let w, h;

let points = [];
let sparks = [];

let nextBurst = 0;
let last = 0;

const stars = Array.from(
    { length: 1600 },
    () => [
        rand(),
        rand(),
        rand(),
        rand() * tau
    ]
);

function resize() {

    paisaje.resize();

    window.invierno?.size();

    const d = Math.min(2, devicePixelRatio);

    w = innerWidth;
    h = innerHeight;

    sky.width = w * d;
    sky.height = h * d;

    ctx.setTransform(d, 0, 0, d, 0, 0);

    const mask = document.createElement("canvas");

    mask.width = 660;
    mask.height = 242;

    const m = mask.getContext("2d");

    m.font = "bold 136px Arial, sans-serif";

    m.textAlign = "center";

    m.fillText("FELIZ", 330, 106);

    m.fillText("NAVIDAD", 330, 233, 642);

    const data = m.getImageData(
        0, 0, 660, 242
    ).data;

    const scale = Math.min(
        w * .91 / 660,
        h * .54 / 242
    );

    points = [];

    for (let y = 0; y < 242; y += 5) {

        for (let x = 0; x < 660; x += 5) {

            if (
                data[(660 * y + x) * 4 + 3] > 100
            ) {

                points.push([

                    (x - 330) * scale,

                    (y - 121) * scale,

                    rand(),

                    scale

                ]);

            }
        }
    }
}

window.onresize = resize;

resize();

const colors = [

    "#ffb1b8",

    "#ffdb79",

    "#8cfaff",

    "#c7adff",

    "#fff8c5"

];

function burst(x, y, color) {

    const speed =
        Math.min(w, h) *
        (.22 + rand() * .24);

    for (let i = 0; i < 115; i++) {

        const a = tau * i / 115;

        const depth = rand() * 2 - 1;

        const v =
            speed *
            Math.sqrt(1 - depth * depth);

        sparks.push({

            x,
            y,

            originX: x,
            originY: y,

            depth: 0,

            vz: depth * speed,

            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,

            life: 1 + rand() * .65,

            color
        });
    }
}

function fireworks(t, dt) {

    const time = (t - openedAt) / 1000;

    if (time > nextBurst) {

        burst(

            w * (.08 + rand() * .84),

            h * (
                rand() < .5
                    ? .1 + rand() * .22
                    : .68 + rand() * .17
            ),

            colors[Math.floor(rand() * 5)]

        );

        nextBurst =
            time + .32 + rand() * .29;
    }

    ctx.globalCompositeOperation = "lighter";

    for (const p of sparks) {

        p.life -= dt;

        p.vy += 65 * dt;

        p.vx *= Math.exp(-1.3 * dt);

        p.vy *= Math.exp(-1.3 * dt);

        p.x += p.vx * dt;

        p.y += p.vy * dt;

        ctx.globalAlpha =
            Math.max(0, Math.min(1, p.life)) *
            (.55 + rand() * .45);

        ctx.strokeStyle = p.color;

        ctx.lineWidth = 1.6;

        p.depth += p.vz * dt;

        const perspective =
            1 / (
                1 - p.depth /
                (Math.max(w, h) * 1.65)
            );

        const sx =
            p.originX +
            (p.x - p.originX) * perspective;

        const sy =
            p.originY +
            (p.y - p.originY) * perspective;

        ctx.beginPath();

        ctx.moveTo(sx, sy);

        ctx.lineTo(

            sx - p.vx * .055 * perspective,

            sy - p.vy * .055 * perspective

        );

        ctx.stroke();

        ctx.fillStyle = p.color;

        ctx.fillRect(
            sx,
            sy,
            2 * perspective,
            2 * perspective
        );
    }

    sparks = sparks.filter(p => p.life > 0);

    if (time > 1) {

        for (const [x, y, k, s] of points) {

            const phase = Math.min(
                1,

                Math.max(
                    0,
                    (time - 1 - k * .52) / 1.72
                )
            );

            const q = 1 - (1 - phase) ** 3;

            const px =
                w / 2 +
                x * q +
                Math.sin(k * 174) *
                w * .34 *
                (1 - q);

            const py =
                h / 2 +
                y * q +
                (1 - q) *
                (
                    h * .54 -
                    Math.sin(phase * 5) *
                    h * .65
                );

            const size = Math.max(
                1.45,
                s * 3.7
            );

            ctx.globalAlpha =
                .42 +
                .56 *
                Math.sin(k * 110 + t * .003) ** 2;

            ctx.fillStyle =
                k < .52
                    ? "#ffb836"
                    : "#fff4be";

            ctx.fillRect(
                px - size / 2,
                py - size / 2,
                size,
                size
            );

            ctx.globalAlpha *= .13;

            ctx.fillRect(
                px - size * 1.4,
                py - size * 1.4,
                size * 2.8,
                size * 2.8
            );
        }
    }

    ctx.globalCompositeOperation = "source-over";
}

let dust = [];

let previousTouch = 0;

function sprinkle(x, y, n) {

    for (let i = 0; i < n; i++) {

        const a = rand() * tau;

        const r = rand() * 145;

        dust.push({

            x,
            y,

            dx: r * Math.cos(a),

            dy: r * Math.sin(a),

            age: 0,

            k: rand()
        });
    }

    dust = dust.slice(-320);
}

window.addEventListener("pointerdown", e => {

    if (paper.open) return;

    if (
        state === "park" &&
        !e.target.closest("button")
    ) {
        invierno.touch();
    }

    sprinkle(e.clientX, e.clientY, 58);

    if (state === "show") {

        burst(
            e.clientX,
            e.clientY,
            colors[Math.floor(rand() * 5)]
        );
    }
});

window.addEventListener("pointermove", e => {

    if (
        !paper.open &&
        e.timeStamp - previousTouch > 25
    ) {

        previousTouch = e.timeStamp;

        sprinkle(
            e.clientX,
            e.clientY,
            3
        );
    }
});

function magic(t, dt) {

    ctx.save();

    ctx.globalCompositeOperation = "lighter";

    if (
        state === "intro" ||
        state === "show"
    ) {

        const u = (t % 3700) / 1750;

        if (u < 1) {

            const x = w * (1.1 - 1.2 * u);

            const y = h * (.04 + .37 * u);

            const g = ctx.createLinearGradient(
                x,
                y,
                x + w * .21,
                y - h * .065
            );

            g.addColorStop(0, "#fff7db");

            g.addColorStop(1, "#78beff00");

            ctx.strokeStyle = g;

            ctx.lineWidth = 2;

            ctx.beginPath();

            ctx.moveTo(x, y);

            ctx.lineTo(
                x + w * .21,
                y - h * .065
            );

            ctx.stroke();

            ctx.fillStyle = "white";

            ctx.beginPath();

            ctx.arc(
                x,
                y,
                2.4,
                0,
                tau
            );

            ctx.fill();
        }
    }

    if (
        state === "opening" &&
        !paper.open
    ) {

        const u = Math.min(
            1,
            (t - openedAt) / 1450
        );

        for (let j = 0; j < 90; j++) {

            const a = u * 12 - j * .038;

            const r =
                Math.min(w, h) *
                (.36 - u * .29);

            ctx.globalAlpha = 1 - j / 90;

            ctx.fillStyle =
                j % 2
                    ? "#ffbb53"
                    : "#fffbe0";

            for (const sign of [-1, 1]) {

                const x =
                    w / 2 +
                    sign * r * Math.cos(a);

                const y =
                    h * (.74 - .26 * u) +
                    r * .38 * Math.sin(a) *
                    sign + j * .53;

                ctx.beginPath();

                ctx.arc(
                    x,
                    y,
                    2.6 - j * .022,
                    0,
                    tau
                );

                ctx.fill();
            }
        }
    }

    for (const p of dust) {

        p.age += dt;

        p.x += p.dx * dt;

        p.y += p.dy * dt;

        p.dy += 85 * dt;

        const r = (1 - p.age) * 4;

        ctx.globalAlpha =
            Math.max(0, 1 - p.age);

        ctx.fillStyle =
            p.k < .45
                ? "#ffcb60"
                : "#fffbe9";

        ctx.fillRect(
            p.x - r,
            p.y,
            2 * r,
            1.6
        );

        ctx.fillRect(
            p.x,
            p.y - r,
            1.6,
            2 * r
        );
    }

    dust = dust.filter(p => p.age < 1);

    ctx.restore();
}

let selected = -1;

let lastRender = 0;

function move(mode, t = performance.now()) {

    state = mode;

    startTime = t;

    const park = mode === "park";

    boxes.hidden = !park;

    $("#hint").hidden = !park;

    $("#repeat").hidden = !park;

    $("#back").hidden = true;

    main.classList.toggle(
        "read",
        mode === "reading"
    );
}

function enter() {

    if (
        state !== "intro" &&
        state !== "park"
    ) {
        return;
    }

    $("#skip").hidden = true;

    $("#intro").hidden = true;

    main.classList.remove("arrive");

    selected = -1;

    move("flight");
}

$("#repeat").onclick = enter;

$("#skip").onclick = enter;

function openGift(i) {

    if (state !== "park") return;

    selected = i;

    openedAt = performance.now();

    move("opening");
}

document.querySelectorAll(".hit").forEach(
    (button, i) => {

        button.onclick = () => openGift(i);

    }
);

document.addEventListener("keydown", e => {

    if (["1", "2", "3"].includes(e.key)) {

        openGift(Number(e.key) - 1);

    }
});

$("#close").onclick = () => paper.close();

paper.onclose = () => {

    selected = -1;

    move("park");
};

$("#back").onclick = () => {

    sparks = [];

    selected = -1;

    move("return");
};

function frame(t) {

    const dt = Math.max(
        0,
        Math.min(.075, (t - last) / 1000)
    );

    last = t;

    let age = Math.max(0, t - startTime);

    if (
        state === "flight" &&
        age > 930
    ) {

        main.classList.add("arrive");

    }

    if (
        state === "flight" &&
        age >= flightTime
    ) {

        move("grow", t);

    }

    if (
        state === "grow" &&
        age >= treeTime &&
        t !== startTime
    ) {

        move("park", t);

    }

    if (
        state === "opening" &&
        age > 1980
    ) {

        if (selected === 2) {

            move("tilt", t);

        } else {

            move("reading", t);

            $("#letter").hidden =
                selected !== 0;

            $("#photo").hidden =
                selected !== 1;

            paper.showModal();

            paper.scrollTop = 0;
        }
    }

    if (
        state === "tilt" &&
        age > 2150 &&
        t !== startTime
    ) {

        move("show", t);

        openedAt = t;

        nextBurst = 0;
    }

    if (
        state === "return" &&
        age > 2150
    ) {

        move("park", t);

    }

    age = Math.max(0, t - startTime);

    if (
        state === "show" &&
        age > 3700
    ) {

        $("#back").hidden = false;

    }

    if (
        state === "reading" &&
        selected === 1 &&
        t - lastRender > 42
    ) {

        lastRender = t;

    }

    const p =
        state === "flight"
            ? 0
            : state === "grow"
                ? Math.min(1, age / treeTime)
                : 1;

    if (
        !["intro", "reading", "show"]
            .includes(state)
    ) {

        invierno.render(
            t,
            dt,
            p,
            state,
            age,
            selected
        );
    }

    ctx.clearRect(0, 0, w, h);

    if (
        state === "intro" ||
        state === "flight"
    ) {

        for (
            let i = 0;
            i < Math.min(1500, 450 + w);
            i++
        ) {

            const [u, v, k, a] = stars[i];

            const z =
                1.18 - ((k + t * .00006) % 1);

            const x =
                w * (.5 + (u - .5) / z);

            const y =
                h * (.5 + (v - .5) / z);

            const r = Math.min(
                2,
                (.38 + k * k) / z
            );

            ctx.fillStyle =
                i % 6 === 0
                    ? "#ffdfae"
                    : "white";

            ctx.globalAlpha =
                (.55 + .43 * Math.sin(t * .0018 + a)) *
                (
                    state === "flight"
                        ? Math.max(0, 1 - age / flightTime)
                        : 1
                );

            ctx.beginPath();

            ctx.arc(x, y, r, 0, tau);

            ctx.fill();

            if (i % 32 === 0) {

                ctx.fillRect(
                    x - 3 * r, y, 6 * r, 1
                );

                ctx.fillRect(
                    x, y - 3 * r, 1, 6 * r
                );
            }
        }

        ctx.globalAlpha = 1;

        if (state === "flight") {

            paisaje.flight(
                t,
                age / flightTime
            );
        }
    }

    if (state === "show") {

        fireworks(t, dt);

    }

    ctx.globalAlpha = 1;

    magic(t, dt);

    requestAnimationFrame(frame);
}

if (window.invierno) {

    requestAnimationFrame(frame);

    intro();

} else {

    $("#error").hidden = false;

    $("#skip").hidden = true;
}