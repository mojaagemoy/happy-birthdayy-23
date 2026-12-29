"use strict";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;
const W = canvas.width,
  H = canvas.height;

const ui = Object.fromEntries(
  [
    "heartCount",
    "tip",
    "objective",
    "overlay",
    "overlayLabel",
    "overlayTitle",
    "overlayText",
    "startButton",
    "pauseButton",
    "action",
    "avatar",
    "chapter",
    "levelName",
    "mapLabel",
    "catCounter",
    "fedCount",
    "actionLabel",
    "missionIcon",
    "missionTotal",
    "endingConfetti",
  ].map((id) => [id, document.getElementById(id)]),
);
const pressed = new Set();
const touchPointers = new Map();
const spawn = { x: 65, y: 225 };
const player = { ...spawn, facing: "down", walk: 0 };
const heartPositions = [
  [78, 145],
  [204, 78],
  [270, 202],
  [397, 94],
  [426, 216],
];
const hearts = heartPositions.map(([x, y]) => ({ x, y, taken: false }));
const gate = { x: 438, y: 133 };
const cat = { x: 123, y: 200 };
const buildings = [
  {
    x: 30,
    y: 36,
    w: 89,
    h: 68,
    roof: "#cf8193",
    wall: "#f0d9c5",
    name: "BAKERY",
  },
  {
    x: 145,
    y: 26,
    w: 82,
    h: 43,
    roof: "#799fbd",
    wall: "#e9e4cc",
    name: "CAFE",
  },
  {
    x: 307,
    y: 27,
    w: 112,
    h: 51,
    roof: "#ab89b9",
    wall: "#e9cdd4",
    name: "STUDIO",
  },
];
const trees = [
  [16, 25],
  [131, 27],
  [253, 31],
  [284, 34],
  [452, 29],
  [464, 92],
  [24, 128],
  [160, 119],
  [253, 120],
  [297, 116],
  [17, 223],
  [161, 244],
  [321, 243],
  [455, 244],
];
const obstacles = [
  ...buildings.map((b) => ({ x: b.x + 2, y: b.y + 5, w: b.w - 4, h: b.h - 7 })),
  { x: 329, y: 162, w: 67, h: 39 },
  ...trees.map(([x, y]) => ({ x: x - 4, y: y - 4, w: 8, h: 8 })),
];
let mode = "title",
  level = 1,
  count = 0,
  actionTip = "",
  tipUntil = 0,
  last = 0;
const villageSpawn = { x: 40, y: 230 };
const villageGate = { x: 447, y: 220 };
const villageHouses = [
  {
    x: 28,
    y: 29,
    w: 103,
    h: 62,
    roof: "#dca0ae",
    wall: "#fff0d5",
    name: "CAT CAFE",
  },
  {
    x: 330,
    y: 30,
    w: 106,
    h: 60,
    roof: "#93aabe",
    wall: "#e7e4d6",
    name: "CAT HOME",
  },
];
const villageTrees = [
  [15, 21],
  [151, 31],
  [285, 28],
  [310, 50],
  [465, 32],
  [20, 126],
  [164, 147],
  [308, 140],
  [464, 151],
  [20, 250],
  [160, 250],
  [305, 250],
  [466, 250],
];
const villagePond = { x: 181, y: 105, w: 115, h: 52 };
const villageObstacles = [
  ...villageHouses.map((b) => ({
    x: b.x + 2,
    y: b.y + 5,
    w: b.w - 4,
    h: b.h - 7,
  })),
  villagePond,
  ...villageTrees.map(([x, y]) => ({ x: x - 4, y: y - 4, w: 8, h: 8 })),
];
const villageCats = [
  {
    name: "Oyen",
    x: 83,
    y: 118,
    fur: "#d9905e",
    accent: "#f0be84",
    fed: false,
  },
  {
    name: "Mochi",
    x: 163,
    y: 78,
    fur: "#eee6da",
    accent: "#fcf4ef",
    fed: false,
  },
  {
    name: "Luna",
    x: 333,
    y: 125,
    fur: "#535662",
    accent: "#86818b",
    fed: false,
  },
  {
    name: "Tofu",
    x: 111,
    y: 223,
    fur: "#e3cfb4",
    accent: "#b28b70",
    fed: false,
  },
  {
    name: "Milo",
    x: 356,
    y: 223,
    fur: "#909da8",
    accent: "#c1c8d0",
    fed: false,
  },
];
// ============================================================
// LEVEL DATA — change positions, names and goals here.
// ============================================================
const courtSpawn = { x: 65, y: 230 };
const courtGate = { x: 445, y: 220 };
const shootSpot = { x: 240, y: 169 };
const hoop = { x: 240, y: 68 };
const courtTrees = [
  [19, 24],
  [460, 24],
  [20, 145],
  [461, 146],
  [18, 251],
  [465, 251],
];
const courtObstacles = [
  { x: 74, y: 26, w: 37, h: 15 },
  { x: 369, y: 26, w: 37, h: 15 },
  ...courtTrees.map(([x, y]) => ({ x: x - 4, y: y - 4, w: 8, h: 8 })),
];
const shot = { state: "idle", start: 0, hit: false, from: null, scored: 0 };
const SHOT_PERIOD = 2800; // milliseconds per complete meter cycle
const SHOT_ZONE_START = 0.2;
const SHOT_ZONE_END = 0.8;

const scenerySpawn = { x: 50, y: 150 };
const sceneryGate = { x: 447, y: 225 };
const photoSpots = [
  { name: "Mountain sunrise", x: 185, y: 66, done: false },
  { name: "Little city overlook", x: 62, y: 110, done: false },
  { name: "Clouds on the horizon", x: 324, y: 89, done: false },
  { name: "A quiet beach", x: 164, y: 226, done: false },
  { name: "One more sunset", x: 388, y: 215, done: false },
];
const sceneryTrees = [
  [19, 35],
  [115, 31],
  [264, 50],
  [302, 40],
  [457, 45],
  [254, 190],
  [307, 212],
  [465, 252],
];
const sceneryObstacles = [
  { x: 0, y: 169, w: 118, h: 104 },
  { x: 0, y: 33, w: 36, h: 31 },
  ...sceneryTrees.map(([x, y]) => ({ x: x - 4, y: y - 4, w: 8, h: 8 })),
];

const gardenSpawn = { x: 47, y: 222 };
const memorySpots = [
  {
    name: "November 2020",
    message: "A random anonymous chat changed everything.",
    x: 102,
    y: 104,
    done: false,
  },
  {
    name: "02.02.2022",
    message: "From friends to my favorite person. ♡",
    x: 263,
    y: 171,
    done: false,
  },
];
const maulSpot = { x: 390, y: 111 };
const gardenTrees = [
  [20, 35],
  [152, 35],
  [298, 35],
  [463, 33],
  [17, 162],
  [151, 242],
  [324, 247],
  [462, 249],
];
const gardenObstacles = [
  { x: 175, y: 42, w: 81, h: 39 },
  ...gardenTrees.map(([x, y]) => ({ x: x - 4, y: y - 4, w: 8, h: 8 })),
];

// Cumulative hearts, so all 5 chapters add up to exactly 23.
const LEVELS = [
  {
    name: "The Little Town",
    label: "LITTLE TOWN",
    target: 5,
    spawn,
    gate,
    obstacles,
  },
  {
    name: "Cat Village",
    label: "CAT VILLAGE",
    target: 10,
    spawn: villageSpawn,
    gate: villageGate,
    obstacles: villageObstacles,
  },
  {
    name: "Basketball Court",
    label: "BASKETBALL COURT",
    target: 15,
    spawn: courtSpawn,
    gate: courtGate,
    obstacles: courtObstacles,
  },
  {
    name: "Chasing Sunsets",
    label: "CHASING SUNSETS",
    target: 20,
    spawn: scenerySpawn,
    gate: sceneryGate,
    obstacles: sceneryObstacles,
  },
  {
    name: "Somewhere With You",
    label: "SOMEWHERE WITH YOU",
    target: 23,
    spawn: gardenSpawn,
    gate: null,
    obstacles: gardenObstacles,
  },
];
const currentLevel = () => LEVELS[level - 1];
const fedCats = () => villageCats.filter((c) => c.fed).length;
const photographed = () => photoSpots.filter((c) => c.done).length;
const remembered = () => memorySpots.filter((c) => c.done).length;
const target = () => currentLevel().target;
const activeGate = () => currentLevel().gate;
let flashUntil = 0;
const particles = [];
const keys = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  a: "left",
  s: "down",
  d: "right",
};
const colors = {
  grass: "#8dbb8a",
  grass2: "#86b285",
  grass3: "#9ac494",
  path: "#e9d1ae",
  pathEdge: "#c5ad8c",
  dark: "#233c4f",
};
function px(x, y, w, h, color, c = ctx) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
function box(x, y, w, h, fill, stroke = "#3d5c60") {
  px(x, y, w, h, stroke);
  px(x + 1, y + 1, w - 2, h - 2, fill);
}
function text(s, x, y, color = "#344754", size = 8, align = "center") {
  ctx.font = "bold " + size + "px monospace";
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}
function heart(x, y, col = "#ee779a", c = ctx) {
  const shape = [
    "0110110",
    "1111111",
    "1111111",
    "0111110",
    "0011100",
    "0001000",
  ];
  shape.forEach((row, j) =>
    [...row].forEach((v, i) => {
      if (v === "1") px(x + i * 2, y + j * 2, 2, 2, col, c);
    }),
  );
}
// Hand-drawn 3×5 pixel digits (not a font), so the jersey number
// stays readable even while the canvas is scaled down.
const digits = {
  6: ["011", "100", "111", "101", "111"],
  9: ["111", "101", "111", "001", "110"],
};
function number69(c, x, y, color) {
  ["6", "9"].forEach((n, i) =>
    digits[n].forEach((row, j) =>
      [...row].forEach((v, k) => {
        if (v === "1") px(x + i * 4 + k, y + j, 1, 1, color, c);
      }),
    ),
  );
}

function character(c, x, y, kind, dir = "down", walking = 0, scale = 1) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(scale, scale);
  px(-10, 1, 20, 3, "#52785b66", c);
  const bob = walking ? Math.round(Math.sin(walking)) : 0;
  c.translate(0, bob);

  if (kind === "reza") {
    const skin = "#ffe3cb",
      shadowSkin = "#e4ad91";
    const black = "#1f222a",
      mid = "#292d36",
      gold = "#e8b95f",
      light = "#ffe0a1";
    const stride = walking ? Math.round(Math.sin(walking) * 2) : 0;
    // Short, gold-edged basketball shorts. The right leg is numbered 69.
    px(-9, -13, 18, 2, gold, c);
    px(-9, -11, 8, 8, black, c);
    px(1, -11, 8, 8, mid, c);
    px(-9, -11, 1, 8, gold, c);
    px(8, -11, 1, 8, gold, c);
    px(-8, -4, 6, 1, gold, c);
    px(1, -4, 7, 1, gold, c);
    number69(c, 1, -10, light);
    // Legs and black basketball sneakers with a gold heel.
    px(-7, -3, 4, 3 + Math.max(0, stride), skin, c);
    px(3, -3, 4, 3 + Math.max(0, -stride), skin, c);
    px(-8, Math.max(0, stride), 6, 3, black, c);
    px(2, Math.max(0, -stride), 6, 3, black, c);
    px(-8, Math.max(0, stride) + 2, 6, 1, gold, c);
    px(2, Math.max(0, -stride) + 2, 6, 1, gold, c);
    // Sleeveless black jersey with neckline and gold piping.
    px(-9, -27, 18, 14, black, c);
    px(-7, -26, 14, 12, mid, c);
    px(-9, -26, 2, 13, gold, c);
    px(7, -26, 2, 13, gold, c);
    px(-4, -27, 8, 2, gold, c);
    px(-2, -26, 4, 2, skin, c);
    px(-8, -14, 16, 1, gold, c);
    px(-12, -25, 4, 10, skin, c);
    px(8, -25, 4, 10, skin, c);
    px(-12, -16, 4, 1, shadowSkin, c);
    px(8, -16, 4, 1, shadowSkin, c);
    number69(c, -3, -23, light);
    // Head and individual curls.
    px(-8, -40, 16, 14, "#332c32", c);
    px(-9, -36, 18, 6, "#332c32", c);
    px(-7, -34, 14, 9, skin, c);
    px(-7, -26, 14, 2, shadowSkin, c);
    for (const [a, b] of [
      [-8, -41],
      [-3, -42],
      [2, -41],
      [6, -39],
      [-9, -37],
      [-5, -39],
      [0, -40],
      [4, -37],
    ]) {
      px(a, b, 5, 4, "#3c333a", c);
      px(a + 1, b, 3, 1, "#55424a", c);
    }
    if (dir === "up") px(-7, -35, 14, 10, "#332c32", c);
    else {
      const shift = dir === "left" ? -1 : dir === "right" ? 1 : 0;
      px(-4 + shift, -31, 2, 2, "#37333a", c);
      px(3 + shift, -31, 2, 2, "#37333a", c);
      px(-1 + shift, -27, 3, 1, "#b77d7c", c);
    }
  } else {
    const skin = "#edc5a6";
    px(-5, -7, 4, 6, "#252837", c);
    px(1, -7, 4, 6, "#252837", c);
    px(-5, -1, 4, 2, "#f6ebdc", c);
    px(1, -1, 4, 2, "#f6ebdc", c);
    px(-7, -18, 14, 12, "#ead9bd", c);
    px(-9, -17, 4, 10, "#ead9bd", c);
    px(5, -17, 4, 10, "#ead9bd", c);
    px(-8, -32, 16, 18, "#252837", c);
    px(-9, -28, 18, 14, "#252837", c);
    if (dir !== "up") {
      px(-5, -26, 10, 9, skin, c);
      px(-4, -23, 2, 2, "#37333a", c);
      px(2, -23, 2, 2, "#37333a", c);
      px(-1, -19, 2, 1, "#b77d7c", c);
    }
    px(-8, -17, 16, 5, "#252837", c);
  }
  c.restore();
}
function road(x, y, w, h) {
  px(x - 2, y - 2, w + 4, h + 4, colors.pathEdge);
  px(x, y, w, h, colors.path);
  for (let i = x + 6; i < x + w - 2; i += 12)
    for (let j = y + 7; j < y + h - 2; j += 13) px(i, j, 2, 1, "#c9ae8d");
}
function tree(x, y, index) {
  const palette = [
    ["#4f8069", "#6d9d72", "#a6c587"],
    ["#608b6d", "#86ad77", "#c2d59b"],
    ["#477963", "#61936c", "#90bd85"],
  ][index % 3];
  px(x - 10, y + 5, 22, 4, "#6a9578");
  px(x - 2, y - 1, 4, 10, "#997451");
  px(x - 1, y + 3, 1, 5, "#c19571");
  px(x - 11, y - 14, 22, 15, palette[0]);
  px(x - 8, y - 20, 16, 20, palette[0]);
  px(x - 5, y - 23, 10, 23, palette[0]);
  px(x - 9, y - 14, 18, 12, palette[1]);
  px(x - 6, y - 19, 13, 15, palette[1]);
  px(x - 4, y - 21, 8, 5, palette[1]);
  for (const [i, j] of [
    [-5, -17],
    [1, -13],
    [-7, -7],
    [5, -6],
    [-1, -19],
  ])
    px(x + i, y + j, 3, 2, palette[2]);
}
function house(b) {
  const { x, y, w, h } = b;
  px(x + 5, y + 5, w, h, "#5e8a72");
  box(x, y + 15, w, h - 15, b.wall, "#8c7771");
  px(x - 3, y + 8, w + 6, 17, b.roof);
  px(x + 1, y + 3, w - 2, 7, b.roof);
  px(x + 4, y, w - 8, 4, b.roof);
  px(x - 3, y + 23, w + 6, 3, "#655968");
  px(x + 5, y + 26, w - 10, 2, "#ffffff48");
  for (let j = y + 7; j < y + 23; j += 4) {
    px(x, j, w, 1, "#ffffff20");
    for (let i = x + ((j - y) % 8); i < x + w - 3; i += 9)
      px(i, j, 1, 3, "#3e345018");
  }
  const wy = y + h - 23;
  for (const wx of [x + 9, x + w - 26]) {
    px(wx - 2, wy - 2, 21, 16, "#d7c0b2");
    box(wx, wy, 17, 13, "#a9d0db", "#6d8c99");
    px(wx + 8, wy + 1, 1, 11, "#e8f2eb");
    px(wx + 1, wy + 6, 15, 1, "#e8f2eb");
    px(wx - 1, wy + 13, 19, 2, "#f4e3ca");
  }
  box(x + w / 2 - 7, y + h - 19, 14, 19, "#a97b69", "#705e62");
  px(x + w / 2 - 4, y + h - 16, 8, 7, "#d8bda9");
  px(x + w / 2 + 3, y + h - 9, 2, 2, "#f4d5ac");
  px(x + w / 2 - 10, y + h, 20, 3, "#cbb397");
  px(x + w / 2 - 12, y + 17, 24, 9, "#6b5b68");
  text(b.name, x + w / 2, y + 24, "#fff5e9", 6);
}
function flowerBed(x, y, w) {
  box(x, y, w, 10, "#ac8d70", "#876e60");
  for (let i = 4; i < w - 3; i += 7) {
    px(x + i, y + 4, 1, 4, "#53886c");
    px(x + i - 1, y + 2, 3, 3, i % 2 ? "#ef9eba" : "#ffe1a5");
  }
}
function lamp(x, y) {
  px(x - 4, y + 1, 8, 2, "#739681");
  px(x - 1, y - 15, 2, 17, "#52636c");
  px(x - 4, y - 20, 8, 6, "#65717d");
  px(x - 3, y - 19, 6, 4, "#fff1ad");
}
function fence(x, y, w) {
  px(x, y + 3, w, 2, "#b99f80");
  px(x, y + 8, w, 2, "#b99f80");
  for (let i = 0; i < w; i += 10) {
    px(x + i, y, 3, 12, "#dfc9a9");
    px(x + i, y, 3, 1, "#f6e2bd");
  }
}
function drawTown(t = 0) {
  px(0, 0, W, H, colors.grass);
  for (let x = 0; x < W; x += 16)
    for (let y = 0; y < H; y += 16) {
      const hash = (x * 37 + y * 19) % 29;
      if (hash < 7) px(x, y, 16, 16, colors.grass2);
      else if (hash > 23) px(x, y, 16, 16, colors.grass3);
      if (hash % 3 === 0) {
        px(x + 6, y + 5, 1, 3, "#70a978");
        px(x + 9, y + 7, 2, 2, "#6eaa78");
        px(x + 2, y + 12, 2, 1, "#b2d19b");
      }
    }
  road(0, 151, 480, 25);
  road(235, 0, 24, 272);
  road(60, 103, 20, 50);
  road(176, 69, 20, 84);
  road(353, 78, 22, 74);
  road(54, 175, 22, 91);
  road(251, 218, 225, 20);
  // Waterfront pocket park.
  box(328, 161, 70, 42, "#7eb9cb", "#709990");
  px(331, 164, 64, 36, "#94ced8");
  for (let i = 0; i < 7; i++)
    px(
      334 + i * 8 + (Math.floor(t / 350) % 2),
      172 + (i % 3) * 9,
      6,
      1,
      "#e2e9d3",
    );
  px(342, 186, 6, 3, "#6cae8d");
  px(344, 185, 2, 2, "#f6c4d2");
  for (const [x, y] of [
    [97, 119],
    [207, 112],
    [283, 92],
    [415, 114],
    [94, 240],
    [199, 237],
    [303, 211],
    [411, 190],
    [26, 193],
    [143, 144],
  ]) {
    px(x, y, 2, 4, "#5e976d");
    px(x - 2, y - 2, 6, 3, "#f4abc0");
    px(x, y - 1, 2, 2, "#fff3af");
  }
  // Bench and town sign.
  box(282, 136, 21, 7, "#b78c69", "#785c51");
  px(285, 143, 2, 5, "#6d625a");
  px(298, 143, 2, 5, "#6d625a");
  px(gate.x - 13, gate.y - 18, 4, 27, "#a17965");
  px(gate.x + 13, gate.y - 18, 4, 27, "#a17965");
  px(gate.x - 15, gate.y - 22, 36, 7, "#e5baa0");
  text("NEXT", gate.x + 2, gate.y - 17, "#513e4e", 7);
  buildings.forEach(house);
  flowerBed(32, 108, 22);
  flowerBed(86, 108, 24);
  flowerBed(150, 73, 20);
  flowerBed(309, 82, 29);
  fence(17, 249, 35);
  fence(170, 248, 51);
  fence(403, 251, 36);
  lamp(97, 149);
  lamp(277, 149);
  lamp(412, 148);
  trees.forEach((p, i) => tree(...p, i));
  // Cat sprite.
  px(cat.x - 7, cat.y - 4, 13, 6, "#c68c65");
  px(cat.x - 10, cat.y - 8, 7, 8, "#edc293");
  px(cat.x - 10, cat.y - 10, 2, 4, "#c68c65");
  px(cat.x - 5, cat.y - 10, 2, 4, "#c68c65");
  px(cat.x - 9, cat.y - 6, 1, 1, "#3a3544");
  px(cat.x + 5, cat.y - 8, 2, 7, "#c68c65");
}
function drawVillageCat(c, t) {
  const x = c.x,
    y = c.y,
    bob = c.fed ? 0 : Math.round(Math.sin(t / 280 + x) * 1);
  px(x - 9, y + 1, 18, 3, "#75977c");
  px(x - 8, y - 6 + bob, 15, 7, c.fur);
  px(x - 12, y - 13 + bob, 11, 12, c.fur);
  px(x - 12, y - 16 + bob, 3, 5, c.fur);
  px(x - 4, y - 16 + bob, 3, 5, c.fur);
  px(x - 11, y - 15 + bob, 2, 3, "#e5a5ac");
  px(x - 4, y - 15 + bob, 2, 3, "#e5a5ac");
  px(x - 10, y - 10 + bob, 2, 2, "#263641");
  px(x - 5, y - 10 + bob, 2, 2, "#263641");
  px(x - 8, y - 7 + bob, 2, 1, "#d89aa4");
  px(x - 1, y - 4 + bob, 6, 2, c.accent);
  px(x + 5, y - 8 + bob, 3, 8, c.fur);
  px(x + 7, y - 11 + bob, 3, 4, c.fur);
  if (c.fed) {
    px(x - 9, y + 4, 13, 3, "#86b6c6");
    px(x - 7, y + 2, 9, 2, "#f5d49f");
    heart(x - 6, y - 29, "#e58aac");
  } else {
    px(x - 3, y - 27 + bob, 9, 9, "#f8ecd2");
    text("!", x + 1, y - 20 + bob, "#ac6d88", 8);
  }
}
function drawVillage(t) {
  px(0, 0, W, H, "#a1c7a0");
  for (let x = 0; x < W; x += 16)
    for (let y = 0; y < H; y += 16) {
      const hash = (x * 17 + y * 23) % 31;
      if (hash < 7) px(x, y, 16, 16, "#99bc96");
      else if (hash > 24) px(x, y, 16, 16, "#a8cfa5");
      if (hash % 5 === 0) {
        px(x + 6, y + 5, 1, 3, "#78a682");
        px(x + 10, y + 8, 2, 1, "#c9dbad");
      }
    }
  // Two little cottages, a fish pond, boardwalk and a picnic garden.
  road(0, 178, 480, 23);
  road(72, 91, 25, 87);
  road(375, 90, 24, 88);
  road(143, 36, 21, 142);
  road(44, 199, 23, 73);
  road(350, 199, 25, 73);
  box(178, 102, 121, 58, "#c7b8a2", "#759a96");
  px(182, 106, 113, 49, "#8ccad1");
  for (let i = 0; i < 12; i++)
    px(
      187 + i * 8 + (Math.floor(t / 450) % 2),
      113 + (i % 4) * 10,
      5,
      1,
      "#d8ebdd",
    );
  for (const [x, y] of [
    [194, 130],
    [280, 146],
    [240, 118],
  ]) {
    px(x, y, 8, 3, "#6aa58a");
    px(x + 2, y - 2, 4, 4, "#f3b9cc");
  }
  // Goldfish silhouettes bob in the water.
  for (const [x, y] of [
    [214, 143],
    [268, 129],
  ]) {
    let off = Math.round(Math.sin(t / 550 + x) * 4);
    px(x + off, y, 5, 2, "#f1ba7c");
    px(x + off - 2, y - 1, 2, 4, "#e99a71");
  }
  villageHouses.forEach(house);
  villageTrees.forEach((p, i) => tree(...p, i));
  flowerBed(35, 95, 25);
  flowerBed(107, 95, 20);
  flowerBed(331, 95, 30);
  flowerBed(410, 95, 26);
  fence(80, 251, 62);
  fence(192, 251, 64);
  lamp(56, 176);
  lamp(274, 176);
  lamp(414, 176);
  // Sitting cushions, play ball and scratching post.
  box(189, 213, 32, 17, "#ddbac9", "#b581a0");
  px(193, 216, 24, 2, "#f5dce0");
  px(206, 220, 3, 3, "#f1a4ba");
  box(241, 217, 27, 17, "#a9c0db", "#839fb9");
  px(245, 220, 19, 2, "#d4e3ed");
  px(294, 217, 14, 4, "#b99d7e");
  px(299, 204, 4, 14, "#d2b88e");
  px(296, 202, 10, 3, "#e1c9a6");
  px(298, 207, 6, 1, "#987e6a");
  px(142, 204, 5, 5, "#e7b0c3");
  px(145, 204, 1, 4, "#b87594");
  const g = villageGate;
  px(g.x - 13, g.y - 18, 4, 27, "#a17965");
  px(g.x + 13, g.y - 18, 4, 27, "#a17965");
  px(g.x - 15, g.y - 22, 36, 7, "#e5baa0");
  text("NEXT", g.x + 2, g.y - 17, "#513e4e", 7);
  villageCats.forEach((c) => drawVillageCat(c, t));
}
// ============================================================
// LEVEL 03 — BASKETBALL COURT
// ============================================================
function drawGate(g) {
  px(g.x - 13, g.y - 18, 4, 27, "#a17965");
  px(g.x + 13, g.y - 18, 4, 27, "#a17965");
  px(g.x - 15, g.y - 22, 36, 7, "#e5baa0");
  text("NEXT", g.x + 2, g.y - 17, "#513e4e", 7);
}
function ellipse(x, y, rx, ry, color) {
  for (let j = -ry; j <= ry; j++) {
    let n = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry))));
    px(x - n, y + j, n * 2 + 1, 1, color);
  }
}
function basketball(x, y) {
  ellipse(x, y, 6, 6, "#8d5844");
  ellipse(x, y, 5, 5, "#e0a166");
  px(x - 5, y, 11, 1, "#7d513d");
  px(x, y - 5, 1, 11, "#7d513d");
  px(x - 2, y - 3, 2, 1, "#ffe1a1");
}
function drawCourt(t) {
  px(0, 0, W, H, "#8fbaa0");
  for (let x = 0; x < W; x += 16)
    for (let y = 0; y < H; y += 16)
      if ((x * 17 + y * 23) % 29 < 7) px(x, y, 16, 16, "#a1c8aa");
  road(0, 221, 480, 25);
  road(226, 199, 27, 35);
  // Court: faded blue surface, gold lines and pink key.
  box(65, 18, 350, 193, "#91aec7", "#536f83");
  box(76, 29, 328, 171, "#91aec7", "#f4e5ca");
  px(78, 111, 324, 2, "#f4e5ca");
  ellipse(240, 113, 27, 22, "#f4e5ca");
  ellipse(240, 113, 25, 20, "#91aec7");
  box(202, 31, 76, 59, "#d6a4b6", "#f4e5ca");
  // Painted three-point arc made with stepped pixels.
  for (let x = -75; x <= 75; x++) {
    const yy = Math.round(Math.sqrt(Math.max(0, 1 - (x * x) / (75 * 75))) * 68);
    px(240 + x, 31 + yy, 2, 2, "#f3e8d4");
  }
  // Backboard and hoop.
  px(237, 38, 6, 29, "#647a8a");
  box(222, 35, 36, 20, "#e8f3e9", "#587284");
  box(234, 42, 12, 8, "#f5e3df", "#b98d8b");
  ellipse(240, 61, 10, 4, "#9e5e62");
  ellipse(240, 61, 7, 2, "#f3d4c6");
  for (let x = 233; x <= 247; x += 3) px(x, 65, 1, 6, "#f7e9e2");
  // Shooting spot and seats.
  ellipse(shootSpot.x, shootSpot.y, 16, 10, "#f5e3ad");
  ellipse(shootSpot.x, shootSpot.y, 14, 8, "#d49eae");
  text("SHOOT", shootSpot.x, shootSpot.y + 3, "#68475e", 7);
  for (const x of [74, 369]) {
    box(x, 26, 37, 15, "#c99e82", "#806e68");
    px(x + 2, 30, 33, 2, "#e4c9a9");
    px(x + 2, 36, 33, 2, "#e4c9a9");
  }
  courtTrees.forEach((p, i) => tree(...p, i));
  lamp(42, 213);
  lamp(433, 213);
  drawGate(courtGate);
  if (shot.state === "aim") {
    const meter = aimPosition(t);
    box(145, 182, 190, 13, "#293c53", "#f8efd8");
    px(148, 185, 184, 7, "#c68ca6");
    px(
      148 + Math.floor(184 * SHOT_ZONE_START),
      185,
      Math.floor(184 * (SHOT_ZONE_END - SHOT_ZONE_START)),
      7,
      "#a7d5a4",
    );
    px(148 + Math.round(meter * 181), 183, 3, 11, "#fff5d7");
    text("TAP A IN THE GREEN", 240, 178, "#22394e", 8);
  }
  if (shot.state === "flight") {
    const q = Math.min(1, Math.max(0, (t - shot.start) / 650));
    const endX = shot.hit ? hoop.x : hoop.x + 26;
    const x = shot.from.x + (endX - shot.from.x) * q;
    const y =
      shot.from.y -
      30 +
      (hoop.y - (shot.from.y - 30)) * q -
      Math.sin(q * Math.PI) * 52;
    basketball(x, y);
  } else if (shot.state === "idle")
    basketball(shootSpot.x + 17, shootSpot.y - 3);
}
function aimPosition(now) {
  const phase =
    ((((now - shot.start) % SHOT_PERIOD) + SHOT_PERIOD) % SHOT_PERIOD) /
    SHOT_PERIOD;
  return phase < 0.5 ? phase * 2 : 2 - phase * 2;
}
function shoot() {
  if (shot.state === "flight") return;
  if (shot.state === "idle") {
    if (distance(shootSpot.x, shootSpot.y) > 29) {
      notify("Pergi ke lingkaran SHOOT dahulu.");
      return;
    }
    shot.state = "aim";
    shot.start = performance.now();
    pressed.clear();
    notify("Tekan A lagi saat jarum berada di zona hijau.", 3000);
    return;
  }
  const now = performance.now(),
    p = aimPosition(now);
  shot.hit = p >= SHOT_ZONE_START && p <= SHOT_ZONE_END;
  shot.from = { x: player.x, y: player.y };
  shot.state = "flight";
  shot.start = now;
}
function settleShot(now) {
  if (shot.state !== "flight" || now - shot.start < 650) return;
  shot.state = "idle";
  if (shot.hit) {
    shot.scored++;
    count++;
    particles.push({ x: hoop.x, y: hoop.y, born: now });
    updateHud();
    notify(
      shot.scored === 5
        ? "Five baskets! Gerbang terbuka."
        : "Nice shot! +1 heart ♡",
      2000,
    );
  } else notify("Almost! Try again, birthday boy.", 1800);
}

// ============================================================
// LEVEL 04 — CHASING SUNSETS
// ============================================================
function mountain(x, y, w, h, base, light) {
  // Layered pixel terraces form a mountain without external images.
  for (let j = 0; j < h; j += 3) {
    let half = Math.max(2, Math.round(((w / 2) * (j + 4)) / h));
    px(x - half, y + j, half * 2, 3, base);
    if (j < h * 0.34) px(x - half, y + j, half * 2, 3, light);
    else if (j % 9 === 0)
      px(x - half + 2, y + j, Math.max(1, half - 3), 2, "#ffffff14");
  }
}
function cameraIcon(x, y, done) {
  if (done) {
    heart(x - 6, y - 17, "#e38aaf");
    return;
  }
  px(x - 10, y - 9, 20, 13, "#f9ead9");
  box(x - 8, y - 8, 16, 11, "#809ab2", "#455b73");
  px(x - 5, y - 10, 6, 3, "#455b73");
  ellipse(x, y - 2, 4, 4, "#415a70");
  ellipse(x, y - 2, 2, 2, "#d1e4e7");
}
function drawScenery(t) {
  px(0, 0, W, H, "#a1bb92");
  for (let x = 0; x < W; x += 16)
    for (let y = 0; y < H; y += 16)
      if ((x * 19 + y * 13) % 29 < 7) px(x, y, 16, 16, "#a9c69a");
  // Sunset sky strip and distant mountain skyline.
  px(0, 0, W, 48, "#e0a1ac");
  px(0, 0, W, 20, "#c699be");
  ellipse(402, 25, 22, 22, "#f6d19b");
  px(0, 36, W, 13, "#eab7ac");
  mountain(69, 7, 125, 56, "#8196aa", "#efe2de");
  mountain(142, 1, 133, 61, "#748999", "#e5e4dc");
  mountain(249, 5, 120, 59, "#8b96a7", "#efe2dc");
  mountain(315, 12, 113, 45, "#899ba6", "#f0e0d4");
  // Coast and shimmering water.
  px(0, 160, 148, 112, "#edcfa9");
  px(0, 169, 118, 103, "#77afc0");
  px(115, 169, 6, 103, "#d4e3d4");
  for (let i = 0; i < 14; i++) {
    let offset = Math.floor(t / 400) % 3;
    px(8 + ((i * 17) % 103) + offset, 175 + i * 6, 13, 1, "#c7e4e3");
  }
  for (const [x, y] of [
    [130, 195],
    [137, 237],
    [151, 256],
  ]) {
    px(x, y, 4, 2, "#d79b94");
    px(x + 1, y - 1, 2, 1, "#f9e5c5");
  }
  road(30, 133, 415, 22);
  road(169, 64, 24, 70);
  road(312, 93, 24, 42);
  road(152, 154, 24, 118);
  road(175, 222, 285, 20);
  sceneryTrees.forEach((p, i) => tree(...p, i));
  lamp(278, 132);
  lamp(420, 220);
  // Overlook railings and flowering meadows.
  fence(39, 93, 47);
  fence(346, 197, 73);
  flowerBed(207, 93, 29);
  flowerBed(211, 243, 28);
  for (const [x, y] of [
    [98, 120],
    [218, 118],
    [281, 171],
    [351, 118],
    [405, 164],
    [194, 194],
  ]) {
    px(x, y, 2, 5, "#659471");
    px(x - 2, y - 1, 6, 3, "#eeb3cb");
    px(x, y, 2, 1, "#f9e6ae");
  }
  photoSpots.forEach((p) => cameraIcon(p.x, p.y, p.done));
  drawGate(sceneryGate);
}

// ============================================================
// LEVEL 05 — SOMEWHERE WITH YOU
// ============================================================
function drawCake(c, x, y) {
  px(x - 18, y + 13, 36, 3, "#25334d", c);
  px(x - 18, y + 11, 36, 3, "#f6ead8", c);
  px(x - 14, y, 28, 11, "#db95b1", c);
  px(x - 14, y, 28, 3, "#fbe0e7", c);
  px(x - 9, y - 8, 18, 8, "#91b7d3", c);
  px(x - 9, y - 8, 18, 3, "#d8e5ea", c);
  for (let i = -10; i <= 10; i += 5) px(x + i, y + 6, 2, 2, "#ffe6d3", c);
  px(x - 4, y - 15, 2, 7, "#e8bb6b", c);
  px(x + 3, y - 15, 2, 7, "#e8bb6b", c);
  px(x - 4, y - 19, 2, 3, "#ffcf73", c);
  px(x + 3, y - 19, 2, 3, "#ffcf73", c);
}
function drawGarden(t) {
  px(0, 0, W, H, "#779b94");
  for (let x = 0; x < W; x += 16)
    for (let y = 0; y < H; y += 16)
      if ((x * 17 + y * 19) % 29 < 9) px(x, y, 16, 16, "#86aaa1");
  px(0, 0, W, 29, "#525b83");
  ellipse(429, 9, 10, 10, "#f9dbab");
  for (let i = 0; i < 21; i++) {
    const x = (13 + i * 71) % 470,
      y = (3 + i * 13) % 25;
    px(x, y, 1 + (i % 5 === 0 ? 1 : 0), 1, "#f7e6bf");
  }
  road(35, 215, 411, 22);
  road(91, 101, 24, 114);
  road(252, 170, 23, 45);
  road(378, 111, 24, 105);
  // A small fountain and two festive memory pedestals.
  box(175, 42, 81, 39, "#a4b8c8", "#6b8295");
  ellipse(215, 60, 32, 15, "#83b9d0");
  px(214, 44, 3, 17, "#d8eeeb");
  px(211, 54, 9, 2, "#d8eeeb");
  gardenTrees.forEach((p, i) => tree(...p, i));
  flowerBed(35, 242, 38);
  flowerBed(192, 245, 45);
  flowerBed(405, 242, 36);
  lamp(128, 215);
  lamp(309, 215);
  lamp(425, 111);
  for (const [x, y] of [
    [50, 95],
    [134, 117],
    [285, 155],
    [408, 140],
    [340, 200],
  ]) {
    px(x, y, 2, 4, "#a5c0a8");
    px(x - 2, y - 2, 6, 3, "#efb0c6");
  }
  memorySpots.forEach((m) => {
    box(m.x - 13, m.y - 6, 26, 12, "#e5c1cc", "#967b91");
    px(m.x - 8, m.y - 13, 16, 11, "#f9e9dd");
    px(m.x - 6, m.y - 11, 6, 1, "#c599ae");
    px(m.x - 6, m.y - 8, 12, 1, "#c599ae");
    if (m.done) heart(m.x - 6, m.y - 30, "#ef8bae");
    else text("♡", m.x, m.y - 19, "#fff1cf", 12);
  });
  // A picnic blanket, Maul, and the little birthday cake.
  box(358, 123, 59, 26, "#d79db6", "#b17f99");
  for (let x = 360; x < 415; x += 8) px(x, 125, 3, 22, "#efc3d0");
  drawCake(ctx, 410, 93);
  character(ctx, maulSpot.x, maulSpot.y, "maul", "down", 0);
  if (remembered() === 2)
    heart(
      maulSpot.x - 7,
      maulSpot.y - 48 + Math.round(Math.sin(t / 250) * 2),
      "#f4a4b9",
    );
}
function closestSpot(list, range = 26) {
  return list.reduce(
    (a, b) =>
      distance(b.x, b.y) < range &&
      (!a || distance(b.x, b.y) < distance(a.x, a.y))
        ? b
        : a,
    null,
  );
}
function nearbyCat() {
  return villageCats.reduce(
    (nearest, c) =>
      distance(c.x, c.y) < 24 &&
      (!nearest || distance(c.x, c.y) < distance(nearest.x, nearest.y))
        ? c
        : nearest,
    null,
  );
}
function distance(x, y) {
  return Math.hypot(player.x - x, player.y - y);
}
function collides(x, y) {
  if (x < 10 || x > W - 10 || y < 33 || y > H - 3) return true;
  return currentLevel().obstacles.some(
    (r) => x + 5 > r.x && x - 5 < r.x + r.w && y > r.y && y - 5 < r.y + r.h,
  );
}
function notify(s, duration = 1700) {
  actionTip = s;
  tipUntil = performance.now() + duration;
  ui.tip.textContent = s;
}
// ============================================================
// SHARED GAMEPLAY — HUD, movement, particles and level progression
// ============================================================
function updateHud() {
  ui.heartCount.textContent = count;
  ui.chapter.textContent = "LEVEL " + String(level).padStart(2, "0");
  ui.levelName.textContent = currentLevel().name;
  ui.mapLabel.textContent = currentLevel().label;
  ui.catCounter.hidden = level === 1;
  const progress = [
    0,
    fedCats(),
    shot.scored,
    photographed(),
    remembered() + (count === 23 ? 1 : 0),
  ][level - 1];
  ui.fedCount.textContent = progress;
  ui.missionIcon.textContent = ["", "🐾", "🏀", "📷", "♡"][level - 1];
  ui.missionTotal.textContent = level === 5 ? "/3" : "/5";
  if (level === 1)
    ui.objective.textContent =
      count === 5
        ? "gerbang sudah terbuka! lessgoww tekan A di dekat NEXT."
        : "Cari " + (5 - count) + " hati lagi, lalu pergi ke gerbang.";
  if (level === 2)
    ui.objective.textContent =
      fedCats() === 5
        ? "yuhuuw semua kucing kenyang! Pergi ke NEXT."
        : "Beri makan " +
          (5 - fedCats()) +
          " kucing lagi · Dekati lalu tekan A.";
  if (level === 3)
    ui.objective.textContent =
      shot.scored === 5
        ? "asooyyy semua tembakan berhasil! Pergi ke NEXT."
        : "Masukkan " +
          (5 - shot.scored) +
          " bola · A di SHOOT, lalu A lagi di zona hijau.";
  if (level === 4)
    ui.objective.textContent =
      photographed() === 5
        ? "yeeyey semua foto terkumpul! Pergi ke NEXT."
        : "Foto " +
          (5 - photographed()) +
          " pemandangan lagi · Dekati simbol kamera.";
  if (level === 5)
    ui.objective.textContent =
      remembered() === 2
        ? "temui Maul dan tekan A."
        : "buka dua kenangan, lalu temui Maul.";
}
function addHeart(x, y) {
  count++;
  particles.push({ x, y: y - 12, born: performance.now() });
  updateHud();
}
function update(dt) {
  const moving = !(level === 3 && shot.state !== "idle");
  const dx = moving
    ? (pressed.has("right") ? 1 : 0) - (pressed.has("left") ? 1 : 0)
    : 0;
  const dy = moving
    ? (pressed.has("down") ? 1 : 0) - (pressed.has("up") ? 1 : 0)
    : 0;
  if (dx || dy) {
    let l = Math.hypot(dx, dy),
      step = 90 * dt,
      nx = player.x + (dx / l) * step,
      ny = player.y + (dy / l) * step;
    if (!collides(nx, player.y)) player.x = nx;
    if (!collides(player.x, ny)) player.y = ny;
    player.facing =
      Math.abs(dx) > Math.abs(dy)
        ? dx > 0
          ? "right"
          : "left"
        : dy > 0
          ? "down"
          : "up";
    player.walk += dt * 14;
  } else player.walk = 0;
  if (level === 1)
    hearts.forEach((h) => {
      if (!h.taken && distance(h.x, h.y) < 15) {
        h.taken = true;
        addHeart(h.x, h.y);
        notify(count === 5 ? "All town hearts collected! ♡" : "+1 heart ♡");
      }
    });
  if (level === 3) settleShot(performance.now());
  const g = activeGate(),
    kitty = level === 2 ? nearbyCat() : null,
    photo = level === 4 ? closestSpot(photoSpots) : null,
    memory = level === 5 ? closestSpot(memorySpots) : null;
  ui.actionLabel.textContent =
    kitty && !kitty.fed
      ? "FEED"
      : kitty
        ? "HELLO"
        : level === 3 &&
            count < 15 &&
            (distance(shootSpot.x, shootSpot.y) < 29 || shot.state !== "idle")
          ? "SHOOT"
          : photo
            ? "PHOTO"
            : level === 5 && (memory || distance(maulSpot.x, maulSpot.y) < 28)
              ? "TALK"
              : "INTERACT";
  if (performance.now() <= tipUntil) return;
  if (g && distance(g.x, g.y) < 24) {
    ui.tip.textContent =
      count === target()
        ? "A · sungg lanjutinn petualangannya"
        : "selesaikan misi level ini duluuuk :).";
    return;
  }
  if (level === 1)
    ui.tip.textContent =
      distance(cat.x, cat.y) < 23
        ? "A · say alloww to the cat"
        : count === 5
          ? "lesgoowowow ke gerbang NEXT."
          : "kumpulinn hatii dluu smpe 5 biji.";
  if (level === 2)
    ui.tip.textContent = kitty
      ? kitty.fed
        ? "A · Say hello to " + kitty.name
        : "A · Feed " + kitty.name
      : count === 10
        ? "lesgoooww ke gerbang NEXT."
        : "dkeetinnn kucingnya dan tekan A.";
  if (level === 3)
    ui.tip.textContent =
      shot.state === "aim"
        ? "A · tembaknyaa saat jarum di zona hijau"
        : shot.state === "flight"
          ? "Good luck, pacarkuuw!"
          : count === 15
            ? "lesgoooww ke gerbang NEXT."
            : distance(shootSpot.x, shootSpot.y) < 29
              ? "A · yuukk mulaii nembakk"
              : "pergi ke lingkaran SHOOT yook.";
  if (level === 4)
    ui.tip.textContent = photo
      ? photo.done
        ? "fotonyaa dah diambill."
        : "A · " + photo.name
      : count === 20
        ? "lesgoooww ke gerbang NEXT."
        : "carii simbol kamera di peta.";
  if (level === 5)
    ui.tip.textContent = memory
      ? memory.done
        ? "kenangannyaa udah terbuka."
        : "A · " + memory.name
      : distance(maulSpot.x, maulSpot.y) < 28
        ? remembered() === 2
          ? "A · Talk to Maul"
          : "temuinn dlu dua kenangan."
        : "temukann dua surat kenangan di taman.";
}
function draw(t) {
  if (level === 1) {
    drawTown(t);
    for (const h of hearts)
      if (!h.taken) {
        let y = h.y - 12 + Math.round(Math.sin(t / 220 + h.x) * 2);
        px(h.x - 4, h.y + 1, 9, 2, "#739473");
        heart(h.x - 6, y, "#a44f78");
        heart(h.x - 6, y - 1, "#f28fab");
        px(h.x - 3, y + 1, 2, 2, "#ffe6ec");
      }
  } else if (level === 2) drawVillage(t);
  else if (level === 3) drawCourt(t);
  else if (level === 4) drawScenery(t);
  else drawGarden(t);
  character(ctx, player.x, player.y, "reza", player.facing, player.walk);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i],
      age = (t - p.born) / 850;
    if (age >= 1) {
      particles.splice(i, 1);
      continue;
    }
    const progress = Math.max(0, age);
    ctx.save();
    ctx.globalAlpha = 1 - progress;
    for (let k = 0; k < 7; k++) {
      const a = (k * Math.PI * 2) / 7,
        radius = 4 + progress * 20;
      px(
        p.x + Math.cos(a) * radius,
        p.y + Math.sin(a) * radius,
        3,
        3,
        k % 2 ? "#ffe3a6" : "#ff9cba",
      );
    }
    text("+1", p.x, p.y - 9 - progress * 15, "#fff1cd", 10);
    ctx.restore();
  }
  if (count === target() && activeGate()) {
    const g = activeGate();
    px(g.x - 17, g.y + 7, 36, 3, "#f9df93");
    text("OPEN!", g.x + 2, g.y + 20, "#fff2cf", 8);
  }
  if (t < flashUntil) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.6, (flashUntil - t) / 250);
    px(0, 0, W, H, "#fff8ee");
    ctx.restore();
  }
}
function showOverlay(label, title, message, button) {
  ui.overlayLabel.textContent = label;
  ui.overlayTitle.textContent = title;
  ui.overlayText.textContent = message;
  ui.startButton.textContent = button;
  ui.overlay.hidden = false;
  pressed.clear();
  touchPointers.clear();
  document
    .querySelectorAll(".arrow")
    .forEach((b) => b.classList.remove("pressed"));
}
function enterLevel(n) {
  level = n;
  Object.assign(player, currentLevel().spawn, { facing: "down", walk: 0 });
  particles.length = 0;
  flashUntil = 0;
  shot.state = "idle";
  pressed.clear();
  updateHud();
  notify(
    [
      "kumpulinn 5 hati dluuukkk.",
      "carii kucingnhyaa, trs kasii mamm.",
      "ke lapangann dluu nntii baru ngeSHOOT uhuy.",
      "ambill 5 foto pemandangan yaakk.",
      "temukan 2 surat kenangan, lalu cari pacarmuuh.",
    ][n - 1],
    2500,
  );
  mode = "play";
  ui.overlay.hidden = true;
}
function reset() {
  count = 0;
  hearts.forEach((h) => (h.taken = false));
  villageCats.forEach((c) => (c.fed = false));
  shot.scored = 0;
  photoSpots.forEach((p) => (p.done = false));
  memorySpots.forEach((m) => (m.done = false));
  ui.endingConfetti.replaceChildren();
  ui.overlay.classList.remove("ending");
  drawAvatar(false);
  enterLevel(1);
}
function transition() {
  mode = "transition";
  const summaries = [
    [
      "LEVEL 01 COMPLETE",
      "Welcome to Cat Village!",
      "Yeeeyy Lima hati udahh terkumpul. selanjutnya ada lima kucing lapar di desa berikutnya. deketin trss teken tombol A untuk memberi makan.",
      "Enter Cat Village →",
    ],
    [
      "LEVEL 02 COMPLETE",
      "The Cat Whisperer!",
      "yuhuuu semua kucing sudah kenyang! sung aee tunjukkin kemampuan nomor 69. masukkan lima bola ke ring yaak.",
      "Go to Basketball Court →",
    ],
    [
      "LEVEL 03 COMPLETE",
      "Nice shots, birthday boy!",
      "GG gemink lima tembakan berhasil. sekarang ambil lima foto dlukk dari pantai hingga pegunungan. deketin simbol kamera dan tekan A.",
      "Let's chase sunsets →",
    ],
    [
      "LEVEL 04 COMPLETE",
      "Through your lens.",
      "yeeyeyyeyey 20 hati sudah terkumpul. tinggal tiga hati lagi. ada dua surat kecil berisi kenangan kita, dan seseorang yang menunggumu di taman.",
      "Find pacarmuu →",
    ],
  ];
  showOverlay(...summaries[level - 1]);
}
function finish() {
  mode = "end";
  ui.overlay.classList.add("ending");
  drawAvatar(true);
  ui.endingConfetti.replaceChildren();
  for (let i = 0; i < 48; i++) {
    const p = document.createElement("i");
    p.style.left = ((i * 37) % 100) + "%";
    p.style.background = ["#f0b1c8", "#a2c5e6", "#ffdf9d", "#f7eee0"][i % 4];
    p.style.animationDelay = (i % 9) * 0.12 + "s";
    p.style.animationDuration = 2.4 + (i % 6) * 0.25 + "s";
    ui.endingConfetti.appendChild(p);
  }
  showOverlay(
    "23 / 23 HEARTS · ADVENTURE COMPLETE",
    "Happy 23rd Birthday, Sayanggg!",
    "yeayy ketemu juga sama akuu! seruu gaakk?? hohohoho. makasii yaa sudah mau bermain bersamaku. — with love, maul pacarmuu ♡",
    "Play again ↻",
  );
}
function interact() {
  if (mode !== "play") return;
  if (level === 3 && shot.state !== "idle") {
    shoot();
    return;
  }
  const g = activeGate();
  if (g && distance(g.x, g.y) < 28) {
    if (count !== target()) {
      notify("masii kekuncii. selesaikan misi dahulu.");
      return;
    }
    transition();
    return;
  }
  if (level === 1) {
    notify(
      distance(cat.x, cat.y) < 25
        ? "mmeow! Reza found a friend. ♡"
        : "dekati kucing atau gerbang untuk berinteraksi.",
      2000,
    );
    return;
  }
  if (level === 2) {
    const kitty = nearbyCat();
    if (!kitty) {
      notify("deketin kucing untuk kasi mamm.");
      return;
    }
    if (kitty.fed) {
      notify(kitty.name + " is happy! Meow ♡");
      return;
    }
    kitty.fed = true;
    addHeart(kitty.x, kitty.y);
    notify(
      fedCats() === 5
        ? "All cats are happy! ♡"
        : kitty.name + " says thank you! +1 heart ♡",
      2200,
    );
    return;
  }
  if (level === 3) {
    if (shot.scored === 5) {
      notify("gacoorr lima tembakan sudah berhasil. Pergi ke NEXT.");
      return;
    }
    shoot();
    return;
  }
  if (level === 4) {
    const p = closestSpot(photoSpots);
    if (!p) {
      notify("deketin simbol kamera untuk mengambil foto.");
      return;
    }
    if (p.done) {
      notify(p.name + " donee masuk album.");
      return;
    }
    p.done = true;
    flashUntil = performance.now() + 250;
    addHeart(p.x, p.y);
    notify(p.name + " captured! +1 heart ♡", 2200);
    return;
  }
  if (level === 5) {
    if (distance(maulSpot.x, maulSpot.y) < 28) {
      if (remembered() < 2) {
        notify("Maul: Buka dua surat kenangan dulu, sayaangg. ♡");
        return;
      }
      if (count === 22) {
        addHeart(maulSpot.x, maulSpot.y);
        finish();
      }
      return;
    }
    const m = closestSpot(memorySpots);
    if (!m) {
      notify("deketinn surat kenangan atau AKuuUU.");
      return;
    }
    if (m.done) {
      notify(m.message, 3000);
      return;
    }
    m.done = true;
    addHeart(m.x, m.y);
    notify(m.message, 3500);
  }
}
ui.startButton.addEventListener("click", () => {
  if (mode === "pause") {
    mode = "play";
    ui.overlay.hidden = true;
  } else if (mode === "transition") enterLevel(level + 1);
  else reset();
});
ui.pauseButton.addEventListener("click", () => {
  if (mode === "play") {
    shot.state = "idle";
    mode = "pause";
    showOverlay(
      "TAKE A BREATH",
      "Adventure paused.",
      "capee tahh, lanjut lagi nnti yaak.",
      "Continue →",
    );
  }
});
ui.action.addEventListener("click", interact);
for (const button of document.querySelectorAll("[data-dir]")) {
  const clear = (e) => {
    if (touchPointers.get(e.pointerId) === button.dataset.dir) {
      touchPointers.delete(e.pointerId);
      if (![...touchPointers.values()].includes(button.dataset.dir)) {
        pressed.delete(button.dataset.dir);
        button.classList.remove("pressed");
      }
    }
  };
  button.addEventListener("pointerdown", (e) => {
    if (mode !== "play") return;
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    touchPointers.set(e.pointerId, button.dataset.dir);
    pressed.add(button.dataset.dir);
    button.classList.add("pressed");
  });
  button.addEventListener("pointerup", clear);
  button.addEventListener("pointercancel", clear);
  button.addEventListener("lostpointercapture", clear);
}
document.addEventListener("keydown", (e) => {
  if (mode !== "play") return;
  const d = keys[e.key] || keys[e.key.toLowerCase()];
  if (d) {
    e.preventDefault();
    pressed.add(d);
  } else if (e.key === " " || e.key.toLowerCase() === "e") {
    e.preventDefault();
    if (!e.repeat) interact();
  }
});
document.addEventListener("keyup", (e) => {
  const d = keys[e.key] || keys[e.key.toLowerCase()];
  if (d && ![...touchPointers.values()].includes(d)) pressed.delete(d);
});
window.addEventListener("blur", () => {
  pressed.clear();
  touchPointers.clear();
  document
    .querySelectorAll(".arrow")
    .forEach((b) => b.classList.remove("pressed"));
});
const ac = ui.avatar.getContext("2d");
ac.imageSmoothingEnabled = false;
function drawAvatar(ending) {
  px(0, 0, 56, 56, "#eac6cc", ac);
  if (ending) drawCake(ac, 28, 30);
  else character(ac, 28, 48, "maul", "down", 0, 1.3);
}
drawAvatar(false);
function frame(t) {
  let dt = last ? Math.min((t - last) / 1000, 0.04) : 0;
  last = t;
  if (mode === "play") update(dt);
  draw(t);
  requestAnimationFrame(frame);
}
updateHud();
requestAnimationFrame(frame);
