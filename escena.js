import * as T from "three";

import {
    RoundedBoxGeometry
} from "three/addons/geometries/RoundedBoxGeometry.js";

import {
    mergeGeometries
} from "three/addons/utils/BufferGeometryUtils.js";

const { sin, cos, PI } = Math;

const TAU = PI * 2;

const V = T.Vector3;

const world = new T.Scene();

const cam = new T.PerspectiveCamera(
    46,
    1,
    .06,
    140
);

const canvas = document.querySelector("#view");

const gl = canvas.getContext("webgl2", {
    antialias: true,
    alpha: false
});

if (!gl) {
    throw new Error("WebGL 2 no disponible");
}

const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    antialias: true,
    alpha: false
});

const ext = gl.getExtension(
    "WEBGL_debug_renderer_info"
);

const cpu = ext && /swiftshader|llvmpipe/i.test(
    gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
);

let pending = null;

world.fog = new T.FogExp2(
    0x1a3154,
    .036
);

let seed = 14;

const rnd = () => (
    (
        seed = (
            1664525 * seed +
            1013904223
        ) >>> 0
    ) / 4294967296
);

const sat = x => Math.max(
    0,
    Math.min(1, x)
);

const smooth = x =>
    sat(x) ** 2 * (3 - 2 * sat(x));

function add(parent, obj, x = 0, y = 0, z = 0) {

    parent.add(obj);

    obj.position.set(x, y, z);

    return obj;
}

const group = (p, ...xyz) =>
    add(p, new T.Group(), ...xyz);

const stock = new Map();

function mat(
    color,
    metalness = 0,
    roughness = .74
) {

    const key =
        color + "-" +
        metalness + "-" +
        roughness;

    if (!stock.has(key)) {

        stock.set(
            key,

            new T.MeshStandardMaterial({
                color,
                metalness,
                roughness
            })
        );
    }

    return stock.get(key);
}

const lit = color =>
    new T.MeshBasicMaterial({ color });

const bead = new T.SphereGeometry(1, 6, 4);

const cube = new T.BoxGeometry();

const ballGeo = new T.SphereGeometry(1, 10, 7);

const mesh = (p, g, m, ...xyz) => add(

    p,

    new T.Mesh(
        g,
        typeof m === "number" ? mat(m) : m
    ),

    ...xyz
);

function box(p, m, x, y, z, a, b, d) {

    const v = mesh(p, cube, m, x, y, z);

    v.scale.set(a, b, d);

    return v;
}

function ball(p, m, x, y, z, r) {

    const v = mesh(
        p,
        r < .065 ? bead : ballGeo,
        m,
        x,
        y,
        z
    );

    v.scale.setScalar(r);

    return v;
}

function rod(p, m, a, b, r, r2 = r, n = 10) {

    const d = b.clone().sub(a);

    const mid = a.clone().lerp(b, .5);

    const v = mesh(

        p,

        new T.CylinderGeometry(
            r2,
            r,
            d.length(),
            n
        ),

        m,

        ...mid.toArray()
    );

    v.quaternion.setFromUnitVectors(
        new V(0, 1, 0),
        d.normalize()
    );

    return v;
}

function tube(p, m, points, r, segments = 36) {

    return mesh(

        p,

        new T.TubeGeometry(

            new T.CatmullRomCurve3(points),

            segments,
            r,
            6,
            false
        ),

        m
    );
}

const gold = mat(0xf5b54e, .48, .23);

const bronze = mat(0x342825, .55);

const iron = mat(0x142332, .43);

const snow = mat(0x92a6c3);

const wood = mat(0x62361f);

const warm = lit(0xffecaf);

const amber = lit(0xffb55f);

const lights = group(world);

const park = group(world);

const tree = group(world);

world.add(

    new T.HemisphereLight(
        0xcadfff,
        0x8093aa,
        1.48
    )
);

add(
    world,
    new T.DirectionalLight(0xffeed5, 1.85),
    -4, 8, 5
);

add(
    world,
    new T.DirectionalLight(0x9cdcff, 2.2),
    4, 6, -5
);

const magicLight = add(

    world,

    new T.PointLight(
        0xffb543,
        0,
        6
    ),

    0, 1, 1
);

const lampLight = add(

    world,

    new T.PointLight(
        0xffbe68,
        6,
        8
    ),

    0, 2.7, 3.5
);

const pixels = new Uint8Array(
    64 * 64 * 4
);

for (let i = 0; i < 4096; i++) {

    const d = Math.hypot(
        i % 64 - 31.5,
        Math.floor(i / 64) - 31.5
    ) / 32;

    pixels.set([

        255,
        255,
        255,

        Math.round(
            255 * Math.max(0, 1 - d) ** 2.7
        )

    ], i * 4);
}

const glowMap = new T.DataTexture(
    pixels,
    64,
    64
);

glowMap.magFilter = T.LinearFilter;

glowMap.needsUpdate = true;

function halo(
    p,
    x,
    y,
    z,
    size,
    color = 0xff9b2d,
    opacity = .65
) {

    const v = add(

        p,

        new T.Sprite(

            new T.SpriteMaterial({

                map: glowMap,
                color,
                opacity,

                transparent: true,

                blending: T.AdditiveBlending,

                depthWrite: false
            })
        ),

        x, y, z
    );

    v.scale.setScalar(size);

    return v;
}

const shade = new T.MeshBasicMaterial({

    map: glowMap,

    color: 0x101827,

    transparent: true,

    opacity: .95,

    depthWrite: false
});

function shadow(p, x, z, w, d) {

    const v = mesh(

        p,

        new T.PlaneGeometry(w, d),

        shade,

        x, .013, z
    );

    v.rotation.x = -PI / 2;

    return v;
}

const skyMat = new T.ShaderMaterial({

    side: T.BackSide,

    depthWrite: false,

    uniforms: {

        clock: { value: 0 },

        aspect: { value: 1 }
    },

    vertexShader: `

        varying vec3 ray;

        void main() {

            ray = position;

            gl_Position =
                projectionMatrix *
                modelViewMatrix *
                vec4(position, 1.0);

        }

    `,

    fragmentShader: `

        varying vec3 ray;

        uniform float clock;
        uniform float aspect;

        float hash(vec2 p) {

            return fract(
                sin(
                    dot(
                        p,
                        vec2(127.1, 311.7)
                    )
                ) * 43758.5453
            );
        }

        float noise(vec2 p) {

            vec2 i = floor(p);
            vec2 f = fract(p);

            f = f * f * (3.0 - 2.0 * f);

            return mix(

                mix(
                    hash(i),
                    hash(i + vec2(1.0, 0.0)),
                    f.x
                ),

                mix(
                    hash(i + vec2(0.0, 1.0)),
                    hash(i + 1.0),
                    f.x
                ),

                f.y
            );
        }

        void main() {

            vec3 d = normalize(ray);

            float y = max(0.0, d.y);

            vec3 col = mix(

                vec3(.136, .194, .298),

                vec3(.009, .029, .093),

                smoothstep(0.0, .29, y)
            );

            col = mix(

                col,

                vec3(.001, .003, .018),

                smoothstep(.22, .7, y)
            );

            float a = atan(d.x, -d.z);

            float band =
                .235 +
                .08 * sin(5.0 * a + clock * .07) +
                .034 * sin(a * 13.0 - clock * .054);

            float veil =
                exp(-abs(y - band) * 16.0) *
                (
                    .2 +
                    .7 * noise(
                        vec2(a * 42.0, clock * .026)
                    )
                );

            col += vec3(.009, .078, .074) * veil;

            vec2 uv = vec2(a, asin(d.y)) * 320.0;

            float s = hash(floor(uv));

            if (s > .984) {

                col += (
                    1.0 - smoothstep(
                        0.0,
                        .33,
                        length(fract(uv) - .5)
                    )
                ) * (
                    .38 +
                    .22 * sin(clock * .7 + s * 330.0)
                );

            }

            vec3 m = normalize(

                vec3(
                    min(.32, aspect * .267),
                    .269,
                    -1.0
                )
            );

            vec3 right = normalize(
                cross(m, vec3(0.0, 1.0, 0.0))
            );

            vec2 q = vec2(

                dot(d, right),

                dot(d, cross(right, m))

            ) / min(.036, .067 * aspect);

            float r = length(q);

            float phase =
                6.283185 * (.19 + clock / 120.0);

            if (dot(m, d) > 0.0) {

                col +=
                    vec3(.16, .18, .22) *
                    exp(-r * 1.25) *
                    (1.0 - cos(phase));

                if (r < 1.0) {

                    vec3 n = vec3(
                        q,
                        sqrt(1.0 - r * r)
                    );

                    float daylight = smoothstep(

                        -.025,

                        .025,

                        dot(
                            n,

                            vec3(
                                sin(phase),
                                0.0,
                                -cos(phase)
                            )
                        )
                    );

                    float detail =
                        .66 +
                        .23 * noise(q * 5.0) +
                        .14 * noise(q * 21.0);

                    col = mix(

                        vec3(.012, .026, .061),

                        detail * vec3(1.0, .95, .82),

                        daylight
                    );
                }
            }

            gl_FragColor = vec4(col, 1.0);

            #include <colorspace_fragment>

        }

    `
});

const dome = mesh(

    world,

    new T.SphereGeometry(104, 48, 32),

    skyMat
);

box(
    park,
    snow,
    0, -.15, 9,
    85, .3, 28
);

box(
    park,
    mat(0x365b74, .35, .16),
    0, -.12, -10,
    65, .2, 10
);

box(
    park,
    snow,
    0, -.18, -25,
    80, .34, 20
);

for (let j = 0; j < 27; j++) {

    const h = 4 + rnd() * 7;

    const peak = mesh(

        park,

        new T.ConeGeometry(
            6 + rnd() * 6,
            h,
            7
        ),

        j % 2 ? 0x40556e : 0x65788d,

        j * 3 - 39,

        h * .5 - 1,

        -35 - rnd() * 12
    );

    peak.rotation.z = rnd() * .45 - .22;
}

function cabin(x, z) {

    const g = group(park, x, 0, z);

    g.rotation.y = rnd() * .46 - .23;

    box(
        g, 0x663f32,
        0, .91, 0,
        3.3, 1.85, 2.7
    );

    for (let k = 0; k < 7; k++) {

        box(
            g,
            wood,
            0,
            1.85 + k * .14,
            0,
            3.3 - .43 * k,
            .15,
            2.7
        );
    }

    for (const d of [-1, 1]) {

        box(
            g, iron,
            d * .93, 2.34, 0,
            2.29, .16, 3.35
        ).rotation.z = -d * .56;

        box(
            g, snow,
            d * .97, 2.47, 0,
            2.34, .16, 3.38
        ).rotation.z = -d * .56;

        box(
            g, amber,
            d * .96, 1, 1.37,
            .68, .8, .04
        );

        box(
            g, wood,
            d * .96, 1, 1.4,
            .06, .8, .04
        );

        box(
            g, wood,
            d * .96, 1, 1.4,
            .68, .06, .04
        );

        halo(
            lights,
            x + d * .96,
            1,
            z + 1.85,
            3.3,
            0xff9933,
            .45
        );

        for (let i = 0; i < 9; i++) {

            ball(
                g,
                warm,
                d * i * .163,
                2.8 - i * .1,
                1.68,
                .038
            );
        }
    }

    box(
        g, wood,
        0, .63, 1.36,
        .72, 1.28, .11
    );

    box(
        g, bronze,
        .93, 2.72, -.42,
        .32, 1.23, .34
    );

    box(
        g, snow,
        .93, 3.35, -.42,
        .4, .1, .42
    );

    ball(
        g,
        warm,
        0,
        2.18,
        1.37,
        .19
    );
}

for (let i = -5; i <= 5; i++) {

    cabin(
        i * 4.5,
        -16 - rnd() * 4
    );
}

const forest = new T.MeshLambertMaterial({

    vertexColors: true,

    side: T.DoubleSide
});

function pine(x, z, h) {

    const g = group(park, x, 0, z);

    g.scale.setScalar(h);

    box(
        g, wood,
        0, .2, 0,
        .042, .4, .042
    );

    const pos = [];
    const color = [];

    function facet(a, b, c, k) {

        pos.push(...a, ...b, ...c);

        const m = new T.Color(k);

        color.push(

            m.r * .64,
            m.g * .64,
            m.b * .64,

            m.r,
            m.g,
            m.b,

            m.r * .87,
            m.g * .87,
            m.b * .87
        );
    }

    for (let j = 0; j < 14; j++) {

        const y = .125 + .061 * j;

        const r =
            (1 - j / 15) * .185 + .015;

        for (let k = 0; k < 14; k++) {

            const a =
                k * TAU / 14 +
                j * 1.61;

            const L =
                r * (.72 + .36 * rnd());

            const tip = [

                L * cos(a),

                y - .03 + rnd() * .033,

                L * sin(a)
            ];

            const A = [

                .67 * L * cos(a - .49),

                y,

                .67 * L * sin(a - .49)
            ];

            const B = [

                .67 * L * cos(a + .49),

                y,

                .67 * L * sin(a + .49)
            ];

            const top = [
                0, y + .13, 0
            ];

            facet(A, top, tip, 0x0e332f);

            facet(tip, top, B, 0x19463e);

            if (rnd() < .72) {

                const t = [

                    tip[0] * .84,

                    tip[1] + .034,

                    tip[2] * .84
                ];

                facet(
                    [A[0], y + .035, A[2]],
                    top,
                    t,
                    0x9eb4cd
                );

                facet(
                    t,
                    top,
                    [B[0], y + .04, B[2]],
                    0x788fa8
                );
            }
        }
    }

    const geo = new T.BufferGeometry();

    geo.setAttribute(
        "position",
        new T.Float32BufferAttribute(pos, 3)
    );

    geo.setAttribute(
        "color",
        new T.Float32BufferAttribute(color, 3)
    );

    geo.computeVertexNormals();

    mesh(g, geo, forest);
}

for (const d of [-1, 1]) {

    for (let i = 0; i < 10; i++) {

        pine(
            d * (5.9 + rnd() * 11),
            -6.7 + rnd() * 6,
            3 + rnd() * 3.6
        );
    }

    for (let i = 0; i < 7; i++) {

        pine(
            d * (1 + rnd() * 18),
            -15.4,
            1.5 + rnd() * 2.1
        );
    }
}

function bench(x, z, d) {

    const g = group(park, x, 0, z);

    g.rotation.y = -d * .48;

    for (const s of [-1, 1]) {

        for (const k of [-1, 1]) {

            box(
                g, iron,
                s * .83, .27, k * .23,
                .075, .54, .075
            );
        }

        box(
            g, iron,
            s * .83, .79, -.28,
            .064, .72, .07
        );
    }

    for (let i = 0; i < 3; i++) {

        box(
            g, wood,
            0, .53, i * .19 - .19,
            2.12, .085, .18
        );

        box(
            g, wood,
            0, .73 + i * .165, -.29,
            2.12, .136, .07
        );
    }

    box(
        g, snow,
        0, 1.15, -.29,
        2.16, .074, .12
    );

    box(
        g, snow,
        0, .59, 0,
        2.1, .065, .57
    );

    shadow(park, x, z, 4, 2);
}

function lantern(x, z) {

    const g = group(park, x, 0, z);

    rod(
        g,
        iron,
        new V(),
        new V(0, 2.62, 0),
        .077,
        .047
    );

    const parts = [

        [.06, .24, .12],

        [.18, .19, .14],

        [.36, .105, .25],

        [2.54, .145, .1],

        [2.64, .245, .085],

        [3.23, .345, .07]
    ];

    for (const [y, r, h] of parts) {

        mesh(
            g,

            new T.CylinderGeometry(
                r * .87,
                r,
                h,
                12
            ),

            bronze,

            0, y, 0
        );

        mesh(
            g,

            new T.TorusGeometry(
                r, .012, 5, 16
            ),

            gold,

            0, y - h * .49, 0

        ).rotation.x = PI / 2;
    }

    mesh(
        g,

        new T.CylinderGeometry(
            .28, .185, .53, 6
        ),

        warm,

        0, 2.935, 0
    );

    for (let i = 0; i < 6; i++) {

        const a = i * PI / 3;

        rod(

            g,

            iron,

            new V(
                .19 * sin(a),
                2.66,
                .19 * cos(a)
            ),

            new V(
                .29 * sin(a),
                3.23,
                .29 * cos(a)
            ),

            .017
        );
    }

    mesh(
        g,
        new T.ConeGeometry(.39, .31, 6),
        iron,
        0, 3.4, 0
    );

    mesh(
        g,
        new T.ConeGeometry(.365, .27, 6),
        snow,
        0, 3.46, 0
    );

    ball(g, gold, 0, 3.63, 0, .061);

    for (let j = 0; j < 40; j++) {

        const a = j * TAU / 40;

        ball(
            g,
            j % 7 ? 0x17402e : 0xac1823,
            .223 * cos(a),
            2.23 + .223 * sin(a),
            .1,
            .047 + rnd() * .039
        );
    }

    for (const d of [-1, 1]) {

        box(
            g, 0x951421,
            .07 * d, 1.94, .18,
            .1, .24, .05
        ).rotation.z = d * .37;
    }

    halo(
        lights,
        x, 2.98, z + .32,
        2.75,
        0xffa445,
        .75
    );

    halo(
        lights,
        x, 2.98, z + .32,
        1.04,
        0xffdc99,
        .65
    );

    const pool = mesh(

        park,

        new T.PlaneGeometry(4, 4),

        new T.MeshBasicMaterial({

            map: glowMap,

            color: 0xffca77,

            transparent: true,

            depthWrite: false,

            blending: T.AdditiveBlending
        }),

        x,
        .018,
        z
    );

    pool.rotation.x = -PI / 2;

    shadow(park, x, z, .9, 1.2);
}

for (const d of [-1, 1]) {

    bench(3.64 * d, -.77, d);

    lantern(2.41 * d, -3.78);

    lantern(5.18 * d, 1.16);
}

function combine(parent) {

    parent.updateWorldMatrix(true, true);

    const inv =
        parent.matrixWorld.clone().invert();

    const sets = new Map();

    parent.traverse(obj => {

        if (!obj.isMesh) return;

        const g = obj.geometry.clone();

        g.applyMatrix4(

            new T.Matrix4().multiplyMatrices(
                inv,
                obj.matrixWorld
            )
        );

        const m = obj.material;

        if (!sets.has(m)) {
            sets.set(m, []);
        }

        sets.get(m).push(g);
    });

    parent.clear();

    for (const [m, parts] of sets) {

        const result = mergeGeometries(

            parts.map(g =>
                g.index
                    ? g.toNonIndexed()
                    : g
            )
        );

        if (result) {
            mesh(parent, result, m);
        }
    }
}

combine(park);

const strings = group(world);

function wire(left, right, y, z, drop) {

    const path = [];

    for (let i = 0; i <= 76; i++) {

        const u = i / 76;

        const x =
            left + (right - left) * u;

        const v =
            y - drop * sin(PI * u);

        path.push(new V(x, v, z));

        if (i % 2 === 0) {

            const len =
                .07 + rnd() * .14;

            box(
                strings, iron,
                x, v - len / 2, z,
                .014, len, .014
            );

            ball(
                strings,
                i % 4 ? amber : warm,
                x, v - len, z,
                .046
            );

            halo(
                lights,
                x, v - len, z + .05,
                .53,
                0xffb34b,
                .54
            );
        }
    }

    tube(strings, iron, path, .014);
}

for (const sign of [-1, 1]) {

    wire(
        0,
        sign * 11,
        8.68,
        -4.6,
        1.22
    );
}

combine(strings);

const trunk = rod(

    tree,

    wood,

    new V(),

    new V(0, 5.45, 0),

    .215,
    .025,
    16
);

const baseShadow = shadow(
    tree,
    0, 0,
    6, 4
);

const levels = [];

for (let j = 0; j < 15; j++) {

    const f = j / 14;

    const R = 1.95 - 1.69 * f;

    const H = 1.19 + f * 4.03;

    const skeleton = group(tree, 0, H, 0);

    const leaves = group(tree, 0, H, 0);

    const verts = [];
    const colors = [];

    function tri(a, b, c, col) {

        verts.push(
            ...a.toArray(),
            ...b.toArray(),
            ...c.toArray()
        );

        colors.push(

            col.r * .56,
            col.g * .56,
            col.b * .56,

            col.r,
            col.g,
            col.b,

            col.r * .91,
            col.g * .91,
            col.b * .91
        );
    }

    for (let k = 0; k < 19; k++) {

        const angle =
            k / 19 * TAU +
            j * 2.396;

        const dir = new V(
            cos(angle),
            0,
            sin(angle)
        );

        const side = new V(
            -dir.z,
            0,
            dir.x
        );

        const end = dir.clone().multiplyScalar(
            R * (.88 + .14 * rnd())
        );

        end.y = -.18 - .22 * rnd();

        rod(
            skeleton,
            wood,
            new V(),
            end,
            .045,
            .009,
            5
        );

        for (let n = 0; n < 10; n++) {

            const v = (n + .8) / 10;

            const stem =
                end.clone().multiplyScalar(v);

            const width =
                (.17 + .27 * (1 - v)) *
                (1 - .57 * f);

            for (const d of [-1, 1]) {

                const tip = stem.clone()

                    .addScaledVector(
                        side,
                        d * width
                    )

                    .addScaledVector(
                        dir,
                        width * .72
                    );

                tip.y += .16 + rnd() * .24;

                const col = new T.Color().setHSL(

                    .395 + rnd() * .046,

                    .48 + rnd() * .33,

                    .115 + .115 * rnd() + v * .048
                );

                const left = tip.clone()
                    .addScaledVector(side, -.095);

                const right = tip.clone()
                    .addScaledVector(side, .095);

                tri(stem, left, right, col);

                for (let l = 0; l < 4; l++) {

                    const at = stem.clone()
                        .lerp(tip, l * .20);

                    const point = at.clone()

                        .addScaledVector(
                            side,
                            (l % 2 ? 1 : -1) * .124
                        )

                        .addScaledVector(
                            dir,
                            .127
                        );

                    point.y +=
                        .07 + rnd() * .104;

                    tri(

                        at,

                        at.clone()
                            .addScaledVector(
                                side,
                                .054
                            ),

                        point,

                        col
                    );
                }

                if (n > 6 && rnd() < .13) {

                    tri(

                        tip,

                        left,

                        stem.clone()
                            .lerp(tip, .55)
                            .add(new V(0, .074, 0)),

                        new T.Color(0xb0cdda)
                    );
                }
            }
        }
    }

    combine(skeleton);

    const geo = new T.BufferGeometry();

    geo.setAttribute(
        "position",
        new T.Float32BufferAttribute(verts, 3)
    );

    geo.setAttribute(
        "color",
        new T.Float32BufferAttribute(colors, 3)
    );

    geo.computeVertexNormals();

    mesh(

        leaves,

        geo,

        new T.MeshLambertMaterial({

            side: T.DoubleSide,

            vertexColors: true
        })
    );

    levels.push({
        skeleton,
        leaves,
        f
    });
}

const red = mat(0xd41629, .37, .17);

const pearl = mat(0xffefd2, .29, .2);

function star3(p, r, m) {

    const outline = new T.Shape();

    for (let i = 0; i < 10; i++) {

        const a = i * PI / 5;

        const l =
            (i % 2 ? .445 : 1) * r;

        outline[
            i ? "lineTo" : "moveTo"
        ](
            sin(a) * l,
            cos(a) * l
        );
    }

    outline.closePath();

    return mesh(

        p,

        new T.ExtrudeGeometry(

            outline,

            {
                depth: r * .14,

                bevelThickness: r * .084,

                bevelSize: r * .065,

                bevelSegments: 2
            }
        ),

        m
    );
}

const crown = group(
    tree,
    0,
    5.63,
    0
);

star3(crown, .369, gold);

star3(
    crown,
    .273,
    warm
).position.z = .105;

const glimmer = halo(
    crown,
    0, 0, .16,
    1.78,
    0xffc65a,
    .92
);

const garlands = [];

for (let j = 0; j < 9; j++) {

    const ring = group(tree);

    const f = j / 9;

    const path = [];

    for (let k = 0; k <= 64; k++) {

        const a =
            k * TAU / 64 + j * .52;

        const q = f + k / 576;

        const r = 2.055 - 1.78 * q;

        const y =
            1.12 +
            4.18 * q -
            .118 * sin(5 * a);

        const x = r * cos(a);

        const z = r * sin(a);

        path.push(new V(x, y, z));

        if (k % 2 === 0) {

            ball(
                ring,
                k % 4 ? warm : amber,
                x, y, z,
                .036
            );

            if (
                sin(a) > -.25 &&
                k % 4 === 0
            ) {

                halo(
                    ring,
                    x, y, z + .045,
                    .42,
                    0xffad34,
                    .82
                );
            }
        }

        if (k % 8 === 3) {

            const size =
                .097 + rnd() * .048;

            const ornament = group(
                ring,
                x, y - .18, z
            );

            box(
                ornament,
                gold,
                0, .151, 0,
                .016, .13, .016
            );

            if ((j + k) % 5 === 0) {

                star3(
                    ornament,
                    size * 1.2,
                    gold
                );

            } else if ((j + k) % 7 === 0) {

                mesh(
                    ornament,

                    new T.CylinderGeometry(
                        .052,
                        .103,
                        .145,
                        12
                    ),

                    gold
                );

                ball(
                    ornament,
                    bronze,
                    0, -.082, 0,
                    .037
                );

            } else {

                ball(

                    ornament,

                    [
                        red,
                        gold,
                        pearl,
                        red
                    ][
                        (j + Math.floor(k / 8)) % 4
                    ],

                    0, 0, 0,

                    size
                );

                box(
                    ornament,
                    gold,
                    0, size, 0,
                    .07, .05, .07
                );

                ball(
                    ornament,
                    warm,
                    -size * .37,
                    size * .43,
                    size * .828,
                    .014
                );
            }
        }
    }

    tube(
        ring,
        gold,
        path,
        .012,
        100
    );

    const glows = ring.children.filter(
        v => v.isSprite
    );

    combine(ring);

    for (const v of glows) {
        ring.add(v);
    }

    garlands.push(ring);
}

const seedOrb = group(world);

ball(
    seedOrb,
    warm,
    0, 0, 0,
    .086
).scale.y = .151;

halo(
    seedOrb,
    0, 0, .08,
    1.45,
    0xffae28,
    1
);

const wave = mesh(

    world,

    new T.RingGeometry(
        .96, 1, 92
    ),

    new T.MeshBasicMaterial({

        color: 0xffd365,

        transparent: true,

        side: T.DoubleSide
    })
);

wave.rotation.x = -PI / 2;

wave.position.y = .026;

const trail = Array.from(

    { length: 28 },

    () => ball(
        world,
        warm,
        0, 0, 0,
        .02
    )
);

function seedPosition(q) {

    if (q <= .19) {

        const u = sat(q / .19);

        return new V(

            .87 * sin(u * TAU) * (1 - u),

            7.25 * (1 - u * u) + .09,

            .24 + .56 * (1 - u)
        );
    }

    if (q < .776) {

        return new V(0, .1, 0);

    }

    const u = sat((q - .776) / .19);

    const a = u * TAU * 4.5;

    const r = 2.22 - 2 * u;

    return new V(

        r * cos(a),

        .72 + u * 4.91,

        r * sin(a) + .36
    );
}

function grow(p) {

    const height = smooth(
        (p - .214) / .175
    );

    trunk.visible = height > 0;

    trunk.scale.y = height;

    trunk.position.y = height * 2.725;

    baseShadow.visible = height > 0;

    for (const {
        skeleton,
        leaves,
        f
    } of levels) {

        const b = smooth(
            (p - .39 - .112 * f) / .084
        );

        const l = smooth(
            (p - .589 - .11 * f) / .076
        );

        skeleton.visible = b > 0;

        skeleton.scale.setScalar(b);

        leaves.visible = l > 0;

        leaves.scale.setScalar(l);
    }

    garlands.forEach((ring, i) => {

        ring.visible =
            p > .785 + .0198 * i;

    });

    crown.visible = p > .95;

    crown.scale.setScalar(
        smooth((p - .95) / .042)
    );

    const active =
        p > 0 &&
        (
            p < .229 ||
            (p > .776 && p < .978)
        );

    seedOrb.visible = active;

    const pos = seedPosition(p);

    pos.x *= tree.scale.x;

    seedOrb.position.copy(pos);

    magicLight.position.copy(pos);

    magicLight.intensity =
        active ? 8 : 0;

    trail.forEach((v, i) => {

        const q = p - i * .00085;

        v.visible =
            active &&
            q > 0 &&
            (q < .19 || q > .776);

        if (v.visible) {

            v.position.copy(
                seedPosition(q)
            );

            v.position.x *= tree.scale.x;

            v.scale.setScalar(
                .033 * (1 - i / 29)
            );
        }
    });

    const u = sat(
        (p - .19) / .06
    );

    wave.visible =
        u > 0 && u < 1;

    wave.scale.setScalar(2.7 * u);

    wave.material.opacity = 1 - u;
}

const gifts = [];

function gift(index, color) {

    const root = group(world);

    const lid = group(
        root,
        0, .277, 0
    );

    const paint = mat(
        color,
        .18,
        .31
    );

    const piece = (
        p,
        m,
        x,
        y,
        z,
        w,
        h,
        d
    ) => mesh(

        p,

        new RoundedBoxGeometry(
            w,
            h,
            d,
            2,
            .018
        ),

        m,

        x, y, z
    );

    piece(
        root,
        paint,
        0, -.29, 0,
        .86, .08, .82
    );

    for (const sign of [-1, 1]) {

        piece(
            root, paint,
            0, -.01, .386 * sign,
            .86, .58, .054
        );

        piece(
            root, paint,
            .402 * sign, -.01, 0,
            .054, .58, .76
        );

        piece(
            root, gold,
            0, -.01, .418 * sign,
            .132, .6, .014
        );

        piece(
            root, gold,
            .436 * sign, -.01, 0,
            .014, .6, .132
        );
    }

    piece(
        lid, paint,
        0, 0, 0,
        .92, .18, .89
    );

    piece(
        lid, gold,
        0, .003, 0,
        .144, .19, .9
    );

    piece(
        lid, gold,
        0, .005, 0,
        .928, .194, .14
    );

    for (const d of [-1, 1]) {

        const path = [

            new V(0, .15, 0),

            new V(.24 * d, .34, .03),

            new V(.305 * d, .205, .05),

            new V(0, .15, 0)
        ];

        for (let k = -2; k <= 2; k++) {

            tube(

                lid,

                gold,

                path.map(v => new V(
                    v.x,
                    v.y,
                    v.z + k * .019
                )),

                .017,

                20
            );
        }

        tube(

            lid,

            gold,

            [
                new V(0, .14, 0),

                new V(.16 * d, .12, .19),

                new V(.23 * d, .116, .4),

                new V(.27 * d, .016, .475)
            ],

            .032
        );
    }

    ball(
        lid, gold,
        0, .162, .024,
        .088
    );

    const plate = mesh(

        root,

        new T.CylinderGeometry(
            .135,
            .135,
            .027,
            32
        ),

        gold,

        0, -.02, .439
    );

    plate.rotation.x = PI / 2;

    for (let i = 0; i <= index; i++) {

        box(
            root,
            bronze,
            (i - index / 2) * .052,
            -.02,
            .456,
            .022,
            .12,
            .014
        );
    }

    combine(lid);

    const light = halo(
        root,
        0, .32, 0,
        1.65,
        0xffcd61,
        1
    );

    const shade = shadow(
        world,
        0,
        0,
        2.9,
        2.5
    );

    gifts.push({
        root,
        lid,
        light,
        shade
    });
}

gift(0, 0xac112b);

gift(1, 0x006056);

gift(2, 0x283c86);

const snowCount = 1650;

const snowCoords = new Float32Array(
    snowCount * 3
);

for (let i = 0; i < snowCount; i++) {

    snowCoords.set([

        (rnd() - .5) * 26,

        rnd() * 14,

        9 - rnd() * 25

    ], i * 3);
}

const snowGeo = new T.BufferGeometry();

snowGeo.setAttribute(

    "position",

    new T.BufferAttribute(
        snowCoords,
        3
    )
);

const flakes = add(

    world,

    new T.Points(

        snowGeo,

        new T.PointsMaterial({

            map: glowMap,

            size: .172,

            transparent: true,

            depthWrite: false,

            opacity: .91
        })
    )
);

flakes.frustumCulled = false;

const hitButtons = [
    ...document.querySelectorAll(".hit")
];

let mouseX = 0;
let mouseY = 0;

let pan = 0;
let pitch = 0;

let flash = -10;

window.addEventListener("pointermove", e => {

    mouseX = e.clientX / innerWidth - .5;

    mouseY = e.clientY / innerHeight - .5;

});

function size() {

    const w = innerWidth;
    const h = innerHeight;

    renderer.setPixelRatio(

        Math.min(

            devicePixelRatio,

            1.55,

            (cpu ? 760 : 1400) /
            Math.max(w, h)
        )
    );

    renderer.setSize(w, h, false);

    cam.aspect = w / h;

    cam.fov = Math.max(

        46,

        2 *
        Math.atan(.175 / cam.aspect) *
        180 / PI
    );

    cam.updateProjectionMatrix();

    tree.scale.x =
        tree.scale.z =
        Math.min(1, cam.aspect * 1.51);
}

size();

function render(
    t,
    dt,
    p,
    mode,
    age,
    index
) {

    const seconds = t * .001;

    if (pending) {

        const ready = gl.clientWaitSync(
            pending,
            0,
            0
        );

        if (
            ready === gl.TIMEOUT_EXPIRED &&
            (
                mode !== "park" ||
                hitButtons[0].style.left
            )
        ) {
            return;
        }

        gl.deleteSync(pending);

        pending = null;
    }

    const flight =
        mode === "flight"
            ? 1 - smooth((age - 900) / 1750)
            : 0;

    const tilt =
        mode === "tilt"
            ? smooth(age / 2150)
            : mode === "show"
                ? 1
                : mode === "return"
                    ? 1 - smooth(age / 2150)
                    : 0;

    const opening =
        mode === "opening" ||
        mode === "reading";

    const lift =
        opening
            ? smooth(age / 1130)
            : 0;

    const open =
        opening
            ? smooth((age - 1100) / 740)
            : 0;

    pan += (mouseX - pan) * .047;

    pitch += (mouseY - pitch) * .047;

    const side =
        cam.aspect < .7 ? .24 : .84;

    const drift =
        mode === "park" ? pan * side : 0;

    cam.position.set(

        drift + flight * 2.8,

        1.98 +
        flight * 3.3 +
        (mode === "park" ? pitch * .18 : 0),

        10.1 + flight * 9
    );

    cam.lookAt(0, 2.31, 0);

    cam.rotateX(tilt * 1.19);

    cam.updateMatrixWorld();

    dome.position.copy(cam.position);

    skyMat.uniforms.clock.value = seconds;

    skyMat.uniforms.aspect.value = cam.aspect;

    grow(p);

    glimmer.material.opacity =
        .73 + .15 * sin(seconds * 1.45);

    const scale = Math.min(
        1.03,
        cam.aspect * 1.74
    );

    const reveal = smooth(
        (p - .961) / .039
    );

    const target = new V(

        0,
        0,
        -Math.max(2.65, 1.67 / cam.aspect)

    ).applyMatrix4(cam.matrixWorld);

    for (let i = 0; i < 3; i++) {

        const {
            root,
            lid,
            light,
            shade
        } = gifts[i];

        const selected =
            i === index && opening;

        const x =
            (i - 1) * 1.26 * scale;

        const z =
            i === 1 ? 2.52 : 2.04;

        root.position.set(
            x,
            .345 * scale,
            z
        );

        shade.position.set(
            x + .06,
            .02,
            z + .17
        );

        shade.visible =
            reveal > .05 &&
            (!selected || lift < .5);

        root.visible = reveal > .01;

        root.scale.setScalar(
            scale * reveal
        );

        root.rotation.y =
            -(i - 1) * .23;

        lid.position.y = .277;

        lid.rotation.z = 0;

        light.visible = false;

        if (selected) {

            root.position.lerp(
                target,
                lift
            );

            root.position.y +=
                sin(lift * PI) * .68;

            root.rotation.y =
                (1 - lift) *
                root.rotation.y +
                sin(lift * PI) * .7;

            root.scale.setScalar(
                scale + (1 - scale) * lift
            );

            lid.position.y += open * .98;

            lid.rotation.z = -open * .65;

            light.visible = open > .01;

            light.material.opacity = open;

            magicLight.position.copy(
                root.position
            );

            magicLight.position.y += .6;

            magicLight.intensity = open * 4;
        }

        if (mode === "park") {

            const pt = root.position
                .clone()
                .project(cam);

            const btn = hitButtons[i];

            btn.style.left =
                (pt.x + 1) * 50 + "%";

            btn.style.top =
                (1 - pt.y) * 50 + "%";

            btn.style.width =
                btn.style.height =

                Math.max(

                    44,

                    innerHeight *
                    .097 *
                    scale /

                    Math.tan(
                        cam.fov * PI / 360
                    ) * .66

                ) + "px";
        }
    }

    if (
        seconds - flash < 1.5 &&
        mode === "park"
    ) {

        const u =
            (seconds - flash) / 1.5;

        magicLight.position.set(

            1.45 * cos(u * 12),

            1 + u * 4.6,

            1.4
        );

        magicLight.intensity =
            9 * sin(u * PI);
    }

    for (let i = 0; i < snowCount; i++) {

        const j = i * 3;

        snowCoords[j] +=
            dt * .16 * cos(seconds + i);

        snowCoords[j + 1] -=
            dt * (.35 + i % 11 * .043);

        if (snowCoords[j + 1] < 0) {

            snowCoords[j + 1] += 14;

        }
    }

    snowGeo.attributes.position.needsUpdate = true;

    renderer.render(world, cam);

    if (cpu) {

        pending = gl.fenceSync(
            gl.SYNC_GPU_COMMANDS_COMPLETE,
            0
        );

        gl.flush();
    }
}

window.invierno = {

    render,

    size,

    touch() {

        flash = performance.now() / 1000;

    }
};