/* =========================================================================
   8. CREATE SCENE STUDIO & NON-DESTRUCTIVE CUTOUT SUB-EDITOR
      (Stored separately in pixel_paint_scenes_v1; library saves untouched)
========================================================================= */
const SCENES_STORAGE_KEY = 'pixel_paint_scenes_v1';
const SCENE_W = 96;
const SCENE_H = 60;
const sceneBgCache = new Map();

// 21 Pre-Generated Pixel Art Starter Scenes (96 x 60 pixels — roomy for 2-4+ creations)
const STARTER_SCENES = [
  { id: 'scene-countryside', name: 'Countryside', emoji: '🌻', desc: 'Sunny rolling hills, red barn & flowers' },
  { id: 'scene-buildingsite', name: 'Building Site', emoji: '🏗️', desc: 'Yellow crane, dirt mounds & brick wall' },
  { id: 'scene-space', name: 'Outer Space', emoji: '🪐', desc: 'Starry galaxy, ringed planet & moon ground' },
  { id: 'scene-cafe', name: 'Cosy Cafe', emoji: '☕', desc: 'Warm wooden cafe with awning & counter' },
  { id: 'scene-mario', name: "Mario's World", emoji: '🍄', desc: 'Blue sky, green pipes, bricks & ? blocks' },
  { id: 'scene-sonic', name: "Sonic's Green Hill", emoji: '💨', desc: 'Checkered cliffs, palm trees & ocean' },
  { id: 'scene-minecraft', name: 'Minecraft Night Forest', emoji: '🌲', desc: 'Blocky night trees, square moon & torches' },
  { id: 'scene-garden', name: 'Garden', emoji: '🌷', desc: 'Picket fence, shed, flowerbeds, pond & butterflies' },
  { id: 'scene-musicshow', name: 'Music Show', emoji: '🎸', desc: 'Concert stage, spotlights, speakers & crowd' },
  { id: 'scene-bowserscastle', name: "Bowser's Castle", emoji: '🔥', desc: 'Volcanic fortress, spiked towers, bridge & lava moat' },
  { id: 'scene-mansion', name: 'Minecraft Woodland Mansion', emoji: '🏚️', desc: 'Oak pillars, birch walls, bookshelf, banner & carpet' },
  { id: 'scene-lake', name: 'Lake', emoji: '🏞️', desc: 'Pine hills, grassy shore, wooden jetty, reeds & lily pads' },
  { id: 'scene-snowyvillage', name: 'Snowy Village', emoji: '❄️', desc: 'Winter twilight sky, cosy cottages, pines & snowman' },
  { id: 'scene-chemicalplant', name: 'Sonic Chemical Plant Zone', emoji: '🧪', desc: 'Night skyline, girders, hazard stripes & pink liquid' },
  { id: 'scene-livingroom', name: 'Living Room', emoji: '🛋️', desc: 'Cosy sofa, sunny window, lamp, plant, picture & rug' },
  { id: 'scene-opensea', name: 'Open Sea', emoji: '🌊', desc: 'Sunny sky, seagulls, rolling ocean waves & deep water' },
  { id: 'scene-beach', name: 'Beach', emoji: '🏖️', desc: 'Turquoise waves, golden sand, umbrella, sandcastle & palms' },
  { id: 'scene-rainbowroad', name: 'Mario Rainbow Road', emoji: '🌈', desc: 'Starry space, glowing rainbow track, star arches & boost pads' },
  { id: 'scene-birchforest', name: 'Birch Forest', emoji: '🌳', desc: 'Sunlit white birch trunks, leafy canopy, ferns & woodland trail' },
  { id: 'scene-aquaticruin', name: 'Sonic Aquatic Ruin Zone', emoji: '🏛️', desc: 'Mossy ancient pillars, hanging vines, archway & flooded ruins' },
  { id: 'scene-icecave', name: 'Minecraft Ice Cave', emoji: '🧊', desc: 'Packed-ice cavern, glowing icicles, crystals & frozen pool' }
];

function pxRect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function pxCircle(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy <= r * r) {
        ctx.fillRect(Math.round(cx + dx), Math.round(cy + dy), 1, 1);
      }
    }
  }
}

function pxCloud(ctx, x, y, scale, mainColor, shadeColor) {
  const s = scale || 1;
  pxRect(ctx, x + 2 * s, y, 8 * s, 3 * s, mainColor);
  pxRect(ctx, x, y + 2 * s, 12 * s, 3 * s, mainColor);
  pxRect(ctx, x + 1 * s, y + 4 * s, 10 * s, 1 * s, shadeColor || '#dbeafe');
}

function getSceneBackgroundCanvas(sceneId) {
  if (sceneBgCache.has(sceneId)) return sceneBgCache.get(sceneId);
  const c = document.createElement('canvas');
  c.width = SCENE_W;
  c.height = SCENE_H;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  if (sceneId === 'scene-countryside') {
    // Sky gradient bands
    pxRect(ctx, 0, 0, 96, 16, '#60a5fa');
    pxRect(ctx, 0, 16, 96, 14, '#93c5fd');
    pxRect(ctx, 0, 30, 96, 10, '#bae6fd');
    // Sun
    pxCircle(ctx, 82, 10, 5, '#fde047');
    pxCircle(ctx, 82, 10, 3, '#fef9c3');
    // Clouds
    pxCloud(ctx, 10, 6, 1, '#ffffff', '#e0f2fe');
    pxCloud(ctx, 46, 9, 1, '#ffffff', '#e0f2fe');
    // Distant rolling hills
    for (let x = 0; x < 96; x++) {
      const h1 = Math.round(34 + Math.sin(x * 0.08) * 5);
      pxRect(ctx, x, h1, 1, 60 - h1, '#4ade80');
      const h2 = Math.round(41 + Math.sin(x * 0.11 + 2.1) * 4);
      pxRect(ctx, x, h2, 1, 60 - h2, '#22c55e');
    }
    // Foreground lush field
    pxRect(ctx, 0, 46, 96, 14, '#16a34a');
    // Winding dirt path
    for (let y = 46; y < 60; y++) {
      const cx = Math.round(52 + Math.sin((y - 46) * 0.25) * 6);
      pxRect(ctx, cx - 4, y, 9, 1, '#d6b27c');
    }
    // Cute red barn on left hill
    pxRect(ctx, 12, 29, 14, 10, '#dc2626');
    pxRect(ctx, 11, 27, 16, 3, '#991b1b');
    pxRect(ctx, 14, 25, 10, 2, '#991b1b');
    pxRect(ctx, 17, 33, 4, 6, '#7f1d1d');
    pxRect(ctx, 18, 30, 2, 2, '#fef08a');
    // Wooden fence along horizon
    pxRect(ctx, 0, 44, 42, 1, '#92400e');
    for (let x = 2; x <= 40; x += 5) pxRect(ctx, x, 42, 2, 5, '#b45309');
    // Trees on right
    [[74, 34], [84, 36]].forEach(([tx, ty]) => {
      pxRect(ctx, tx, ty, 3, 9, '#78350f');
      pxCircle(ctx, tx + 1, ty - 2, 5, '#15803d');
      pxCircle(ctx, tx + 2, ty - 3, 3, '#22c55e');
    });
    // Wildflowers
    [[8, 51, '#fde047'], [16, 54, '#f472b6'], [29, 50, '#ffffff'], [72, 53, '#fde047'], [86, 51, '#fb7185'], [66, 49, '#ffffff']].forEach(([fx, fy, col]) => {
      pxRect(ctx, fx, fy, 2, 2, col);
    });
  } else if (sceneId === 'scene-buildingsite') {
    // Sky & clouds
    pxRect(ctx, 0, 0, 96, 22, '#7dd3fc');
    pxRect(ctx, 0, 22, 96, 18, '#bae6fd');
    pxCloud(ctx, 14, 6, 1, '#ffffff', '#e0f2fe');
    pxCloud(ctx, 64, 5, 1, '#ffffff', '#e0f2fe');
    // Distant city silhouette
    pxRect(ctx, 4, 26, 10, 14, '#94a3b8');
    pxRect(ctx, 16, 22, 12, 18, '#64748b');
    pxRect(ctx, 30, 28, 9, 12, '#94a3b8');
    // Yellow tower crane on right
    pxRect(ctx, 74, 12, 4, 32, '#eab308');
    for (let y = 14; y < 42; y += 4) pxRect(ctx, 75, y, 2, 2, '#7dd3fc');
    pxRect(ctx, 44, 12, 46, 3, '#facc15');
    pxRect(ctx, 46, 13, 38, 1, '#ca8a04');
    pxRect(ctx, 84, 15, 5, 3, '#475569'); // counterweight
    pxRect(ctx, 50, 15, 1, 13, '#334155'); // cable
    pxRect(ctx, 48, 28, 5, 2, '#f97316'); // hook/beam
    // Half-built brick wall on left
    pxRect(ctx, 6, 33, 22, 11, '#b91c1c');
    for (let y = 33; y < 44; y += 2) {
      pxRect(ctx, 6, y, 22, 1, '#fca5a5');
    }
    pxRect(ctx, 18, 33, 10, 4, '#bae6fd'); // stepped incomplete bricks
    // Muddy construction ground & gravel road
    pxRect(ctx, 0, 42, 96, 18, '#a16207');
    pxRect(ctx, 0, 44, 96, 3, '#ca8a04');
    pxRect(ctx, 0, 52, 96, 8, '#64748b');
    for (let x = 4; x < 92; x += 10) pxRect(ctx, x, 55, 5, 1, '#fde047');
    // Dirt mound on right
    pxCircle(ctx, 84, 46, 7, '#78350f');
    pxCircle(ctx, 84, 47, 5, '#92400e');
    pxRect(ctx, 74, 48, 22, 4, '#a16207');
    // Traffic cones
    [34, 62].forEach(cx => {
      pxRect(ctx, cx, 46, 4, 1, '#f97316');
      pxRect(ctx, cx + 1, 43, 2, 3, '#f97316');
      pxRect(ctx, cx + 1, 44, 2, 1, '#ffffff');
    });
  } else if (sceneId === 'scene-space') {
    // Deep cosmos
    pxRect(ctx, 0, 0, 96, 60, '#090d24');
    // Subtle nebula glow
    pxCircle(ctx, 26, 20, 16, '#1e1b4b');
    pxCircle(ctx, 70, 16, 14, '#311042');
    pxCircle(ctx, 50, 26, 12, '#172554');
    // Twinkling stars (deterministic pattern)
    const stars = [
      [6, 6], [14, 12], [22, 5], [33, 14], [45, 7], [58, 11], [67, 5], [88, 9],
      [11, 24], [29, 28], [41, 21], [54, 30], [79, 25], [91, 19], [18, 36], [62, 37],
      [8, 15], [38, 9], [73, 33], [85, 36], [49, 15], [25, 19]
    ];
    stars.forEach(([sx, sy], i) => {
      pxRect(ctx, sx, sy, 1, 1, i % 3 === 0 ? '#fef08a' : '#ffffff');
      if (i % 5 === 0) {
        pxRect(ctx, sx - 1, sy, 3, 1, 'rgba(255,255,255,0.45)');
        pxRect(ctx, sx, sy - 1, 1, 3, 'rgba(255,255,255,0.45)');
      }
    });
    // Ringed planet
    pxCircle(ctx, 76, 14, 7, '#f97316');
    pxCircle(ctx, 74, 12, 4, '#fb923c');
    pxRect(ctx, 64, 14, 24, 2, '#fde047');
    pxRect(ctx, 66, 13, 20, 1, '#facc15');
    // Blue Earth-like planet in distance
    pxCircle(ctx, 18, 14, 5, '#2563eb');
    pxRect(ctx, 16, 12, 3, 2, '#22c55e');
    pxRect(ctx, 19, 15, 2, 2, '#22c55e');
    // Lunar rocky surface at bottom
    for (let x = 0; x < 96; x++) {
      const y = Math.round(45 + Math.sin(x * 0.1) * 2);
      pxRect(ctx, x, y, 1, 60 - y, '#475569');
      pxRect(ctx, x, y, 1, 2, '#94a3b8');
    }
    // Moon craters
    [[18, 52, 4], [48, 54, 5], [78, 51, 4], [62, 49, 2]].forEach(([cx, cy, r]) => {
      pxRect(ctx, cx - r, cy, r * 2, 2, '#334155');
      pxRect(ctx, cx - r + 1, cy + 1, r * 2 - 2, 1, '#1e293b');
    });
  } else if (sceneId === 'scene-cafe') {
    // Warm cream wall
    pxRect(ctx, 0, 0, 96, 40, '#fef3c7');
    pxRect(ctx, 0, 32, 96, 8, '#d97706'); // wood wainscot
    pxRect(ctx, 0, 31, 96, 1, '#92400e');
    // Red & white striped cafe awning along top
    for (let x = 0; x < 96; x += 8) {
      pxRect(ctx, x, 0, 4, 8, '#ef4444');
      pxRect(ctx, x + 4, 0, 4, 8, '#ffffff');
      pxRect(ctx, x, 8, 4, 2, '#b91c1c');
      pxRect(ctx, x + 4, 8, 4, 2, '#e2e8f0');
    }
    // Sunny cafe window on left
    pxRect(ctx, 8, 13, 26, 16, '#78350f');
    pxRect(ctx, 10, 15, 22, 12, '#7dd3fc');
    pxRect(ctx, 10, 23, 22, 4, '#4ade80');
    pxRect(ctx, 20, 15, 2, 12, '#78350f');
    pxRect(ctx, 10, 20, 22, 1, '#78350f');
    // Chalkboard menu on right
    pxRect(ctx, 44, 13, 22, 14, '#78350f');
    pxRect(ctx, 46, 15, 18, 10, '#1e293b');
    pxRect(ctx, 48, 17, 10, 1, '#fef08a');
    pxRect(ctx, 48, 20, 13, 1, '#ffffff');
    pxRect(ctx, 48, 22, 8, 1, '#f472b6');
    // Hanging pendant lights
    [78, 88].forEach(lx => {
      pxRect(ctx, lx, 10, 1, 6, '#334155');
      pxRect(ctx, lx - 2, 16, 5, 3, '#f59e0b');
      pxRect(ctx, lx - 1, 19, 3, 1, '#fef08a');
    });
    // Checkered warm floor
    for (let y = 40; y < 60; y += 4) {
      for (let x = 0; x < 96; x += 4) {
        pxRect(ctx, x, y, 4, 4, (((x >> 2) + (y >> 2)) & 1) ? '#fde68a' : '#f59e0b');
      }
    }
    // Wooden counter & coffee machine on right
    pxRect(ctx, 58, 35, 34, 13, '#92400e');
    pxRect(ctx, 56, 34, 38, 2, '#f8fafc');
    pxRect(ctx, 64, 27, 8, 7, '#64748b'); // espresso machine
    pxRect(ctx, 66, 29, 4, 3, '#0f172a');
    pxRect(ctx, 78, 30, 10, 4, '#bae6fd'); // pastry glass case
    pxRect(ctx, 80, 32, 2, 2, '#f472b6');
    pxRect(ctx, 84, 32, 2, 2, '#facc15');
    // Cute round cafe table on left
    pxRect(ctx, 18, 45, 16, 3, '#b45309');
    pxRect(ctx, 25, 48, 2, 8, '#78350f');
    pxRect(ctx, 22, 55, 8, 2, '#78350f');
  } else if (sceneId === 'scene-mario') {
    // Classic bright Mushroom Kingdom sky
    pxRect(ctx, 0, 0, 96, 48, '#38bdf8');
    pxCloud(ctx, 12, 8, 1, '#ffffff', '#e0f2fe');
    pxCloud(ctx, 56, 6, 1, '#ffffff', '#e0f2fe');
    pxCloud(ctx, 78, 14, 1, '#ffffff', '#e0f2fe');
    // Rounded green background hills with eyes/spots
    pxCircle(ctx, 22, 48, 14, '#16a34a');
    pxCircle(ctx, 22, 48, 12, '#22c55e');
    pxRect(ctx, 18, 40, 2, 3, '#15803d');
    pxRect(ctx, 23, 42, 2, 3, '#15803d');
    pxCircle(ctx, 72, 48, 10, '#16a34a');
    pxCircle(ctx, 72, 48, 8, '#22c55e');
    // Floating brick & ? block platform
    for (let i = 0; i < 5; i++) {
      const bx = 28 + i * 7;
      const isQ = (i === 1 || i === 3);
      pxRect(ctx, bx, 23, 7, 7, '#0f172a');
      pxRect(ctx, bx + 1, 24, 5, 5, isQ ? '#facc15' : '#c2410c');
      if (isQ) {
        pxRect(ctx, bx + 3, 25, 2, 1, '#78350f');
        pxRect(ctx, bx + 3, 27, 1, 1, '#78350f');
      } else {
        pxRect(ctx, bx + 1, 26, 5, 1, '#7c2d12');
      }
    }
    // Classic green warp pipe on right
    pxRect(ctx, 74, 34, 14, 14, '#15803d');
    pxRect(ctx, 76, 34, 3, 14, '#4ade80');
    pxRect(ctx, 72, 31, 18, 4, '#16a34a');
    pxRect(ctx, 74, 31, 4, 4, '#86efac');
    pxRect(ctx, 72, 31, 18, 1, '#0f172a');
    pxRect(ctx, 72, 34, 18, 1, '#0f172a');
    // Iconic cobblestone brick ground
    pxRect(ctx, 0, 48, 96, 12, '#c2410c');
    pxRect(ctx, 0, 48, 96, 2, '#fb923c');
    for (let y = 50; y < 60; y += 4) {
      pxRect(ctx, 0, y, 96, 1, '#7c2d12');
      const off = (y % 8 === 0) ? 0 : 4;
      for (let x = off; x < 96; x += 8) pxRect(ctx, x, y, 1, 4, '#7c2d12');
    }
  } else if (sceneId === 'scene-sonic') {
    // Vibrant Sonic sky & clouds
    pxRect(ctx, 0, 0, 96, 14, '#1d4ed8');
    pxRect(ctx, 0, 14, 96, 12, '#3b82f6');
    pxRect(ctx, 0, 26, 96, 8, '#60a5fa');
    pxCloud(ctx, 8, 6, 1, '#ffffff', '#bfdbfe');
    pxCloud(ctx, 68, 8, 1, '#ffffff', '#bfdbfe');
    // Distant turquoise sea & waterfall shimmer
    pxRect(ctx, 0, 34, 96, 10, '#0284c7');
    for (let x = 2; x < 94; x += 8) pxRect(ctx, x, 36, 4, 1, '#7dd3fc');
    for (let x = 6; x < 94; x += 10) pxRect(ctx, x, 40, 5, 1, '#38bdf8');
    // Classic brown/orange checkered Green Hill Zone cliffs
    for (let y = 44; y < 60; y += 4) {
      for (let x = 0; x < 96; x += 4) {
        const alt = (((x >> 2) + (y >> 2)) & 1);
        pxRect(ctx, x, y, 4, 4, alt ? '#92400e' : '#d97706');
      }
    }
    // Lush jagged emerald grass top edge
    pxRect(ctx, 0, 42, 96, 4, '#16a34a');
    pxRect(ctx, 0, 41, 96, 2, '#4ade80');
    for (let x = 0; x < 96; x += 4) pxRect(ctx, x, 46, 2, 2, '#15803d');
    // Iconic loop-de-loop silhouette in background
    for (let a = 0; a < 360; a += 6) {
      const rad = (a * Math.PI) / 180;
      const lx = Math.round(48 + Math.cos(rad) * 11);
      const ly = Math.round(32 + Math.sin(rad) * 11);
      pxRect(ctx, lx - 1, ly - 1, 3, 3, (a % 24 < 12) ? '#b45309' : '#f59e0b');
    }
    pxRect(ctx, 36, 42, 25, 2, '#4ade80');
    // Palm tree on left & golden rings
    pxRect(ctx, 14, 24, 3, 18, '#a16207');
    for (let y = 25; y < 41; y += 3) pxRect(ctx, 14, y, 3, 1, '#78350f');
    pxRect(ctx, 6, 21, 19, 3, '#16a34a');
    pxRect(ctx, 9, 19, 13, 3, '#22c55e');
    pxRect(ctx, 6, 24, 4, 2, '#15803d');
    pxRect(ctx, 21, 24, 4, 2, '#15803d');
    // Floating golden rings
    [30, 38, 66, 74].forEach(rx => {
      pxRect(ctx, rx, 35, 4, 4, '#facc15');
      pxRect(ctx, rx + 1, 36, 2, 2, '#0284c7');
    });
  } else if (sceneId === 'scene-minecraft') {
    // Minecraft Nighttime Forest
    pxRect(ctx, 0, 0, 96, 44, '#0f172a');
    pxRect(ctx, 0, 32, 96, 12, '#1e293b');
    // Square Minecraft Moon
    pxRect(ctx, 76, 6, 10, 10, '#f8fafc');
    pxRect(ctx, 78, 8, 3, 3, '#cbd5e1');
    pxRect(ctx, 82, 12, 2, 2, '#cbd5e1');
    // Square stars
    [[8, 6], [19, 10], [32, 5], [47, 12], [60, 7], [68, 16], [14, 20], [52, 19], [90, 21]].forEach(([sx, sy]) => {
      pxRect(ctx, sx, sy, 2, 2, '#e2e8f0');
    });
    // Blocky Minecraft trees (oak & spruce)
    [[6, 20, '#14532d', '#166534'], [26, 24, '#166534', '#15803d'], [64, 22, '#14532d', '#166534'], [82, 25, '#064e3b', '#065f46']].forEach(([tx, ty, c1, c2]) => {
      pxRect(ctx, tx + 4, ty + 8, 4, 18, '#5c3a21');
      pxRect(ctx, tx + 5, ty + 8, 1, 18, '#78350f');
      pxRect(ctx, tx, ty, 12, 10, c1);
      pxRect(ctx, tx + 2, ty - 4, 8, 4, c2);
      pxRect(ctx, tx + 2, ty + 2, 3, 3, c2);
      pxRect(ctx, tx + 7, ty + 5, 3, 3, c2);
    });
    // Blocky grass-topped dirt ground (4x4 blocks)
    for (let y = 44; y < 60; y += 4) {
      for (let x = 0; x < 96; x += 4) {
        if (y === 44) {
          pxRect(ctx, x, y, 4, 2, ((x >> 2) & 1) ? '#15803d' : '#16a34a');
          pxRect(ctx, x, y + 2, 4, 2, '#78350f');
        } else {
          pxRect(ctx, x, y, 4, 4, (((x >> 2) + (y >> 2)) & 1) ? '#78350f' : '#65350f');
          pxRect(ctx, x + 1, y + 1, 1, 1, '#92400e');
        }
      }
    }
    // Glowing Minecraft torch in the clearing
    pxCircle(ctx, 48, 39, 9, 'rgba(250, 204, 21, 0.16)');
    pxRect(ctx, 47, 39, 2, 6, '#78350f');
    pxRect(ctx, 47, 37, 2, 2, '#f97316');
    pxRect(ctx, 47, 36, 2, 1, '#fef08a');
  } else if (sceneId === 'scene-garden') {
    // Sunny sky gradient
    pxRect(ctx, 0, 0, 96, 11, '#38bdf8');
    pxRect(ctx, 0, 11, 96, 11, '#7dd3fc');
    pxRect(ctx, 0, 22, 96, 13, '#bae6fd');
    // Warm sun & gentle rays
    pxCircle(ctx, 13, 9, 5, '#fde047');
    pxCircle(ctx, 13, 9, 3, '#fef9c3');
    pxRect(ctx, 13, 2, 1, 2, '#fef08a');
    pxRect(ctx, 13, 15, 1, 2, '#fef08a');
    pxRect(ctx, 6, 9, 2, 1, '#fef08a');
    pxRect(ctx, 19, 9, 2, 1, '#fef08a');
    // Fluffy clouds
    pxCloud(ctx, 30, 5, 1, '#ffffff', '#e0f2fe');
    pxCloud(ctx, 56, 7, 1, '#ffffff', '#e0f2fe');
    // Soft leafy garden hedges peeking over the fence
    [[6, 27, 7, '#15803d', '#22c55e'], [18, 28, 6, '#16a34a', '#4ade80'], [31, 27, 7, '#15803d', '#22c55e'], [45, 28, 6, '#16a34a', '#4ade80'], [58, 27, 7, '#15803d', '#22c55e'], [91, 27, 6, '#15803d', '#22c55e']].forEach(([bx, by, r, c1, c2]) => {
      pxCircle(ctx, bx, by, r, c1);
      pxCircle(ctx, bx - 1, by - 2, Math.max(2, r - 3), c2);
    });
    // Wooden garden shed on right
    for (let row = 0; row < 7; row++) {
      const rw = 6 + row * 3;
      const rx = 78 - Math.floor(rw / 2);
      pxRect(ctx, rx, 13 + row, rw, 1, row === 6 ? '#451a03' : (row % 2 === 0 ? '#78350f' : '#92400e'));
    }
    pxRect(ctx, 68, 20, 20, 15, '#b45309');
    pxRect(ctx, 68, 20, 2, 15, '#d97706');
    for (let y = 22; y < 35; y += 3) pxRect(ctx, 68, y, 20, 1, '#92400e');
    // Shed door & window
    pxRect(ctx, 71, 24, 7, 11, '#78350f');
    pxRect(ctx, 72, 25, 5, 10, '#a16207');
    pxRect(ctx, 72, 29, 5, 1, '#78350f');
    pxRect(ctx, 76, 30, 1, 1, '#fde047');
    pxRect(ctx, 80, 23, 6, 6, '#fef3c7');
    pxRect(ctx, 81, 24, 4, 4, '#7dd3fc');
    pxRect(ctx, 81, 24, 2, 1, '#ffffff');
    pxRect(ctx, 82, 24, 1, 4, '#fef3c7');
    pxRect(ctx, 81, 26, 4, 1, '#fef3c7');
    // White picket fence
    pxRect(ctx, 0, 29, 68, 1, '#cbd5e1');
    pxRect(ctx, 0, 33, 68, 1, '#cbd5e1');
    pxRect(ctx, 88, 29, 8, 1, '#cbd5e1');
    pxRect(ctx, 88, 33, 8, 1, '#cbd5e1');
    for (let x = 1; x <= 65; x += 5) {
      pxRect(ctx, x + 1, 26, 1, 1, '#ffffff');
      pxRect(ctx, x, 27, 3, 8, '#ffffff');
      pxRect(ctx, x + 2, 27, 1, 8, '#cbd5e1');
    }
    for (let x = 89; x <= 95; x += 5) {
      pxRect(ctx, x + 1, 26, 1, 1, '#ffffff');
      pxRect(ctx, x, 27, 3, 8, '#ffffff');
      pxRect(ctx, x + 2, 27, 1, 8, '#cbd5e1');
    }
    // Lush lawn
    pxRect(ctx, 0, 35, 96, 6, '#4ade80');
    pxRect(ctx, 0, 41, 96, 8, '#22c55e');
    pxRect(ctx, 0, 49, 96, 11, '#16a34a');
    // Crisp lawn grass tufts
    [[14, 42], [35, 44], [52, 41], [63, 47], [40, 52], [58, 55], [31, 40], [74, 43]].forEach(([gx, gy]) => {
      pxRect(ctx, gx, gy, 1, 2, '#15803d');
      pxRect(ctx, gx + 1, gy + 1, 1, 1, '#86efac');
    });
    // Back flowerbed along the picket fence
    pxRect(ctx, 0, 35, 66, 4, '#78350f');
    pxRect(ctx, 0, 35, 66, 1, '#5c3a21');
    [
      [3, '#ef4444'], [8, '#fde047'], [13, '#f472b6'], [19, '#a855f7'],
      [25, '#fb923c'], [31, '#3b82f6'], [37, '#ef4444'], [43, '#fde047'],
      [49, '#f472b6'], [55, '#a855f7'], [61, '#fb923c']
    ].forEach(([fx, col], idx) => {
      const fy = 33 + (idx % 2);
      pxRect(ctx, fx, fy + 2, 2, 2, '#15803d');
      pxRect(ctx, fx, fy, 2, 2, col);
      pxRect(ctx, fx + 1, fy, 1, 1, idx % 3 === 0 ? '#fef9c3' : col);
    });
    // Winding stepping stones leading to shed
    [
      [41, 56, 8, 3], [46, 51, 7, 3], [52, 47, 7, 3],
      [58, 43, 6, 2], [65, 39, 6, 2], [71, 36, 5, 2]
    ].forEach(([sx, sy, sw, sh]) => {
      pxRect(ctx, sx, sy + sh, sw, 1, '#15803d');
      pxRect(ctx, sx, sy, sw, sh, '#94a3b8');
      pxRect(ctx, sx + 1, sy, sw - 2, 1, '#e2e8f0');
    });
    // Small garden pond with lily pads on bottom-left
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = (dx * dx) / (13 * 13) + (dy * dy) / (6 * 6);
        if (d <= 1.18 && d > 0.92) {
          pxRect(ctx, 21 + dx, 50 + dy, 1, 1, ((dx + dy) & 1) ? '#94a3b8' : '#64748b');
        } else if (d <= 0.92) {
          pxRect(ctx, 21 + dx, 50 + dy, 1, 1, d < 0.45 ? '#0284c7' : '#38bdf8');
        }
      }
    }
    // Pond water glints
    pxRect(ctx, 13, 48, 3, 1, '#bae6fd');
    pxRect(ctx, 26, 52, 3, 1, '#bae6fd');
    // Lily pads & pink lotus bloom
    [[14, 51], [21, 48], [26, 50]].forEach(([lx, ly], i) => {
      pxRect(ctx, lx, ly, 4, 2, '#15803d');
      pxRect(ctx, lx + 1, ly, 2, 1, '#22c55e');
      pxRect(ctx, lx + 3, ly, 1, 1, '#0284c7'); // lily pad notch
      if (i === 1) {
        pxRect(ctx, lx + 1, ly - 1, 2, 2, '#f472b6');
        pxRect(ctx, lx + 1, ly - 1, 1, 1, '#fef08a');
      }
    });
    // Foreground right flowerbed & bottom-left flowers
    pxRect(ctx, 67, 48, 29, 12, '#78350f');
    pxRect(ctx, 69, 46, 27, 3, '#78350f');
    pxRect(ctx, 67, 48, 2, 12, '#5c3a21');
    [
      [70, 46, '#ef4444'], [75, 45, '#fde047'], [80, 47, '#f472b6'], [86, 45, '#a855f7'], [91, 47, '#fb923c'],
      [72, 52, '#ffffff'], [78, 53, '#ef4444'], [84, 51, '#fde047'], [89, 53, '#f472b6'], [93, 55, '#a855f7'],
      [2, 55, '#fde047'], [6, 56, '#f472b6']
    ].forEach(([fx, fy, col]) => {
      pxRect(ctx, fx, fy + 2, 2, 2, '#15803d');
      pxRect(ctx, fx + 1, fy + 1, 1, 2, '#22c55e');
      pxRect(ctx, fx, fy, 3, 2, col);
      pxRect(ctx, fx + 1, fy, 1, 1, '#fef9c3');
    });
    // Fluttering butterflies
    [
      [25, 16, '#f97316', '#fde047'],
      [48, 15, '#c084fc', '#f472b6'],
      [81, 41, '#38bdf8', '#fef08a']
    ].forEach(([bx, by, c1, c2]) => {
      pxRect(ctx, bx, by, 2, 2, c1);
      pxRect(ctx, bx + 3, by, 2, 2, c1);
      pxRect(ctx, bx + 1, by + 1, 1, 2, c2);
      pxRect(ctx, bx + 3, by + 1, 1, 2, c2);
      pxRect(ctx, bx + 2, by, 1, 3, '#1e293b');
    });
  } else if (sceneId === 'scene-musicshow') {
    // Dark concert arena backdrop
    pxRect(ctx, 0, 0, 96, 14, '#070716');
    pxRect(ctx, 0, 14, 96, 14, '#0f0e26');
    pxRect(ctx, 0, 28, 96, 11, '#181436');
    for (let x = 14; x < 82; x += 6) {
      pxRect(ctx, x, 7, 2, 31, 'rgba(30, 27, 75, 0.55)');
    }
    // Overhead lighting truss & side towers
    pxRect(ctx, 4, 2, 88, 1, '#94a3b8');
    pxRect(ctx, 4, 6, 88, 1, '#64748b');
    for (let x = 5; x < 91; x += 4) {
      pxRect(ctx, x, 3, 1, 3, '#475569');
      pxRect(ctx, x + 1, 4, 1, 1, '#64748b');
      pxRect(ctx, x + 2, 5, 1, 1, '#475569');
    }
    [4, 89].forEach(tx => {
      pxRect(ctx, tx, 2, 1, 36, '#64748b');
      pxRect(ctx, tx + 2, 2, 1, 36, '#475569');
      for (let y = 8; y < 38; y += 4) pxRect(ctx, tx + 1, y, 1, 2, '#334155');
    });
    // Colourful spotlight beams fanning onto stage
    const beams = [
      { sx: 18, tx: 36, rgb: '236, 72, 153', hex: '#ec4899' },
      { sx: 33, tx: 46, rgb: '34, 211, 238', hex: '#22d3ee' },
      { sx: 48, tx: 48, rgb: '250, 204, 21', hex: '#facc15' },
      { sx: 63, tx: 50, rgb: '168, 85, 247', hex: '#a855f7' },
      { sx: 78, tx: 60, rgb: '52, 211, 153', hex: '#34d399' }
    ];
    beams.forEach(b => {
      for (let y = 9; y <= 43; y++) {
        const t = (y - 9) / 34;
        const cx = b.sx + (b.tx - b.sx) * t;
        const halfW = 1.2 + t * 8.5;
        pxRect(ctx, cx - halfW, y, halfW * 2, 1, `rgba(${b.rgb}, 0.16)`);
        pxRect(ctx, cx - halfW * 0.45, y, halfW * 0.9, 1, `rgba(${b.rgb}, 0.14)`);
      }
      // Hanging spotlight can on truss
      pxRect(ctx, b.sx - 2, 6, 5, 3, '#1e293b');
      pxRect(ctx, b.sx - 1, 8, 3, 1, b.hex);
      pxRect(ctx, b.sx, 9, 1, 1, '#ffffff');
    });
    // Wooden concert stage deck
    pxRect(ctx, 0, 38, 96, 8, '#92400e');
    pxRect(ctx, 0, 38, 96, 1, '#d97706');
    for (let y = 40; y < 46; y += 2) {
      pxRect(ctx, 0, y, 96, 1, y % 4 === 0 ? '#b45309' : '#78350f');
    }
    for (let x = 8; x < 92; x += 14) {
      pxRect(ctx, x, 39, 1, 3, '#5c3a21');
      pxRect(ctx, x + 7, 42, 1, 3, '#5c3a21');
    }
    // Coloured spotlight pools glowing on stage floor
    pxRect(ctx, 27, 40, 14, 3, 'rgba(236, 72, 153, 0.25)');
    pxRect(ctx, 40, 41, 16, 3, 'rgba(250, 204, 21, 0.26)');
    pxRect(ctx, 54, 40, 14, 3, 'rgba(34, 211, 238, 0.24)');
    // Stage front trim & apron
    pxRect(ctx, 0, 46, 96, 1, '#64748b');
    pxRect(ctx, 0, 47, 96, 4, '#0f172a');
    // Stage footlights along the front edge
    [
      [19, '#fde047'], [30, '#22d3ee'], [41, '#f472b6'],
      [53, '#a855f7'], [64, '#34d399'], [75, '#fde047']
    ].forEach(([lx, col]) => {
      pxRect(ctx, lx - 1, 44, 5, 2, '#1e293b');
      pxRect(ctx, lx, 44, 3, 1, col);
      pxRect(ctx, lx + 1, 43, 1, 1, '#ffffff');
    });
    // Speaker stacks on left and right
    [1, 82].forEach(sx => {
      // Bottom sub cabinet
      pxRect(ctx, sx, 30, 13, 13, '#0f172a');
      pxRect(ctx, sx + 1, 31, 11, 11, '#1e293b');
      pxCircle(ctx, sx + 6, 36, 4, '#020617');
      pxCircle(ctx, sx + 6, 36, 3, '#334155');
      pxCircle(ctx, sx + 6, 36, 2, '#0f172a');
      pxRect(ctx, sx + 6, 36, 1, 1, '#94a3b8');
      // Top cabinet
      pxRect(ctx, sx + 1, 19, 11, 11, '#0f172a');
      pxRect(ctx, sx + 2, 20, 9, 9, '#1e293b');
      pxCircle(ctx, sx + 6, 25, 3, '#020617');
      pxCircle(ctx, sx + 6, 25, 2, '#475569');
      pxRect(ctx, sx + 6, 25, 1, 1, '#cbd5e1');
      pxRect(ctx, sx + 3, 21, 1, 1, '#22c55e');
      pxRect(ctx, sx + 5, 21, 1, 1, '#ef4444');
    });
    // Cheering crowd silhouette (back row + foreground row + raised hands)
    const backCrowd = [4, 11, 18, 25, 32, 39, 46, 53, 60, 67, 74, 81, 88, 94];
    backCrowd.forEach((cx, i) => {
      const cy = 51 + (i % 2);
      pxCircle(ctx, cx, cy, 3, '#0b1120');
      pxRect(ctx, cx - 4, cy + 2, 9, 8, '#0b1120');
      // Raised cheering arms
      if (i % 2 === 0) {
        pxRect(ctx, cx - 3, cy - 4, 2, 5, '#0b1120');
        pxRect(ctx, cx + 2, cy - 5, 2, 6, '#0b1120');
      } else {
        pxRect(ctx, cx + 2, cy - 4, 2, 5, '#0b1120');
      }
    });
    const frontCrowd = [2, 9, 16, 23, 31, 38, 45, 52, 59, 66, 73, 80, 87, 93];
    frontCrowd.forEach((cx, i) => {
      const cy = 54 + ((i + 1) % 2);
      pxCircle(ctx, cx, cy, 3, '#020617');
      pxRect(ctx, cx - 4, cy + 2, 9, 6, '#020617');
      if (i % 3 === 1) {
        pxRect(ctx, cx - 3, cy - 5, 2, 6, '#020617');
      } else if (i % 3 === 2) {
        pxRect(ctx, cx + 2, cy - 6, 2, 7, '#020617');
      }
    });
    // Tiny glowing glowsticks & concert lights in the crowd
    [
      [15, 47, '#f472b6'], [29, 48, '#38bdf8'], [43, 47, '#fef08a'],
      [58, 48, '#a855f7'], [71, 47, '#34d399'], [84, 48, '#f472b6']
    ].forEach(([gx, gy, col]) => {
      pxRect(ctx, gx, gy, 1, 3, col);
      pxRect(ctx, gx, gy, 1, 1, '#ffffff');
    });
  } else if (sceneId === 'scene-bowserscastle') {
    // Dramatic stormy volcanic night sky
    pxRect(ctx, 0, 0, 96, 8, '#12091f');
    pxRect(ctx, 0, 8, 96, 8, '#24102b');
    pxRect(ctx, 0, 16, 96, 8, '#451423');
    pxRect(ctx, 0, 24, 96, 8, '#7c1d1d');
    pxRect(ctx, 0, 32, 96, 8, '#b91c1c');
    pxRect(ctx, 0, 40, 96, 10, '#ea580c');
    // Stormy ash clouds underlit by volcanic glow
    pxCloud(ctx, 2, 4, 1, '#221730', '#7f1d1d');
    pxCloud(ctx, 29, 3, 1, '#221730', '#7f1d1d');
    pxCloud(ctx, 79, 5, 1, '#221730', '#7f1d1d');
    // Distant jagged volcanic crags on horizon
    for (let x = 22; x < 44; x++) {
      const h = Math.max(0, 14 - Math.abs(x - 32));
      pxRect(ctx, x, 43 - h, 1, h + 4, '#241a33');
    }
    // Erupting volcano peak on far left with glowing lava stream
    for (let y = 14; y <= 46; y++) {
      const half = Math.round(3 + (y - 14) * 0.56);
      pxRect(ctx, 11 - half, y, half * 2, 1, '#1a1326');
      pxRect(ctx, 11 + half - 2, y, 2, 1, '#2e2240');
    }
    // Molten volcano crater & sparks
    pxRect(ctx, 8, 13, 6, 2, '#f97316');
    pxRect(ctx, 9, 13, 4, 1, '#fef08a');
    [[9, 10, '#facc15'], [12, 9, '#f97316'], [14, 11, '#fef08a'], [7, 11, '#ef4444']].forEach(([ex, ey, col]) => {
      pxRect(ctx, ex, ey, 1, 1, col);
    });
    // Lava waterfall winding down volcano slope into moat
    for (let y = 15; y <= 46; y++) {
      const lx = Math.round(11 + Math.sin((y - 15) * 0.25) * 2 + (y - 15) * 0.18);
      pxRect(ctx, lx - 1, y, 3, 1, '#dc2626');
      pxRect(ctx, lx, y, 2, 1, '#f97316');
      if (y % 2 === 0) pxRect(ctx, lx, y, 1, 1, '#facc15');
    }
    // Craggy obsidian island supporting Bowser's Castle
    pxRect(ctx, 41, 41, 55, 10, '#181424');
    pxRect(ctx, 44, 39, 50, 4, '#251f36');
    pxRect(ctx, 38, 44, 8, 6, '#181424');
    for (let x = 42; x < 94; x += 6) {
      pxRect(ctx, x, 41, 4, 2, '#342c4a');
      pxRect(ctx, x + 2, 44, 3, 3, '#251f36');
    }
    // Bowser's Castle main dark stone keep (right-center)
    pxRect(ctx, 45, 20, 44, 21, '#272338');
    for (let y = 21; y < 40; y += 3) {
      const off = (y % 6 === 0) ? 0 : 3;
      for (let x = 46; x < 88; x += 6) {
        pxRect(ctx, x + off, y, 4, 2, ((x + y) % 12 === 0) ? '#342e4a' : '#1e1b2c');
      }
    }
    // Battlements along main curtain wall
    for (let x = 46; x <= 86; x += 4) {
      pxRect(ctx, x, 18, 2, 2, '#3d3654');
    }
    // Tall central citadel tower
    pxRect(ctx, 59, 10, 16, 15, '#2b263d');
    pxRect(ctx, 59, 10, 1, 15, '#474063');
    pxRect(ctx, 74, 10, 1, 15, '#151221');
    for (let y = 12; y < 24; y += 3) {
      pxRect(ctx, 61, y, 4, 2, '#1f1b2e');
      pxRect(ctx, 68, y, 4, 2, '#352f4d');
    }
    // Iconic horned crimson pagoda roof on central tower
    pxRect(ctx, 56, 9, 22, 2, '#7f1d1d');
    pxRect(ctx, 55, 8, 2, 2, '#991b1b'); // upturned left horn
    pxRect(ctx, 77, 8, 2, 2, '#991b1b'); // upturned right horn
    pxRect(ctx, 59, 7, 16, 2, '#991b1b');
    pxRect(ctx, 62, 5, 10, 2, '#7f1d1d');
    pxRect(ctx, 65, 3, 4, 2, '#991b1b');
    // Golden/bone castle roof spikes & fluttering crimson flag
    pxRect(ctx, 55, 7, 1, 1, '#fde047');
    pxRect(ctx, 78, 7, 1, 1, '#fde047');
    pxRect(ctx, 66, 1, 1, 3, '#cbd5e1');
    pxRect(ctx, 67, 1, 5, 2, '#dc2626');
    pxRect(ctx, 67, 1, 3, 1, '#f97316');
    // Menacing glowing fiery twin windows on central tower
    [62, 69].forEach(wx => {
      pxRect(ctx, wx, 13, 3, 5, '#120f1c');
      pxRect(ctx, wx + 1, 14, 1, 3, '#f97316');
      pxRect(ctx, wx + 1, 16, 1, 1, '#fef08a');
    });
    // Left & Right flanking spiked fortress towers
    [43, 83].forEach(tx => {
      pxRect(ctx, tx, 15, 8, 26, '#2d2842');
      pxRect(ctx, tx, 15, 1, 26, '#474063');
      pxRect(ctx, tx + 7, 15, 1, 26, '#14111f');
      for (let y = 17; y < 39; y += 4) {
        pxRect(ctx, tx + 2, y, 4, 2, '#211d30');
      }
      // Pointed crimson turret roof with horned eaves
      pxRect(ctx, tx - 1, 14, 10, 2, '#7f1d1d');
      pxRect(ctx, tx - 2, 13, 2, 1, '#991b1b');
      pxRect(ctx, tx + 8, 13, 2, 1, '#991b1b');
      pxRect(ctx, tx + 1, 12, 6, 2, '#991b1b');
      pxRect(ctx, tx + 2, 10, 4, 2, '#7f1d1d');
      pxRect(ctx, tx + 3, 8, 2, 2, '#cbd5e1'); // turret spike
      // Glowing fiery slit window
      pxRect(ctx, tx + 3, 21, 2, 6, '#120f1c');
      pxRect(ctx, tx + 3, 22, 2, 4, '#ea580c');
      pxRect(ctx, tx + 3, 24, 2, 2, '#fef08a');
    });
    // Hanging iron chains between outer towers and central keep
    for (let i = 0; i < 8; i++) {
      const sag = Math.round(Math.sin((i / 7) * Math.PI) * 3);
      pxRect(ctx, 51 + i, 16 + sag, 1, 1, (i % 2 === 0) ? '#94a3b8' : '#475569');
      pxRect(ctx, 75 + i, 16 + sag, 1, 1, (i % 2 === 0) ? '#94a3b8' : '#475569');
    }
    // Grand fiery arched castle gate with iron spikes & portcullis
    pxCircle(ctx, 67, 32, 7, '#474263');
    pxRect(ctx, 60, 32, 15, 9, '#474263');
    pxCircle(ctx, 67, 32, 5, '#120f1c');
    pxRect(ctx, 62, 32, 11, 9, '#120f1c');
    for (let gy = 28; gy <= 40; gy++) {
      const col = gy > 37 ? '#fef08a' : (gy > 34 ? '#facc15' : (gy > 31 ? '#f97316' : '#dc2626'));
      for (let gx = 63; gx <= 71; gx++) {
        if (gy >= 32 || ((gx - 67) * (gx - 67) + (gy - 32) * (gy - 32) <= 16)) {
          pxRect(ctx, gx, gy, 1, 1, col);
        }
      }
    }
    // Portcullis iron bars & arch spikes
    pxRect(ctx, 65, 28, 1, 13, '#18181b');
    pxRect(ctx, 69, 28, 1, 13, '#18181b');
    pxRect(ctx, 63, 33, 9, 1, '#18181b');
    pxRect(ctx, 63, 37, 9, 1, '#18181b');
    [[61, 27], [67, 24], [73, 27]].forEach(([sx, sy]) => {
      pxRect(ctx, sx, sy, 1, 2, '#cbd5e1');
    });
    // Twin flaming braziers flanking the castle gate
    [55, 78].forEach(bx => {
      pxCircle(ctx, bx, 34, 5, 'rgba(249, 115, 22, 0.22)');
      pxRect(ctx, bx - 1, 36, 3, 5, '#334155');
      pxRect(ctx, bx - 1, 35, 3, 1, '#64748b');
      pxRect(ctx, bx - 1, 33, 3, 2, '#f97316');
      pxRect(ctx, bx, 32, 1, 2, '#fef08a');
    });
    // Arched stone drawbridge spanning across the lava from left to the castle island
    [2, 20, 36].forEach(px => {
      pxRect(ctx, px, 47, 5, 6, '#334155');
      pxRect(ctx, px, 47, 1, 6, '#64748b');
      pxRect(ctx, px + 4, 47, 1, 6, '#0f172a');
    });
    pxRect(ctx, 0, 44, 56, 4, '#475569');
    pxRect(ctx, 0, 44, 56, 1, '#94a3b8');
    pxRect(ctx, 0, 47, 56, 1, '#1e293b');
    for (let x = 0; x < 54; x += 6) {
      pxRect(ctx, x, 45, 5, 2, (x % 12 === 0) ? '#64748b' : '#475569');
      pxRect(ctx, x + 5, 45, 1, 2, '#1e293b');
    }
    // Bridge stone posts with glowing flame braziers
    [7, 29].forEach(bx => {
      pxCircle(ctx, bx + 1, 41, 4, 'rgba(250, 204, 21, 0.20)');
      pxRect(ctx, bx, 42, 3, 2, '#64748b');
      pxRect(ctx, bx, 40, 3, 2, '#f97316');
      pxRect(ctx, bx + 1, 39, 1, 2, '#fef08a');
    });
    // Bubbling molten lava moat along the bottom
    pxRect(ctx, 0, 50, 96, 10, '#dc2626');
    for (let x = 0; x < 96; x++) {
      const wave = Math.round(Math.sin(x * 0.24) * 1);
      pxRect(ctx, x, 49 + wave, 1, 2, '#f97316');
      pxRect(ctx, x, 49 + wave, 1, 1, (x % 3 === 0) ? '#fef08a' : '#facc15');
    }
    // Swirling molten magma ribbons
    [[5, 54, 15], [27, 56, 17], [51, 53, 18], [75, 56, 16], [14, 58, 13], [60, 58, 15]].forEach(([lx, ly, lw]) => {
      pxRect(ctx, lx, ly, lw, 2, '#f97316');
      pxRect(ctx, lx + 2, ly, Math.max(2, lw - 5), 1, '#facc15');
    });
    // Bubbling lava domes & floating embers
    [[13, 49], [33, 50], [58, 49], [82, 49]].forEach(([bx, by]) => {
      pxCircle(ctx, bx, by, 2, '#f97316');
      pxRect(ctx, bx - 1, by - 1, 2, 1, '#fef08a');
      pxRect(ctx, bx + 1, by - 4, 1, 1, '#facc15');
    });
    [[24, 22], [35, 17], [50, 11], [82, 22], [92, 16]].forEach(([ex, ey]) => {
      pxRect(ctx, ex, ey, 1, 1, '#facc15');
    });
  } else if (sceneId === 'scene-mansion') {
    // Minecraft Woodland Mansion (Interior)
    // Dark oak ceiling & beams
    pxRect(ctx, 0, 0, 96, 8, '#3b2314');
    for (let y = 0; y < 8; y += 2) {
      pxRect(ctx, 0, y, 96, 1, y === 6 ? '#24140a' : '#4a2d1a');
    }
    for (let x = 0; x < 96; x += 8) {
      pxRect(ctx, x, 6, 4, 2, '#2a180d');
    }
    // Birch plank interior walls
    pxRect(ctx, 0, 8, 96, 30, '#e8d9b0');
    for (let y = 8; y < 38; y += 2) {
      pxRect(ctx, 0, y, 96, 1, (y % 4 === 0) ? '#dcc898' : '#e8d9b0');
      const off = (y % 4 === 0) ? 0 : 4;
      for (let x = off; x < 96; x += 8) pxRect(ctx, x, y, 1, 2, '#cbb580');
    }
    // Cobblestone mansion wall baseboard trim (4x4 blocks)
    for (let x = 0; x < 96; x += 4) {
      pxRect(ctx, x, 38, 4, 4, ((x >> 2) & 1) ? '#64748b' : '#475569');
      pxRect(ctx, x, 38, 4, 1, '#94a3b8');
      pxRect(ctx, x + 1, 40, 2, 1, '#334155');
    }
    // Dark oak vertical pillars
    [0, 24, 68, 91].forEach((px, idx) => {
      const pw = (idx === 0 || idx === 3) ? 5 : 4;
      pxRect(ctx, px, 7, pw, 35, '#3b2314');
      pxRect(ctx, px + 1, 7, 1, 35, '#4e301c');
      pxRect(ctx, px + pw - 1, 7, 1, 35, '#24140a');
    });
    // Left Bookshelf wall (blocky Minecraft oak bookshelves)
    pxRect(ctx, 6, 11, 17, 27, '#8b5a2b');
    const bookColors = ['#dc2626', '#2563eb', '#16a34a', '#eab308', '#9333ea', '#0d9488', '#ea580c', '#f8fafc'];
    for (let row = 0; row < 4; row++) {
      const sy = 12 + row * 6;
      pxRect(ctx, 7, sy, 15, 1, '#b47b44'); // top oak plank
      pxRect(ctx, 7, sy + 1, 15, 4, '#27190e'); // shelf interior
      for (let bx = 0; bx < 7; bx++) {
        const col = bookColors[(row * 5 + bx * 3) % bookColors.length];
        const bh = (bx + row) % 3 === 0 ? 3 : 4;
        pxRect(ctx, 8 + bx * 2, sy + 1 + (4 - bh), 2, bh, col);
        pxRect(ctx, 8 + bx * 2, sy + 2, 1, 1, 'rgba(255,255,255,0.35)');
      }
      pxRect(ctx, 7, sy + 5, 15, 1, '#6b4423');
    }
    // Tall blocky center window showing night sky & square Minecraft moon
    pxRect(ctx, 36, 10, 24, 26, '#3b2314');
    pxRect(ctx, 37, 11, 22, 24, '#24140a');
    pxRect(ctx, 38, 12, 20, 22, '#0f172a');
    pxRect(ctx, 38, 25, 20, 9, '#1e293b');
    // Square Minecraft moon inside window
    pxRect(ctx, 50, 14, 6, 6, '#f8fafc');
    pxRect(ctx, 51, 15, 2, 2, '#cbd5e1');
    pxRect(ctx, 54, 18, 1, 1, '#cbd5e1');
    // Square night stars
    [[40, 14], [44, 17], [41, 21], [55, 22]].forEach(([sx, sy]) => {
      pxRect(ctx, sx, sy, 1, 1, '#e2e8f0');
    });
    // Dark spruce trees silhouette outside window
    pxRect(ctx, 39, 28, 6, 6, '#14532d');
    pxRect(ctx, 41, 26, 2, 2, '#166534');
    pxRect(ctx, 51, 27, 6, 7, '#14532d');
    pxRect(ctx, 53, 25, 2, 2, '#166534');
    // Glass glint & dark oak window mullions
    pxRect(ctx, 40, 13, 2, 1, 'rgba(226, 232, 240, 0.35)');
    pxRect(ctx, 41, 14, 2, 1, 'rgba(226, 232, 240, 0.25)');
    pxRect(ctx, 47, 12, 2, 22, '#3b2314');
    pxRect(ctx, 38, 22, 20, 2, '#3b2314');
    // Illager Banner on right birch wall
    pxRect(ctx, 75, 11, 12, 2, '#3b2314'); // hanging wooden bar
    pxRect(ctx, 76, 13, 10, 16, '#94a3b8'); // banner cloth base
    pxRect(ctx, 76, 13, 10, 3, '#334155'); // dark hood top
    pxRect(ctx, 76, 13, 1, 16, '#1e293b'); // dark left trim
    pxRect(ctx, 85, 13, 1, 16, '#1e293b'); // dark right trim
    pxRect(ctx, 77, 16, 8, 2, '#0f172a'); // furrowed illager unibrow
    pxRect(ctx, 77, 18, 2, 2, '#ffffff'); // left eye white
    pxRect(ctx, 78, 18, 1, 2, '#38bdf8'); // left cyan pupil
    pxRect(ctx, 83, 18, 2, 2, '#ffffff'); // right eye white
    pxRect(ctx, 83, 18, 1, 2, '#38bdf8'); // right cyan pupil
    pxRect(ctx, 80, 18, 2, 5, '#64748b'); // blocky illager nose
    pxRect(ctx, 80, 18, 1, 4, '#cbd5e1'); // nose highlight
    pxRect(ctx, 77, 23, 8, 6, '#1e293b'); // dark cloak lower
    pxRect(ctx, 79, 25, 4, 2, '#475569'); // tunic clasp accent
    // Wooden Minecraft chest under the banner
    pxRect(ctx, 76, 32, 10, 6, '#a16207');
    pxRect(ctx, 76, 32, 10, 1, '#78350f');
    pxRect(ctx, 76, 34, 10, 1, '#451a03');
    pxRect(ctx, 76, 37, 10, 1, '#451a03');
    pxRect(ctx, 80, 33, 2, 3, '#e2e8f0'); // silver chest latch
    // Hanging Minecraft lanterns on chains
    [32, 63].forEach(lx => {
      pxCircle(ctx, lx, 16, 7, 'rgba(250, 204, 21, 0.14)');
      pxRect(ctx, lx, 8, 1, 5, '#475569');
      pxRect(ctx, lx - 1, 13, 3, 1, '#1e293b');
      pxRect(ctx, lx - 2, 14, 5, 5, '#1e293b');
      pxRect(ctx, lx - 1, 15, 3, 3, '#f97316');
      pxRect(ctx, lx, 15, 1, 2, '#fef08a');
    });
    // Wall torches on inner dark oak pillars
    [25, 69].forEach(tx => {
      pxCircle(ctx, tx + 1, 23, 6, 'rgba(250, 204, 21, 0.14)');
      pxRect(ctx, tx, 24, 2, 5, '#78350f');
      pxRect(ctx, tx, 22, 2, 2, '#f97316');
      pxRect(ctx, tx, 21, 2, 1, '#fef08a');
    });
    // Dark oak plank floor
    for (let y = 42; y < 60; y += 3) {
      for (let x = 0; x < 96; x += 6) {
        const alt = (((x / 6) | 0) + ((y / 3) | 0)) & 1;
        pxRect(ctx, x, y, 6, 3, alt ? '#3b2314' : '#4a2d1a');
        pxRect(ctx, x, y, 6, 1, '#2a180d');
      }
    }
    // Iconic Woodland Mansion red-and-white carpet running down the hall
    for (let y = 42; y < 60; y++) {
      const t = (y - 42) / 17;
      const halfW = Math.round(16 + t * 14);
      const borderW = Math.round(3 + t * 2);
      const whiteW = Math.round(2 + t * 2);
      const left = 48 - halfW;
      pxRect(ctx, left, y, halfW * 2, 1, '#b91c1c'); // outer crimson border
      pxRect(ctx, left + borderW, y, (halfW - borderW) * 2, 1, (y % 2 === 0) ? '#f8fafc' : '#e2e8f0'); // crisp white stripe
      const innerHalf = halfW - borderW - whiteW;
      if (innerHalf > 0) {
        pxRect(ctx, 48 - innerHalf, y, innerHalf * 2, 1, (y % 2 === 0) ? '#dc2626' : '#b91c1c'); // rich red center runner
      }
    }
  } else if (sceneId === 'scene-lake') {
    // 🏞️ Lake — bright sky, clouds, pine hills, grassy shore, reeds/cattails, wooden jetty & sparkling lake with lily pads
    // Bright sky bands
    pxRect(ctx, 0, 0, 96, 8, '#38bdf8');
    pxRect(ctx, 0, 8, 96, 8, '#7dd3fc');
    pxRect(ctx, 0, 16, 96, 12, '#bae6fd');
    // Warm sun & gentle halo
    pxCircle(ctx, 81, 8, 7, 'rgba(254, 240, 138, 0.28)');
    pxCircle(ctx, 81, 8, 4, '#fde047');
    pxCircle(ctx, 81, 8, 2, '#fef9c3');
    // Fluffy pixel clouds
    pxCloud(ctx, 9, 5, 1, '#ffffff', '#e0f2fe');
    pxCloud(ctx, 43, 6, 1, '#ffffff', '#e0f2fe');
    // Distant misty pine-covered hills (smooth organic rolling slopes)
    for (let x = 0; x < 96; x++) {
      const h1 = Math.round(20 + Math.sin(x * 0.065) * 3 + Math.cos(x * 0.13) * 1.2);
      pxRect(ctx, x, h1, 1, 31 - h1, '#0f766e');
      pxRect(ctx, x, h1, 1, 1, '#115e59');
      const h2 = Math.round(24 + Math.sin(x * 0.085 + 1.9) * 2.4);
      pxRect(ctx, x, h2, 1, 31 - h2, '#15803d');
    }
    // Crisp layered pine trees lining the distant hills
    [
      [4, 15], [10, 17], [17, 15], [24, 18], [32, 19],
      [54, 18], [62, 16], [70, 17], [84, 15], [91, 17]
    ].forEach(([tx, ty]) => {
      pxRect(ctx, tx + 2, ty + 9, 2, 3, '#5c3a21');
      pxRect(ctx, tx + 2, ty, 2, 2, '#14532d');
      pxRect(ctx, tx + 1, ty + 2, 4, 2, '#064e3b');
      pxRect(ctx, tx, ty + 4, 6, 3, '#14532d');
      pxRect(ctx, tx - 1, ty + 7, 8, 3, '#064e3b');
      // Sun-kissed right highlight
      pxRect(ctx, tx + 3, ty + 2, 1, 2, '#16a34a');
      pxRect(ctx, tx + 4, ty + 4, 2, 2, '#16a34a');
      pxRect(ctx, tx + 4, ty + 7, 2, 2, '#15803d');
    });
    // Calm sparkling blue lake water filling the lower half
    pxRect(ctx, 0, 30, 96, 6, '#38bdf8');
    pxRect(ctx, 0, 36, 96, 8, '#0ea5e9');
    pxRect(ctx, 0, 44, 96, 8, '#0284c7');
    pxRect(ctx, 0, 52, 96, 8, '#0369a1');
    // Soft shoreline shadow & gentle pine reflections
    [[26, 31, 12], [44, 31, 15], [63, 31, 10]].forEach(([rx, ry, rw]) => {
      pxRect(ctx, rx, ry, rw, 1, 'rgba(15, 118, 110, 0.20)');
      pxRect(ctx, rx + 2, ry + 1, rw - 4, 1, 'rgba(15, 118, 110, 0.12)');
    });
    // Sunlit water shimmer column on right
    [[77, 32, 8], [75, 35, 11], [78, 38, 7], [76, 41, 6], [79, 45, 4]].forEach(([sx, sy, sw]) => {
      pxRect(ctx, sx, sy, sw, 1, '#fef9c3');
    });
    // Calm sparkling ripples across the lake
    [
      [34, 34, 5], [48, 33, 6], [62, 35, 5], [38, 40, 7], [55, 39, 5],
      [28, 46, 6], [46, 44, 5], [68, 43, 6], [18, 51, 6], [42, 52, 5],
      [62, 55, 7], [82, 50, 5], [32, 57, 6], [74, 57, 5]
    ].forEach(([rx, ry, rw], i) => {
      pxRect(ctx, rx, ry, rw, 1, i % 3 === 0 ? '#ffffff' : '#bae6fd');
      pxRect(ctx, rx + 1, ry + 1, Math.max(2, rw - 2), 1, 'rgba(224, 242, 254, 0.45)');
    });
    // Grassy shoreline curving around the far bank and coves
    for (let x = 0; x < 96; x++) {
      let bankBottom = 30;
      if (x < 24) bankBottom = Math.round(35 - (x / 24) * 5);
      else if (x > 74) bankBottom = Math.round(30 + ((x - 74) / 22) * 5);
      else bankBottom = Math.round(29 + Math.sin(x * 0.16) * 1);
      pxRect(ctx, x, 26, 1, bankBottom - 26, '#22c55e');
      pxRect(ctx, x, 26, 1, 2, '#4ade80');
      pxRect(ctx, x, bankBottom - 2, 1, 2, '#16a34a');
      pxRect(ctx, x, bankBottom, 1, 1, '#a16207'); // earthy water edge
    }
    // Small grassy bank corner on bottom-left foreground
    for (let y = 52; y < 60; y++) {
      const w = Math.round(4 + (y - 52) * 1.4);
      pxRect(ctx, 0, y, w, 1, y < 54 ? '#4ade80' : '#16a34a');
      pxRect(ctx, w, y, 1, 1, '#a16207');
    }
    // Small wooden jetty / pier extending from the left shore
    // Submerged support pilings with gentle water ripple rings
    [4, 12, 20, 27].forEach(px => {
      pxRect(ctx, px, 35, 2, 10, '#78350f');
      pxRect(ctx, px + 1, 35, 1, 10, '#451a03');
      pxRect(ctx, px - 1, 44, 4, 1, '#bae6fd');
      pxRect(ctx, px, 45, 2, 1, 'rgba(255, 255, 255, 0.7)');
    });
    // Pier horizontal deck & plank seams
    pxRect(ctx, 0, 36, 30, 5, '#b45309');
    pxRect(ctx, 0, 36, 30, 1, '#f59e0b'); // sunlit top edge
    pxRect(ctx, 0, 37, 30, 2, '#d97706'); // deck planks
    pxRect(ctx, 0, 40, 30, 1, '#78350f'); // shaded underside trim
    for (let x = 2; x < 30; x += 3) {
      pxRect(ctx, x, 36, 1, 4, '#78350f');
    }
    // Bollard posts rising slightly above the pier deck
    [4, 12, 20, 27].forEach(px => {
      pxRect(ctx, px, 33, 2, 3, '#92400e');
      pxRect(ctx, px, 33, 2, 1, '#f59e0b');
      pxRect(ctx, px + 1, 34, 1, 2, '#5c3a21');
    });
    // Reeds & cattails along left and right shorelines
    [
      [2, 26, 9, true], [5, 28, 7, false], [8, 25, 9, true], [14, 27, 7, false],
      [3, 47, 8, true], [6, 49, 7, false], [9, 50, 7, true],
      [81, 27, 7, false], [84, 25, 9, true], [88, 26, 8, false], [91, 24, 10, true], [94, 27, 8, false]
    ].forEach(([rx, ry, rh, hasCattail]) => {
      pxRect(ctx, rx, ry, 1, rh, '#15803d');
      pxRect(ctx, rx + 1, ry + 2, 1, Math.max(2, rh - 3), '#22c55e');
      if (hasCattail) {
        pxRect(ctx, rx, ry - 1, 1, 1, '#4ade80'); // tip
        pxRect(ctx, rx, ry, 2, 4, '#78350f');     // brown cattail head
        pxRect(ctx, rx, ry + 1, 1, 2, '#92400e'); // highlight
      }
    });
    // Floating lily pads & blooming pink water lilies
    [
      [38, 48, 6, 3, false], [51, 53, 6, 3, true], [65, 46, 5, 2, true],
      [78, 53, 6, 3, false], [30, 55, 5, 2, false]
    ].forEach(([lx, ly, lw, lh, hasFlower]) => {
      pxRect(ctx, lx, ly, lw, lh, '#15803d');
      pxRect(ctx, lx + 1, ly, lw - 2, 1, '#4ade80');
      pxRect(ctx, lx + 1, ly + 1, lw - 2, Math.max(1, lh - 1), '#22c55e');
      pxRect(ctx, lx + lw - 1, ly, 1, 1, '#0284c7'); // classic lily pad notch
      if (hasFlower) {
        pxRect(ctx, lx + 1, ly - 1, 3, 2, '#f472b6');
        pxRect(ctx, lx + 2, ly - 2, 1, 1, '#fbcfe8');
        pxRect(ctx, lx + 2, ly - 1, 1, 1, '#fef08a');
      }
    });
  } else if (sceneId === 'scene-snowyvillage') {
    // ❄️ Snowy Village — winter twilight sky, falling snowflakes, snow-dusted pines, cosy cottages, snowy path & snowman
    // Crisp winter twilight sky bands
    pxRect(ctx, 0, 0, 96, 8, '#172554');
    pxRect(ctx, 0, 8, 96, 9, '#1e3a8a');
    pxRect(ctx, 0, 17, 96, 9, '#1d4ed8');
    pxRect(ctx, 0, 26, 96, 7, '#3b82f6');
    pxRect(ctx, 0, 33, 96, 5, '#93c5fd');
    // Glowing winter crescent moon top-left
    pxCircle(ctx, 11, 8, 6, 'rgba(224, 242, 254, 0.16)');
    pxCircle(ctx, 11, 8, 4, '#fef9c3');
    pxCircle(ctx, 13, 7, 3, '#172554');
    // Crisp twilight stars
    [[26, 5], [38, 8], [52, 4], [67, 7], [81, 5], [90, 10], [45, 13], [74, 13]].forEach(([sx, sy]) => {
      pxRect(ctx, sx, sy, 1, 1, '#e0f2fe');
    });
    // Distant snow-covered alpine hills
    for (let x = 0; x < 96; x++) {
      const mh = Math.round(28 + Math.sin(x * 0.075 + 0.6) * 4 + Math.cos(x * 0.15) * 1.4);
      pxRect(ctx, x, mh, 1, 38 - mh, '#cbd5e1');
      pxRect(ctx, x, mh, 1, 2, '#f8fafc');
      if (Math.cos(x * 0.075 + 0.6) > 0) {
        pxRect(ctx, x, mh + 2, 1, Math.max(1, 36 - mh), '#93c5fd');
      }
    }
    // Rolling snowy village ground
    pxRect(ctx, 0, 36, 96, 6, '#dbeafe');
    pxRect(ctx, 0, 42, 96, 8, '#f1f5f9');
    pxRect(ctx, 0, 50, 96, 10, '#ffffff');
    // Soft snowdrift shadows
    for (let x = 0; x < 96; x++) {
      const d1 = Math.round(43 + Math.sin(x * 0.1) * 1.5);
      pxRect(ctx, x, d1, 1, 1, '#bfdbfe');
      const d2 = Math.round(52 + Math.cos(x * 0.09) * 1.5);
      pxRect(ctx, x, d2, 1, 1, '#e2e8f0');
    }
    // Winding snowy village path opening cleanly between the cottages
    for (let y = 37; y < 60; y++) {
      const t = (y - 37) / 22;
      const cx = Math.round(48 + Math.sin((y - 37) * 0.22) * 4);
      const halfW = Math.round(2 + t * 8);
      pxRect(ctx, cx - halfW - 1, y, (halfW + 1) * 2, 1, '#93c5fd');
      pxRect(ctx, cx - halfW, y, halfW * 2, 1, (y % 2 === 0) ? '#cbd5e1' : '#e2e8f0');
      if (y % 3 === 0) {
        pxRect(ctx, cx - halfW + 2, y, Math.max(2, halfW - 2), 1, '#94a3b8');
      }
    }
    // Snow-dusted pine trees framing the cottages and snowy path
    [
      [4, 21], [10, 24], [37, 22], [53, 23], [83, 21], [90, 24]
    ].forEach(([tx, ty]) => {
      pxRect(ctx, tx + 2, ty + 11, 2, 4, '#78350f');
      // Pine foliage tiers
      pxRect(ctx, tx + 2, ty, 2, 2, '#064e3b');
      pxRect(ctx, tx + 1, ty + 2, 4, 3, '#14532d');
      pxRect(ctx, tx, ty + 5, 6, 3, '#065f46');
      pxRect(ctx, tx - 1, ty + 8, 8, 3, '#064e3b');
      // Crisp snow dusting resting on each tier
      pxRect(ctx, tx + 2, ty, 2, 1, '#ffffff');
      pxRect(ctx, tx + 1, ty + 2, 4, 1, '#f8fafc');
      pxRect(ctx, tx, ty + 5, 6, 1, '#e0f2fe');
      pxRect(ctx, tx - 1, ty + 8, 8, 1, '#f8fafc');
    });
    // Left cosy cottage with snowy roof, chimney smoke & glowing windows
    // Brick chimney & gentle smoke wisps
    pxRect(ctx, 28, 18, 4, 7, '#991b1b');
    pxRect(ctx, 28, 18, 4, 1, '#ffffff'); // chimney snow rim
    pxRect(ctx, 29, 20, 2, 1, '#b91c1c');
    [[29, 16, '#e2e8f0'], [30, 14, '#cbd5e1'], [29, 12, 'rgba(226, 232, 240, 0.75)'], [31, 10, 'rgba(226, 232, 240, 0.55)'], [30, 8, 'rgba(226, 232, 240, 0.35)']].forEach(([sx, sy, col]) => {
      pxRect(ctx, sx, sy, 2, 1, col);
    });
    // Warm timbered cottage body
    pxRect(ctx, 15, 29, 19, 12, '#fef3c7');
    pxRect(ctx, 15, 29, 1, 12, '#78350f');
    pxRect(ctx, 33, 29, 1, 12, '#78350f');
    pxRect(ctx, 15, 39, 19, 2, '#94a3b8'); // stone foundation
    pxRect(ctx, 15, 29, 19, 1, '#78350f');
    // Pitched snowy gable roof
    for (let row = 0; row < 9; row++) {
      const rw = 4 + row * 2;
      const rx = 24 - Math.floor(rw / 2);
      pxRect(ctx, rx, 20 + row, rw, 1, row === 8 ? '#7f1d1d' : (row < 3 ? '#ffffff' : '#f1f5f9'));
      pxRect(ctx, rx, 20 + row, 2, 1, '#ffffff');
      pxRect(ctx, rx + rw - 2, 20 + row, 2, 1, '#dbeafe');
    }
    pxRect(ctx, 14, 28, 21, 1, '#ffffff'); // thick snowy eaves
    pxRect(ctx, 14, 29, 21, 1, '#bae6fd'); // frosty overhang shadow
    // Glowing warm attic window
    pxRect(ctx, 23, 24, 3, 3, '#78350f');
    pxRect(ctx, 24, 25, 1, 1, '#fef08a');
    // Cosy wooden front door
    pxRect(ctx, 23, 34, 4, 7, '#78350f');
    pxRect(ctx, 24, 35, 2, 6, '#92400e');
    pxRect(ctx, 26, 37, 1, 1, '#facc15');
    // Warm glowing yellow windows with subtle glow halo
    [17, 28].forEach(wx => {
      pxCircle(ctx, wx + 2, 34, 4, 'rgba(250, 204, 21, 0.22)');
      pxRect(ctx, wx, 32, 4, 4, '#78350f');
      pxRect(ctx, wx + 1, 33, 2, 2, '#facc15');
      pxRect(ctx, wx + 1, 33, 1, 1, '#fef08a');
      pxRect(ctx, wx, 36, 4, 1, '#ffffff'); // snowy sill
    });
    // Right cosy cottage with snowy roof, stone chimney & glowing windows
    pxRect(ctx, 63, 19, 3, 7, '#64748b');
    pxRect(ctx, 63, 19, 3, 1, '#ffffff');
    [[64, 17, '#e2e8f0'], [65, 15, '#cbd5e1'], [64, 13, 'rgba(226, 232, 240, 0.7)'], [66, 11, 'rgba(226, 232, 240, 0.45)']].forEach(([sx, sy, col]) => {
      pxRect(ctx, sx, sy, 2, 1, col);
    });
    // Warm log-cabin walls
    pxRect(ctx, 61, 30, 17, 11, '#b45309');
    for (let y = 32; y < 40; y += 2) pxRect(ctx, 61, y, 17, 1, '#92400e');
    pxRect(ctx, 61, 30, 1, 11, '#78350f');
    pxRect(ctx, 77, 30, 1, 11, '#78350f');
    // Snowy pitched roof
    for (let row = 0; row < 8; row++) {
      const rw = 4 + row * 2;
      const rx = 69 - Math.floor(rw / 2);
      pxRect(ctx, rx, 22 + row, rw, 1, row === 7 ? '#78350f' : '#f8fafc');
      pxRect(ctx, rx + rw - 2, 22 + row, 2, 1, '#dbeafe');
    }
    pxRect(ctx, 60, 29, 19, 1, '#ffffff');
    pxRect(ctx, 60, 30, 19, 1, '#bae6fd');
    // Door & glowing windows
    pxRect(ctx, 68, 35, 3, 6, '#78350f');
    pxRect(ctx, 70, 38, 1, 1, '#fde047');
    [63, 72].forEach(wx => {
      pxCircle(ctx, wx + 2, 35, 4, 'rgba(250, 204, 21, 0.22)');
      pxRect(ctx, wx, 33, 4, 4, '#5c3a21');
      pxRect(ctx, wx + 1, 34, 2, 2, '#facc15');
      pxRect(ctx, wx + 1, 34, 1, 1, '#fef08a');
      pxRect(ctx, wx, 37, 4, 1, '#ffffff');
    });
    // Small cheerful snowman in foreground right (with crisp icy-blue outline & shading)
    pxRect(ctx, 77, 55, 11, 1, '#93c5fd'); // ground shadow
    // Crisp icy-blue contour so snowman reads vividly against snow
    pxCircle(ctx, 82, 51, 4, '#93c5fd');
    pxCircle(ctx, 82, 47, 3, '#93c5fd');
    pxCircle(ctx, 82, 43, 3, '#93c5fd');
    // Shaded right/bottom snowballs + bright sunlit snow fronts
    pxCircle(ctx, 82, 51, 3, '#dbeafe');
    pxCircle(ctx, 81, 51, 2, '#ffffff');
    pxRect(ctx, 81, 49, 2, 4, '#ffffff');
    pxCircle(ctx, 82, 47, 2, '#dbeafe');
    pxRect(ctx, 80, 46, 3, 2, '#ffffff');
    pxCircle(ctx, 82, 43, 2, '#dbeafe');
    pxRect(ctx, 80, 42, 3, 2, '#ffffff');
    // Stick arms
    pxRect(ctx, 76, 46, 4, 1, '#78350f');
    pxRect(ctx, 76, 45, 1, 1, '#78350f');
    pxRect(ctx, 85, 46, 4, 1, '#78350f');
    pxRect(ctx, 88, 45, 1, 1, '#78350f');
    // Red scarf
    pxRect(ctx, 80, 45, 5, 1, '#ef4444');
    pxRect(ctx, 84, 46, 1, 2, '#dc2626');
    // Coal eyes, buttons & orange carrot nose
    pxRect(ctx, 81, 42, 1, 1, '#0f172a');
    pxRect(ctx, 83, 42, 1, 1, '#0f172a');
    pxRect(ctx, 82, 43, 3, 1, '#f97316'); // carrot nose
    pxRect(ctx, 82, 47, 1, 1, '#0f172a');
    pxRect(ctx, 82, 50, 1, 1, '#0f172a');
    // Tiny black top hat
    pxRect(ctx, 79, 40, 7, 1, '#1e293b');
    pxRect(ctx, 80, 37, 5, 3, '#1e293b');
    pxRect(ctx, 80, 39, 5, 1, '#ef4444'); // red hat ribbon
    // Gentle falling pixel snowflakes across sky and village
    const flakes = [
      [5, 4], [19, 11], [31, 6], [42, 15], [56, 8], [71, 5], [86, 12], [93, 4],
      [9, 18], [24, 17], [36, 12], [49, 19], [60, 14], [78, 17], [89, 19],
      [3, 31], [14, 26], [39, 32], [51, 30], [58, 26], [79, 31], [94, 33],
      [8, 44], [21, 47], [34, 45], [56, 46], [69, 49], [91, 44], [13, 55], [64, 56]
    ];
    flakes.forEach(([fx, fy], i) => {
      pxRect(ctx, fx, fy, 1, 1, i % 3 === 0 ? '#e0f2fe' : '#ffffff');
    });
    // Three slightly larger delicate plus-shaped snowflakes high in sky
    [[22, 7], [58, 10], [82, 9]].forEach(([fx, fy]) => {
      pxRect(ctx, fx, fy, 1, 1, '#ffffff');
      pxRect(ctx, fx - 1, fy, 1, 1, 'rgba(255, 255, 255, 0.55)');
      pxRect(ctx, fx + 1, fy, 1, 1, 'rgba(255, 255, 255, 0.55)');
      pxRect(ctx, fx, fy - 1, 1, 1, 'rgba(255, 255, 255, 0.55)');
      pxRect(ctx, fx, fy + 1, 1, 1, 'rgba(255, 255, 255, 0.55)');
    });
  } else if (sceneId === 'scene-chemicalplant') {
    // 🧪 Sonic Chemical Plant Zone — nighttime industrial skyline, metallic girders, checkered platforms, hazard stripes, pipes & glowing pink liquid
    // Deep Sonic 2 indigo/purple night sky
    pxRect(ctx, 0, 0, 96, 10, '#09091f');
    pxRect(ctx, 0, 10, 96, 11, '#141038');
    pxRect(ctx, 0, 21, 96, 13, '#1f1754');
    pxRect(ctx, 0, 34, 96, 15, '#2c1d6b');
    // Distant night stars
    [[7, 4], [18, 7], [33, 3], [48, 6], [62, 4], [79, 7], [91, 3], [27, 9]].forEach(([sx, sy]) => {
      pxRect(ctx, sx, sy, 1, 1, '#c7d2fe');
    });
    // Dark-blue & purple industrial skyscrapers skyline
    const towers = [
      { x: 1, y: 14, w: 12, body: '#1e1b4b', shade: '#131130', win: '#38bdf8', spire: true },
      { x: 14, y: 8, w: 13, body: '#2e1065', shade: '#1b093d', win: '#facc15', spire: false },
      { x: 28, y: 17, w: 11, body: '#172554', shade: '#0f172a', win: '#f472b6', spire: true },
      { x: 40, y: 11, w: 14, body: '#312e81', shade: '#1e1b4b', win: '#38bdf8', spire: false },
      { x: 56, y: 7, w: 13, body: '#1e3a8a', shade: '#172554', win: '#facc15', spire: true },
      { x: 70, y: 13, w: 12, body: '#2e1065', shade: '#1a0a38', win: '#38bdf8', spire: false },
      { x: 83, y: 16, w: 13, body: '#1e1b4b', shade: '#0f172a', win: '#f472b6', spire: false }
    ];
    towers.forEach(t => {
      if (t.spire) {
        const sx = t.x + Math.floor(t.w / 2);
        pxRect(ctx, sx, t.y - 4, 1, 4, '#64748b');
        pxRect(ctx, sx, t.y - 5, 1, 1, '#ec4899'); // red/pink aircraft beacon
      }
      pxRect(ctx, t.x, t.y, t.w, 49 - t.y, t.body);
      pxRect(ctx, t.x + t.w - 2, t.y, 2, 49 - t.y, t.shade);
      pxRect(ctx, t.x, t.y, t.w, 1, '#4f46e5'); // roof edge glint
      // Lit skyscraper window grids
      for (let wy = t.y + 3; wy < 42; wy += 4) {
        for (let wx = t.x + 2; wx < t.x + t.w - 3; wx += 3) {
          if (((wx + wy) % 5) !== 0) {
            pxRect(ctx, wx, wy, 2, 2, t.win);
          }
        }
      }
    });
    // Horizontal mid-background metallic industrial pipe with flanged joints
    pxRect(ctx, 0, 27, 96, 5, '#334155');
    pxRect(ctx, 0, 27, 96, 1, '#94a3b8');
    pxRect(ctx, 0, 28, 96, 1, '#cbd5e1');
    pxRect(ctx, 0, 31, 96, 1, '#0f172a');
    for (let x = 10; x < 96; x += 14) {
      pxRect(ctx, x, 26, 3, 7, '#475569');
      pxRect(ctx, x, 26, 1, 7, '#cbd5e1');
      pxRect(ctx, x + 2, 26, 1, 7, '#1e293b');
    }
    // Twin vertical industrial chemical pipes on far-left & far-right with glowing magenta tubes
    [4, 87].forEach(px => {
      pxRect(ctx, px, 0, 5, 49, '#334155');
      pxRect(ctx, px + 1, 0, 1, 49, '#94a3b8');
      pxRect(ctx, px + 4, 0, 1, 49, '#0f172a');
      // Glowing magenta glass chemical sight-tube segment
      pxRect(ctx, px + 1, 10, 3, 10, '#ec4899');
      pxRect(ctx, px + 1, 11, 1, 8, '#fbcfe8');
      pxRect(ctx, px + 2, 13, 1, 1, '#ffffff');
      pxRect(ctx, px + 2, 17, 1, 1, '#ffffff');
      // Pipe flanged collars
      [9, 20, 33].forEach(cy => {
        pxRect(ctx, px - 1, cy, 7, 2, '#64748b');
        pxRect(ctx, px - 1, cy, 7, 1, '#cbd5e1');
      });
    });
    // Neon pink ambient glow in the chemical chasm behind the solid platforms
    pxRect(ctx, 52, 43, 17, 7, 'rgba(236, 72, 153, 0.24)');
    // Elevated upper-left metallic girder catwalk with hazard stripes
    pxRect(ctx, 0, 18, 30, 6, '#334155');
    pxRect(ctx, 0, 18, 30, 1, '#cbd5e1');
    for (let x = 0; x < 30; x++) {
      pxRect(ctx, x, 19, 1, 1, ((x >> 1) & 1) ? '#facc15' : '#0f172a');
      pxRect(ctx, x, 20, 1, 1, (((x + 1) >> 1) & 1) ? '#facc15' : '#0f172a');
    }
    for (let x = 2; x < 28; x += 6) {
      pxRect(ctx, x, 21, 1, 3, '#64748b');
      pxRect(ctx, x + 2, 22, 2, 1, '#94a3b8');
      pxRect(ctx, x + 4, 21, 1, 3, '#1e293b');
    }
    // Vertical steel girder pillars supporting the lower platforms
    [11, 44, 75].forEach(gx => {
      pxRect(ctx, gx, 43, 5, 8, '#334155');
      pxRect(ctx, gx, 43, 1, 8, '#94a3b8');
      pxRect(ctx, gx + 4, 43, 1, 8, '#0f172a');
      for (let gy = 44; gy < 50; gy += 2) {
        pxRect(ctx, gx + 1 + ((gy >> 1) & 1), gy, 2, 1, '#64748b');
      }
    });
    // Helper to draw Sonic 2 Chemical Plant checkered metallic platform with yellow-black hazard stripes
    const drawChemPlatform = (px, py, pw, ph) => {
      // Metallic top deck
      pxRect(ctx, px, py, pw, 1, '#e2e8f0');
      pxRect(ctx, px, py + 1, pw, 1, '#64748b');
      // Yellow-and-black diagonal hazard stripe fascia
      for (let x = 0; x < pw; x++) {
        pxRect(ctx, px + x, py + 2, 1, 1, (((x) >> 1) & 1) ? '#facc15' : '#0f172a');
        pxRect(ctx, px + x, py + 3, 1, 1, (((x + 1) >> 1) & 1) ? '#facc15' : '#0f172a');
      }
      // Metallic blue-grey checkered blocks below hazard stripe
      for (let y = py + 4; y < py + ph; y += 4) {
        const bh = Math.min(4, py + ph - y);
        for (let x = px; x < px + pw; x += 4) {
          const bw = Math.min(4, px + pw - x);
          const alt = ((((x - px) >> 2) + ((y - py) >> 2)) & 1);
          pxRect(ctx, x, y, bw, bh, alt ? '#1d4ed8' : '#475569');
          pxRect(ctx, x, y, bw, 1, alt ? '#60a5fa' : '#94a3b8');
          pxRect(ctx, x, y + bh - 1, bw, 1, '#0f172a');
        }
      }
    };
    drawChemPlatform(0, 38, 53, 11);   // Left-center main platform
    drawChemPlatform(68, 35, 28, 14);  // Right raised platform
    // Classic golden Sonic rings floating cleanly above the left platform
    [[26, 33], [33, 33], [40, 33]].forEach(([rx, ry]) => {
      pxRect(ctx, rx, ry, 4, 4, '#facc15');
      pxRect(ctx, rx + 1, ry, 2, 1, '#fef08a');
      pxRect(ctx, rx + 1, ry + 1, 2, 2, '#1f1754');
    });
    // Glowing bright-pink / magenta bubbling chemical liquid ("Mega Mack") along the bottom
    pxRect(ctx, 0, 50, 96, 4, '#ec4899');
    pxRect(ctx, 0, 54, 96, 3, '#db2777');
    pxRect(ctx, 0, 57, 96, 3, '#be185d');
    // Undulating neon pink chemical surface
    for (let x = 0; x < 96; x++) {
      const wave = Math.round(Math.sin(x * 0.25) * 1);
      pxRect(ctx, x, 49 + wave, 1, 2, '#f472b6');
      pxRect(ctx, x, 49 + wave, 1, 1, (x % 3 === 0) ? '#ffffff' : '#fbcfe8');
    }
    // Glowing magenta chemical currents
    [[6, 53, 14], [28, 55, 16], [52, 53, 17], [74, 56, 15], [16, 58, 13], [60, 58, 16]].forEach(([lx, ly, lw]) => {
      pxRect(ctx, lx, ly, lw, 2, '#f472b6');
      pxRect(ctx, lx + 2, ly, Math.max(2, lw - 5), 1, '#fbcfe8');
    });
    // Bubbling pink domes & floating chemical droplets
    [[10, 49], [25, 50], [41, 49], [57, 49], [64, 50], [80, 49], [91, 50]].forEach(([bx, by], i) => {
      pxCircle(ctx, bx, by, 2, '#ec4899');
      pxRect(ctx, bx - 1, by - 1, 2, 1, '#fbcfe8');
      pxRect(ctx, bx - 1, by - 1, 1, 1, '#ffffff');
      if (i % 2 === 0) {
        pxRect(ctx, bx + 1, by - 4, 1, 1, '#f472b6');
        pxRect(ctx, bx, by - 6, 1, 1, '#fbcfe8');
      }
    });
  } else if (sceneId === 'scene-livingroom') {
    // 🛋️ Living Room — cosy warm patterned wall, framed picture, daytime window, plant, sofa, bookshelf, lamp & wooden floor with colourful rug
    // Ceiling crown moulding with subtle depth trim
    pxRect(ctx, 0, 0, 96, 2, '#ffffff');
    pxRect(ctx, 0, 2, 96, 1, '#e2e8f0');
    pxRect(ctx, 0, 3, 96, 1, '#fcd34d');
    // Warm cosy wallpaper with subtle vertical stripes & soft diamond motif
    pxRect(ctx, 0, 4, 96, 32, '#fef3c7');
    for (let x = 3; x < 96; x += 6) {
      pxRect(ctx, x, 4, 2, 32, '#fde68a');
    }
    for (let y = 7; y < 34; y += 8) {
      const off = (y % 16 === 7) ? 0 : 6;
      for (let x = off + 4; x < 95; x += 12) {
        pxRect(ctx, x, y, 1, 1, '#fcd34d');
      }
    }
    // Crisp white wooden baseboard
    pxRect(ctx, 0, 36, 96, 1, '#cbd5e1');
    pxRect(ctx, 0, 37, 96, 2, '#ffffff');
    // Daytime window on left-center showing sunny sky & green trees
    pxRect(ctx, 10, 5, 27, 1, '#78350f'); // wooden curtain rod
    pxRect(ctx, 12, 6, 23, 20, '#ffffff'); // window outer frame
    pxRect(ctx, 14, 8, 19, 16, '#38bdf8'); // daytime sky top
    pxRect(ctx, 14, 13, 19, 6, '#7dd3fc'); // daytime sky mid
    pxRect(ctx, 14, 19, 19, 5, '#bae6fd'); // daytime sky low
    // Tiny fluffy cloud & sunny treetops outside window
    pxRect(ctx, 16, 10, 6, 2, '#ffffff');
    pxRect(ctx, 17, 9, 4, 1, '#ffffff');
    pxCircle(ctx, 29, 10, 2, '#fde047'); // sun peeking outside
    pxCircle(ctx, 17, 23, 3, '#22c55e');
    pxCircle(ctx, 24, 24, 3, '#4ade80');
    pxCircle(ctx, 30, 23, 3, '#16a34a');
    // White window cross-mullions & windowsill
    pxRect(ctx, 23, 8, 1, 16, '#ffffff');
    pxRect(ctx, 14, 15, 19, 2, '#ffffff');
    pxRect(ctx, 11, 25, 25, 2, '#f8fafc');
    pxRect(ctx, 11, 27, 25, 1, '#cbd5e1');
    // Warm coral side curtains framing the window
    [11, 32].forEach(cx => {
      pxRect(ctx, cx, 6, 4, 21, '#fb7185');
      pxRect(ctx, cx + 1, 6, 1, 21, '#fda4af');
      pxRect(ctx, cx + 3, 6, 1, 21, '#e11d48');
    });
    // Framed landscape picture centered above the sofa
    pxRect(ctx, 46, 7, 16, 11, '#92400e');
    pxRect(ctx, 47, 8, 14, 9, '#d97706');
    pxRect(ctx, 48, 9, 12, 7, '#fffbeb'); // cream mat
    pxRect(ctx, 49, 10, 10, 5, '#7dd3fc'); // mini painting sky
    pxRect(ctx, 56, 11, 2, 2, '#fde047');  // mini sun
    pxRect(ctx, 49, 13, 10, 2, '#22c55e'); // mini green hill
    pxRect(ctx, 51, 12, 3, 2, '#4ade80');
    // Warm honey-oak wooden floor (plenty of open space for stickers!)
    pxRect(ctx, 0, 39, 96, 21, '#c27828');
    for (let y = 39; y < 60; y += 3) {
      pxRect(ctx, 0, y, 96, 1, '#92400e');
      pxRect(ctx, 0, y + 1, 96, 1, (y % 6 === 0) ? '#d97706' : '#c27828');
      const off = (y % 6 === 0) ? 4 : 11;
      for (let x = off; x < 96; x += 14) {
        pxRect(ctx, x, y, 1, 3, '#92400e');
      }
    }
    // Potted leafy houseplant on far left
    pxRect(ctx, 3, 34, 7, 2, '#fb923c'); // terracotta rim
    pxRect(ctx, 4, 36, 5, 5, '#ea580c'); // terracotta pot
    pxRect(ctx, 8, 36, 1, 5, '#c2410c'); // pot shade
    pxRect(ctx, 4, 41, 5, 1, '#78350f'); // floor shadow
    // Layered lush green leaves
    pxRect(ctx, 6, 27, 1, 7, '#15803d');
    pxCircle(ctx, 4, 30, 2, '#16a34a');
    pxCircle(ctx, 8, 30, 2, '#15803d');
    pxCircle(ctx, 6, 27, 2, '#22c55e');
    pxRect(ctx, 5, 25, 2, 2, '#4ade80');
    pxRect(ctx, 2, 28, 2, 2, '#4ade80');
    pxRect(ctx, 9, 28, 2, 2, '#22c55e');
    // Comfy plush teal sofa (centered-right with open seating area)
    pxRect(ctx, 40, 41, 28, 1, '#78350f'); // floor shadow
    pxRect(ctx, 41, 40, 2, 2, '#78350f');  // left wooden leg
    pxRect(ctx, 65, 40, 2, 2, '#78350f');  // right wooden leg
    // Sofa backrest
    pxRect(ctx, 41, 26, 26, 10, '#0d9488');
    pxRect(ctx, 42, 26, 24, 2, '#14b8a6');
    pxRect(ctx, 54, 27, 1, 8, '#0f766e'); // center cushion crease
    // Sofa seat & base
    pxRect(ctx, 41, 34, 26, 6, '#0f766e');
    pxRect(ctx, 42, 34, 11, 4, '#14b8a6'); // left seat cushion
    pxRect(ctx, 55, 34, 11, 4, '#14b8a6'); // right seat cushion
    pxRect(ctx, 42, 34, 11, 1, '#2dd4bf'); // cushion top highlight
    pxRect(ctx, 55, 34, 11, 1, '#2dd4bf');
    // Rounded armrests
    pxRect(ctx, 39, 30, 4, 10, '#0f766e');
    pxRect(ctx, 39, 30, 3, 2, '#2dd4bf');
    pxRect(ctx, 65, 30, 4, 10, '#0f766e');
    pxRect(ctx, 66, 30, 3, 2, '#2dd4bf');
    // Cheerful accent throw pillows
    pxRect(ctx, 43, 30, 4, 4, '#facc15');
    pxRect(ctx, 44, 30, 2, 2, '#fef08a');
    pxRect(ctx, 61, 30, 4, 4, '#fb7185');
    pxRect(ctx, 62, 30, 2, 2, '#fda4af');
    // Warm glowing floor lamp next to sofa
    pxCircle(ctx, 75, 20, 9, 'rgba(254, 240, 138, 0.25)');
    pxRect(ctx, 75, 22, 1, 18, '#92400e'); // slender brass/wood pole
    pxRect(ctx, 73, 40, 5, 1, '#78350f');  // lamp base
    pxRect(ctx, 73, 16, 5, 1, '#f59e0b');  // lampshade top
    pxRect(ctx, 72, 17, 7, 5, '#fde047');  // warm glowing shade
    pxRect(ctx, 73, 18, 5, 3, '#fef08a');  // inner glow
    pxRect(ctx, 72, 22, 7, 1, '#f59e0b');  // shade rim
    pxRect(ctx, 74, 22, 3, 1, '#ffffff');  // warm bulb glint
    // Compact wooden bookshelf on far right
    pxRect(ctx, 82, 14, 12, 27, '#92400e');
    pxRect(ctx, 82, 14, 12, 1, '#d97706');
    const shelfColors = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#a855f7', '#fb7185', '#06b6d4'];
    for (let row = 0; row < 4; row++) {
      const sy = 16 + row * 6;
      pxRect(ctx, 83, sy, 10, 4, '#5c3a21');
      for (let b = 0; b < 5; b++) {
        const col = shelfColors[(row * 3 + b * 2) % shelfColors.length];
        const bh = (b + row) % 3 === 0 ? 3 : 4;
        pxRect(ctx, 83 + b * 2, sy + (4 - bh), 2, bh, col);
        pxRect(ctx, 83 + b * 2, sy + (4 - bh) + 1, 1, 1, 'rgba(255,255,255,0.35)');
      }
      pxRect(ctx, 83, sy + 4, 10, 2, '#b45309');
    }
    // Cute potted succulent with terracotta pot on top of bookshelf
    pxRect(ctx, 86, 11, 5, 1, '#fb923c');
    pxRect(ctx, 87, 12, 3, 2, '#ea580c');
    pxRect(ctx, 87, 9, 3, 2, '#16a34a');
    pxRect(ctx, 86, 10, 5, 1, '#22c55e');
    pxRect(ctx, 88, 8, 1, 2, '#4ade80');
    // Colourful woven rug in foreground (ample clear room for characters & pets!)
    pxRect(ctx, 18, 46, 58, 11, '#dc2626'); // vibrant crimson border
    pxRect(ctx, 20, 47, 54, 9, '#facc15');  // sunny yellow inner frame
    pxRect(ctx, 22, 48, 50, 7, '#06b6d4');  // bright turquoise band
    pxRect(ctx, 25, 49, 44, 5, '#fef3c7');  // warm cream center
    // Geometric diamond motifs across center of rug
    for (let rx = 29; rx <= 65; rx += 9) {
      pxRect(ctx, rx, 50, 3, 3, '#4f46e5');
      pxRect(ctx, rx + 1, 51, 1, 1, '#fb7185');
    }
    // Soft cream rug fringe tassels on left & right edges
    for (let ty = 46; ty <= 56; ty += 2) {
      pxRect(ctx, 16, ty, 2, 1, '#fef3c7');
      pxRect(ctx, 76, ty, 2, 1, '#fef3c7');
    }
  } else if (sceneId === 'scene-opensea') {
    // 🌊 Open Sea — wide sunny sky, fluffy clouds, distant seagulls, clear horizon, rolling ocean waves with seafoam & deep foreground water
    // Wide sunny nautical sky gradient
    pxRect(ctx, 0, 0, 96, 7, '#0ea5e9');
    pxRect(ctx, 0, 7, 96, 6, '#38bdf8');
    pxRect(ctx, 0, 13, 96, 6, '#7dd3fc');
    pxRect(ctx, 0, 19, 96, 7, '#bae6fd');
    // Bright ocean sun top-right with warm glow
    pxCircle(ctx, 80, 8, 8, 'rgba(254, 240, 138, 0.25)');
    pxCircle(ctx, 80, 8, 5, '#fde047');
    pxCircle(ctx, 80, 8, 3, '#fef9c3');
    // Fluffy pixel clouds
    pxCloud(ctx, 7, 5, 1, '#ffffff', '#e0f2fe');
    pxRect(ctx, 12, 4, 6, 2, '#ffffff'); // extra fluff top
    pxCloud(ctx, 39, 4, 1, '#ffffff', '#e0f2fe');
    pxCloud(ctx, 59, 14, 1, '#f8fafc', '#e0f2fe');
    // Tiny distant seagulls gliding cleanly in open blue sky
    [[24, 14], [31, 10], [54, 8], [64, 6]].forEach(([gx, gy]) => {
      pxRect(ctx, gx, gy, 1, 1, '#ffffff');
      pxRect(ctx, gx + 1, gy, 1, 1, '#e2e8f0');
      pxRect(ctx, gx + 2, gy + 1, 1, 1, '#475569'); // crisp body dip
      pxRect(ctx, gx + 3, gy, 1, 1, '#e2e8f0');
      pxRect(ctx, gx + 4, gy, 1, 1, '#ffffff');
    });
    // Clear crisp horizon line & distant sun-glinting sea (extends past wave 1 troughs)
    pxRect(ctx, 0, 26, 96, 12, '#0284c7');
    pxRect(ctx, 0, 26, 96, 1, '#0369a1'); // crisp horizon line
    // Warm sunlight shimmer dancing across the distant water
    [[75, 27, 11], [73, 29, 14], [76, 31, 9], [78, 33, 6]].forEach(([sx, sy, sw]) => {
      pxRect(ctx, sx, sy, sw, 1, '#fef9c3');
    });
    for (let x = 3; x < 70; x += 11) {
      pxRect(ctx, x, 28, 5, 1, '#38bdf8');
    }
    // Rich layered rolling ocean wave band 1 (y ~ 31..37)
    for (let x = 0; x < 96; x++) {
      const w1 = Math.round(32 + Math.sin(x * 0.22) * 1.4);
      pxRect(ctx, x, w1, 1, 60 - w1, '#0369a1');
      pxRect(ctx, x, w1, 1, 2, '#0ea5e9');
      if (Math.sin(x * 0.22) < -0.35) {
        pxRect(ctx, x, w1, 1, 1, (x % 2 === 0) ? '#ffffff' : '#e0f2fe');
      }
    }
    // Rolling ocean wave band 2 with bright white seafoam crests (y ~ 37..44)
    for (let x = 0; x < 96; x++) {
      const w2 = Math.round(38 + Math.sin(x * 0.16 + 1.5) * 1.8);
      pxRect(ctx, x, w2, 1, 60 - w2, '#075985');
      pxRect(ctx, x, w2, 1, 2, '#0284c7');
      pxRect(ctx, x, w2, 1, 1, '#38bdf8');
      if (Math.sin(x * 0.16 + 1.5) < -0.25) {
        pxRect(ctx, x, w2, 1, 1, '#ffffff');
        pxRect(ctx, x, w2 + 1, 1, 1, '#bae6fd');
      }
    }
    // Foreground deep-blue ocean water (ideal for boats above & fish/sharks/crabs/submarines below!)
    for (let x = 0; x < 96; x++) {
      const w3 = Math.round(45 + Math.sin(x * 0.14 + 3.1) * 1.4);
      pxRect(ctx, x, w3, 1, 60 - w3, '#0c4a6e');
      if (Math.sin(x * 0.14 + 3.1) < -0.3) {
        pxRect(ctx, x, w3, 1, 1, '#bae6fd');
      }
      const w4 = Math.round(52 + Math.sin(x * 0.11 + 0.7) * 1.2);
      pxRect(ctx, x, w4, 1, 60 - w4, '#082f49');
    }
    // Deep abyssal bottom accent
    pxRect(ctx, 0, 56, 96, 4, '#062038');
    // Subtle sunlit ocean swells & underwater current highlights
    [
      [10, 41, 7, '#38bdf8'], [34, 42, 8, '#38bdf8'], [64, 41, 7, '#bae6fd'], [84, 42, 6, '#38bdf8'],
      [16, 48, 9, '#0369a1'], [48, 49, 10, '#0369a1'], [76, 48, 8, '#0369a1'],
      [8, 55, 11, '#0c4a6e'], [38, 56, 12, '#0c4a6e'], [70, 55, 11, '#0c4a6e']
    ].forEach(([cx, cy, cw, col]) => {
      pxRect(ctx, cx, cy, cw, 1, col);
    });
    // Tiny subtle rising sea bubbles near left & right deep edges
    [[7, 51], [9, 48], [86, 53], [88, 50], [87, 47]].forEach(([bx, by]) => {
      pxRect(ctx, bx, by, 1, 1, 'rgba(186, 230, 253, 0.7)');
    });
  } else if (sceneId === 'scene-beach') {
    // 🏖️ Beach — bright summer sky, sun & clouds, turquoise ocean with white seafoam, wide golden sand, striped umbrella, towel, sandcastle & framing palm fronds
    // Bright blue summer sky gradient
    pxRect(ctx, 0, 0, 96, 6, '#0ea5e9');
    pxRect(ctx, 0, 6, 96, 6, '#38bdf8');
    pxRect(ctx, 0, 12, 96, 5, '#7dd3fc');
    pxRect(ctx, 0, 17, 96, 5, '#bae6fd');
    // Warm summer sun top-right with soft glow halo
    pxCircle(ctx, 81, 8, 8, 'rgba(254, 240, 138, 0.28)');
    pxCircle(ctx, 81, 8, 5, '#fde047');
    pxCircle(ctx, 81, 8, 3, '#fef9c3');
    // Fluffy white summer clouds
    pxCloud(ctx, 21, 4, 1, '#ffffff', '#e0f2fe');
    pxRect(ctx, 25, 3, 6, 2, '#ffffff');
    pxCloud(ctx, 51, 6, 1, '#ffffff', '#e0f2fe');
    pxCloud(ctx, 64, 13, 1, '#f8fafc', '#e0f2fe');
    // Distant tiny seagulls in open blue sky
    [[39, 12], [46, 9]].forEach(([gx, gy]) => {
      pxRect(ctx, gx, gy, 1, 1, '#ffffff');
      pxRect(ctx, gx + 1, gy, 1, 1, '#e2e8f0');
      pxRect(ctx, gx + 2, gy + 1, 1, 1, '#475569');
      pxRect(ctx, gx + 3, gy, 1, 1, '#e2e8f0');
      pxRect(ctx, gx + 4, gy, 1, 1, '#ffffff');
    });
    // Turquoise ocean bands (open water for swimmers/boats!)
    pxRect(ctx, 0, 22, 96, 1, '#0284c7'); // crisp ocean horizon
    pxRect(ctx, 0, 23, 96, 4, '#0891b2');
    pxRect(ctx, 0, 27, 96, 5, '#06b6d4');
    pxRect(ctx, 0, 32, 96, 7, '#14b8a6');
    // Sunlit sparkle column shimmering on distant water
    [[76, 23, 10], [74, 25, 13], [77, 27, 8], [79, 29, 5]].forEach(([sx, sy, sw]) => {
      pxRect(ctx, sx, sy, sw, 1, '#fef9c3');
    });
    // Gentle turquoise wave ripples & mid-ocean seafoam crests
    for (let x = 0; x < 96; x++) {
      const w1 = Math.round(28 + Math.sin(x * 0.21 + 0.5) * 1.1);
      pxRect(ctx, x, w1, 1, 1, '#22d3ee');
      if (Math.sin(x * 0.21 + 0.5) < -0.45) {
        pxRect(ctx, x, w1, 1, 1, '#e0f2fe');
      }
      const w2 = Math.round(32 + Math.sin(x * 0.16 + 2.2) * 1.2);
      pxRect(ctx, x, w2, 1, 1, '#5eead4');
      if (Math.sin(x * 0.16 + 2.2) < -0.3) {
        pxRect(ctx, x, w2, 1, 1, '#ffffff');
      }
    }
    // Curving shoreline with white seafoam lapping onto wide golden sandy beach
    for (let x = 0; x < 96; x++) {
      const shore = Math.round(36 + Math.sin(x * 0.055 - 0.8) * 2 + Math.sin(x * 0.24) * 0.6);
      // Shallow crystalline turquoise edge
      pxRect(ctx, x, shore - 2, 1, 2, '#2dd4bf');
      // Crisp lapping white seafoam
      pxRect(ctx, x, shore, 1, 1, '#ffffff');
      pxRect(ctx, x, shore + 1, 1, 1, (x % 3 === 0) ? '#ffffff' : '#e0f2fe');
      // Wet darker golden sand right below foam
      pxRect(ctx, x, shore + 2, 1, 2, '#d97706');
      pxRect(ctx, x, shore + 4, 1, 2, '#eab308');
      // Wide sunlit golden sandy beach (plenty of open space for characters!)
      pxRect(ctx, x, shore + 6, 1, 60 - (shore + 6), '#fbbf24');
    }
    // Warm golden sunlit sand bands & gentle dune highlights
    pxRect(ctx, 0, 44, 96, 8, '#fcd34d');
    pxRect(ctx, 0, 52, 96, 8, '#fde68a');
    for (let x = 0; x < 96; x++) {
      const d1 = Math.round(44 + Math.sin(x * 0.09) * 1.2);
      pxRect(ctx, x, d1, 1, 1, '#fbbf24');
      const d2 = Math.round(52 + Math.cos(x * 0.08 + 1.2) * 1.1);
      pxRect(ctx, x, d2, 1, 1, '#fcd34d');
    }
    // Subtle warm sand sparkles & tiny shells/starfish
    [
      [34, 46, '#f59e0b'], [47, 43, '#f59e0b'], [55, 50, '#fef9c3'], [41, 55, '#f59e0b'],
      [31, 53, '#fef9c3'], [58, 56, '#f59e0b'], [88, 55, '#f59e0b'], [11, 56, '#f59e0b']
    ].forEach(([sx, sy, col]) => {
      pxRect(ctx, sx, sy, 1, 1, col);
    });
    // Cute tiny coral starfish & seashell in foreground
    pxRect(ctx, 45, 54, 3, 1, '#fb7185');
    pxRect(ctx, 46, 53, 1, 3, '#fb7185');
    pxRect(ctx, 46, 54, 1, 1, '#fda4af');
    pxRect(ctx, 35, 49, 2, 2, '#fffbeb');
    pxRect(ctx, 36, 50, 1, 1, '#fbcfe8');
    // Colourful striped beach towel laid on the right-mid sand
    pxRect(ctx, 59, 49, 17, 1, '#d97706'); // towel edge shadow
    pxRect(ctx, 59, 44, 17, 5, '#f43f5e');
    for (let tx = 0; tx < 17; tx++) {
      const band = Math.floor(tx / 3) % 3;
      const col = band === 0 ? '#ec4899' : (band === 1 ? '#fef08a' : '#38bdf8');
      pxRect(ctx, 59 + tx, 44, 1, 5, col);
    }
    pxRect(ctx, 59, 44, 17, 1, 'rgba(255, 255, 255, 0.35)');
    // White towel fringe on left and right edges
    for (let fy = 44; fy <= 48; fy += 2) {
      pxRect(ctx, 58, fy, 1, 1, '#ffffff');
      pxRect(ctx, 76, fy, 1, 1, '#ffffff');
    }
    // Colourful striped beach umbrella on right sand
    // Soft oval shadow on sand underneath umbrella
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        if ((dx * dx) / 81 + (dy * dy) / 4 <= 1) {
          pxRect(ctx, 81 + dx, 48 + dy, 1, 1, 'rgba(180, 83, 9, 0.28)');
        }
      }
    }
    // Umbrella pole anchored in the sand
    pxRect(ctx, 81, 37, 2, 12, '#f8fafc');
    pxRect(ctx, 82, 37, 1, 12, '#cbd5e1');
    // Umbrella dome canopy with bright summer stripes
    const umbColors = ['#ef4444', '#ffffff', '#facc15', '#06b6d4', '#ef4444'];
    for (let dy = -7; dy <= 0; dy++) {
      const span = Math.round(Math.sqrt(Math.max(0, 1 - ((dy + 0.5) / 7.5) ** 2)) * 12);
      for (let dx = -span; dx <= span; dx++) {
        const norm = (dx + 12) / 24;
        const stripe = Math.min(4, Math.floor(norm * 5));
        pxRect(ctx, 82 + dx, 37 + dy, 1, 1, umbColors[stripe]);
      }
    }
    // Umbrella tip finial & crisp scalloped underside shade
    pxRect(ctx, 81, 29, 2, 1, '#fde047');
    pxRect(ctx, 70, 38, 24, 1, 'rgba(15, 23, 42, 0.22)');
    for (let sx = 70; sx <= 92; sx += 4) {
      pxRect(ctx, sx, 38, 2, 1, '#ffffff');
    }
    // Cute pixel sandcastle in lower-left foreground
    pxRect(ctx, 14, 54, 14, 1, '#d97706'); // sandcastle shadow
    // Central keep
    pxRect(ctx, 17, 46, 8, 8, '#eab308');
    pxRect(ctx, 17, 46, 2, 8, '#fde047'); // sunlit left face
    pxRect(ctx, 24, 46, 1, 8, '#b45309'); // shaded right face
    // Battlements on central keep
    [17, 20, 23].forEach(bx => pxRect(ctx, bx, 44, 2, 2, '#f59e0b'));
    pxRect(ctx, 17, 44, 1, 2, '#fef08a');
    // Flanking mini side towers
    pxRect(ctx, 14, 49, 4, 5, '#eab308');
    pxRect(ctx, 14, 49, 1, 5, '#fde047');
    pxRect(ctx, 14, 47, 2, 2, '#f59e0b');
    pxRect(ctx, 24, 49, 4, 5, '#d97706');
    pxRect(ctx, 27, 49, 1, 5, '#b45309');
    pxRect(ctx, 26, 47, 2, 2, '#d97706');
    // Arched sandcastle doorway & tiny window
    pxRect(ctx, 20, 50, 2, 4, '#78350f');
    pxRect(ctx, 20, 47, 2, 1, '#92400e');
    // Tiny fluttering red beach flag on top
    pxRect(ctx, 21, 40, 1, 5, '#78350f');
    pxRect(ctx, 22, 40, 4, 2, '#ef4444');
    pxRect(ctx, 22, 40, 2, 1, '#fca5a5');
    // Tropical palm tree framing the far-left edge cleanly
    // Curved segmented trunk rising from lower-left shore
    for (let y = 13; y <= 50; y++) {
      const t = (y - 13) / 37;
      const tx = Math.round(11 - Math.sin(t * Math.PI * 0.65) * 6 - t * 2);
      const tw = y > 38 ? 4 : 3;
      pxRect(ctx, tx, y, tw, 1, (y % 3 === 0) ? '#78350f' : '#92400e');
      pxRect(ctx, tx, y, 1, 1, '#b45309'); // sunlit right-ish bark highlight
      pxRect(ctx, tx + tw - 1, y, 1, 1, '#5c3a21');
    }
    // Cluster of coconuts nestled beneath the palm crown
    pxCircle(ctx, 10, 14, 1, '#78350f');
    pxCircle(ctx, 12, 14, 1, '#5c3a21');
    pxRect(ctx, 11, 13, 1, 1, '#a16207');
    // Lush sweeping tropical palm fronds arching out from (11, 12)
    const drawFrond = (x0, y0, dx, dy, droop, steps) => {
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const fx = Math.round(x0 + dx * t);
        const fy = Math.round(y0 + dy * t + droop * t * t);
        pxRect(ctx, fx, fy, 2, 2, t < 0.45 ? '#22c55e' : '#16a34a');
        pxRect(ctx, fx, fy - 1, 2, 1, '#4ade80');
        // Hanging leaflet tips
        if (i > 1 && i % 2 === 0) {
          pxRect(ctx, fx, fy + 2, 1, 2, '#15803d');
        }
      }
    };
    drawFrond(11, 11, 16, -6, 9, 14);   // upper-right sweeping frond
    drawFrond(11, 12, 18, 1, 8, 14);    // lower-right arching frond
    drawFrond(11, 11, 7, -10, 5, 10);   // high top-right frond
    drawFrond(10, 11, -11, -6, 7, 10);  // upper-left frond
    drawFrond(10, 12, -11, 2, 8, 10);   // lower-left drooping frond
  } else if (sceneId === 'scene-rainbowroad') {
    // 🌈 Mario Rainbow Road — deep starry cosmos, colourful stars & planets, sweeping glowing neon rainbow track, golden star-arches & glowing boost pads
    // Deep cosmic space backdrop
    pxRect(ctx, 0, 0, 96, 14, '#050414');
    pxRect(ctx, 0, 14, 96, 14, '#0a0724');
    pxRect(ctx, 0, 28, 96, 16, '#110b36');
    pxRect(ctx, 0, 44, 96, 16, '#190f4a');
    // Ethereal cosmic nebula glows
    pxCircle(ctx, 20, 18, 16, 'rgba(99, 102, 241, 0.14)');
    pxCircle(ctx, 74, 16, 15, 'rgba(236, 72, 153, 0.13)');
    pxCircle(ctx, 48, 22, 14, 'rgba(56, 189, 248, 0.12)');
    pxCircle(ctx, 84, 42, 12, 'rgba(168, 85, 247, 0.14)');
    // Colourful twinkling stars & glowing plus-sparkles
    const rrStars = [
      [5, 4, '#ffffff', true], [14, 6, '#fde047', false], [24, 3, '#67e8f9', false],
      [35, 7, '#f472b6', true], [46, 4, '#ffffff', false], [57, 6, '#fde047', true],
      [68, 3, '#c084fc', false], [78, 5, '#67e8f9', false], [91, 4, '#ffffff', true],
      [7, 22, '#67e8f9', false], [19, 25, '#fde047', true], [29, 16, '#ffffff', false],
      [43, 13, '#f472b6', false], [61, 14, '#67e8f9', true], [74, 21, '#ffffff', false],
      [89, 22, '#fde047', true], [9, 36, '#f472b6', false], [16, 45, '#67e8f9', true],
      [6, 52, '#ffffff', false], [88, 35, '#c084fc', false], [84, 47, '#fde047', false],
      [92, 54, '#67e8f9', true], [26, 28, '#c084fc', false], [69, 29, '#f472b6', false]
    ];
    rrStars.forEach(([sx, sy, col, big]) => {
      pxRect(ctx, sx, sy, 1, 1, col);
      if (big) {
        pxRect(ctx, sx - 1, sy, 1, 1, 'rgba(255, 255, 255, 0.45)');
        pxRect(ctx, sx + 1, sy, 1, 1, 'rgba(255, 255, 255, 0.45)');
        pxRect(ctx, sx, sy - 1, 1, 1, 'rgba(255, 255, 255, 0.45)');
        pxRect(ctx, sx, sy + 1, 1, 1, 'rgba(255, 255, 255, 0.45)');
      }
    });
    // Distant ringed pastel-violet planet (top-left)
    pxCircle(ctx, 13, 13, 5, '#9333ea');
    pxCircle(ctx, 12, 12, 3, '#c084fc');
    pxRect(ctx, 10, 10, 2, 1, '#f5d0fe');
    for (let dx = -9; dx <= 9; dx++) {
      const ry = Math.round(13 + dx * 0.22);
      pxRect(ctx, 13 + dx, ry, 1, 1, (dx % 2 === 0) ? '#fde047' : '#67e8f9');
    }
    // Distant cyan-teal cratered planet (top-right)
    pxCircle(ctx, 83, 12, 5, '#0284c7');
    pxCircle(ctx, 82, 11, 3, '#38bdf8');
    pxRect(ctx, 80, 10, 2, 1, '#bae6fd');
    pxRect(ctx, 84, 13, 2, 2, '#0369a1');
    // Tiny coral planetoid in upper sky
    pxCircle(ctx, 37, 10, 2, '#fb7185');
    pxRect(ctx, 36, 9, 1, 1, '#fecdd3');
    // Floating glowing golden star-rings flanking the track in outer space
    const drawStarRing = (cx, cy, r) => {
      pxCircle(ctx, cx, cy, r + 2, 'rgba(250, 204, 21, 0.14)');
      for (let a = 0; a < 360; a += 18) {
        const rad = (a * Math.PI) / 180;
        const rx = Math.round(cx + Math.cos(rad) * r);
        const ry = Math.round(cy + Math.sin(rad) * r);
        pxRect(ctx, rx, ry, 1, 1, (a % 36 === 0) ? '#fef08a' : '#facc15');
      }
      // Crisp tiny golden star in ring center
      pxRect(ctx, cx, cy - 1, 1, 3, '#fef08a');
      pxRect(ctx, cx - 1, cy, 3, 1, '#fef08a');
      pxRect(ctx, cx, cy, 1, 1, '#ffffff');
    };
    drawStarRing(14, 34, 4);
    drawStarRing(84, 32, 4);
    // Track curve geometry helper (sweeping S-curve from foreground y=59 tapering smoothly to horizon y=19)
    const rrTrack = (y) => {
      const t = (y - 19) / 40; // 0 at horizon, 1 at foreground
      const cx = 48 + Math.sin((1 - t) * Math.PI * 1.38) * 14 * (1 - t * 0.65);
      const halfW = 1.5 + Math.pow(t, 1.38) * 35.5;
      return { cx, halfW, t };
    };
    const rainbowCols = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'];
    // Soft glowing neon aura beneath the sweeping rainbow track
    for (let y = 19; y < 60; y++) {
      const { cx, halfW } = rrTrack(y);
      pxRect(ctx, cx - halfW - 3, y, (halfW + 3) * 2, 1, 'rgba(168, 85, 247, 0.22)');
      pxRect(ctx, cx - halfW - 1, y, (halfW + 1) * 2, 1, 'rgba(255, 255, 255, 0.20)');
    }
    // Glowing horizon star burst where the rainbow track vanishes into space
    const horiz = rrTrack(19);
    pxCircle(ctx, horiz.cx, 19, 4, 'rgba(254, 240, 138, 0.28)');
    pxRect(ctx, horiz.cx - 2, 19, 5, 1, '#fef9c3');
    pxRect(ctx, horiz.cx, 17, 1, 5, '#fef9c3');
    pxRect(ctx, horiz.cx, 19, 1, 1, '#ffffff');
    // Draw the 6 vivid glowing neon rainbow lanes + crisp white/gold side guardrails
    const tileRows = new Set([22, 24, 27, 30, 34, 38, 43, 49, 55]);
    for (let y = 19; y < 60; y++) {
      const { cx, halfW } = rrTrack(y);
      const left = Math.round(cx - halfW);
      const right = Math.round(cx + halfW);
      const width = Math.max(3, right - left);
      const isTileLine = tileRows.has(y);
      for (let px = left; px < right; px++) {
        const u = (px - left) / width;
        const lane = Math.min(5, Math.floor(u * 6));
        pxRect(ctx, px, y, 1, 1, rainbowCols[lane]);
        // Subtle Mario Kart rainbow tile shimmer grid
        if (isTileLine) {
          pxRect(ctx, px, y, 1, 1, 'rgba(255, 255, 255, 0.32)');
        } else if (y > 28 && ((px + y) % 9 === 0)) {
          pxRect(ctx, px, y, 1, 1, 'rgba(255, 255, 255, 0.14)');
        }
      }
      // Bright glowing gold-and-white side curbs
      const curbCol = (y % 4 < 2) ? '#ffffff' : '#fef08a';
      pxRect(ctx, left - 1, y, y < 25 ? 1 : 2, 1, curbCol);
      pxRect(ctx, right - (y < 25 ? 0 : 1), y, y < 25 ? 1 : 2, 1, curbCol);
    }
    // Glowing Mario Kart chevron boost pads (perspective-tapered double arrows pointing along the track)
    const drawBoostPad = (cx, topY, halfW, h) => {
      // Soft glowing cyan aura
      pxRect(ctx, cx - halfW - 1, topY, halfW * 2 + 2, h, 'rgba(34, 211, 238, 0.28)');
      // Perspective-tapered dark metallic pad base
      for (let dy = 0; dy < h; dy++) {
        const rowHalf = Math.max(2, Math.round(halfW - ((h - 1 - dy) / Math.max(1, h)) * 1.5));
        pxRect(ctx, cx - rowHalf, topY + dy, rowHalf * 2, 1, 'rgba(15, 23, 42, 0.78)');
      }
      // Crisp glowing forward-pointing double chevron arrows (^ ^)
      const drawChevron = (apexY, span, mainCol, coreCol) => {
        for (let i = 0; i <= span; i++) {
          const cy = apexY + Math.floor(i / 2);
          if (cy >= topY && cy < topY + h) {
            pxRect(ctx, cx - i, cy, 1, 1, i <= 1 ? coreCol : mainCol);
            pxRect(ctx, cx + i, cy, 1, 1, i <= 1 ? coreCol : mainCol);
          }
        }
      };
      drawChevron(topY, Math.max(2, halfW - 2), '#22d3ee', '#ffffff');
      drawChevron(topY + 2, Math.max(2, halfW - 1), '#fef08a', '#ffffff');
      if (h >= 6) {
        drawChevron(topY + 4, Math.max(2, halfW - 1), '#22d3ee', '#e0f2fe');
      }
    };
    drawBoostPad(35, 50, 5, 6); // Foreground left boost pad
    drawBoostPad(61, 50, 5, 6); // Foreground right boost pad
    drawBoostPad(53, 41, 4, 4); // Midground center boost pad
    // Golden star-archways spanning cleanly over the rainbow road (separated in depth)
    const drawRainbowArch = (baseY, archH, thickness, hasBigStar) => {
      const { cx, halfW } = rrTrack(baseY);
      const span = Math.round(halfW + 2);
      // Soft golden halo along arch crown
      for (let a = 0; a <= 180; a += 6) {
        const rad = (a * Math.PI) / 180;
        const ax = Math.round(cx + Math.cos(rad) * span);
        const ay = Math.round(baseY - Math.sin(rad) * archH);
        pxRect(ctx, ax - 1, ay - 1, thickness + 2, thickness + 2, 'rgba(250, 204, 21, 0.22)');
      }
      // Solid golden arch ring
      for (let a = 0; a <= 180; a += 4) {
        const rad = (a * Math.PI) / 180;
        const ax = Math.round(cx + Math.cos(rad) * span);
        const ay = Math.round(baseY - Math.sin(rad) * archH);
        pxRect(ctx, ax, ay, thickness, thickness, (a % 24 < 12) ? '#facc15' : '#f59e0b');
        pxRect(ctx, ax, ay, 1, 1, '#fef9c3');
      }
      // Glowing golden arch bases anchoring to curbs
      pxRect(ctx, cx - span - 1, baseY - 2, thickness + 2, 3, '#f59e0b');
      pxRect(ctx, cx + span - 1, baseY - 2, thickness + 2, 3, '#f59e0b');
      pxRect(ctx, cx - span, baseY - 2, thickness, 1, '#fef08a');
      pxRect(ctx, cx + span, baseY - 2, thickness, 1, '#fef08a');
      // Golden Super Star ornament perched at the apex of the arch
      const topX = Math.round(cx);
      const topY = Math.round(baseY - archH);
      if (hasBigStar) {
        pxCircle(ctx, topX, topY, 4, 'rgba(254, 240, 138, 0.30)');
        pxRect(ctx, topX, topY - 3, 1, 7, '#facc15');
        pxRect(ctx, topX - 3, topY, 7, 1, '#facc15');
        pxRect(ctx, topX - 1, topY - 1, 3, 3, '#fde047');
        pxRect(ctx, topX - 2, topY + 2, 1, 1, '#f59e0b');
        pxRect(ctx, topX + 2, topY + 2, 1, 1, '#f59e0b');
        pxRect(ctx, topX, topY, 1, 1, '#ffffff');
      } else {
        pxRect(ctx, topX, topY - 1, 1, 3, '#fef08a');
        pxRect(ctx, topX - 1, topY, 3, 1, '#fef08a');
        pxRect(ctx, topX, topY, 1, 1, '#ffffff');
      }
    };
    drawRainbowArch(24, 6, 1, false); // Distant horizon golden arch
    drawRainbowArch(36, 14, 2, true); // Hero midground golden star-arch
  } else if (sceneId === 'scene-birchforest') {
    // 🌳 Birch Forest — peaceful real-world natural woodland: sunlit sky through golden-green & spring-green canopies, papery white birch trunks at varying depths, dappled light, ferns, wildflowers & winding woodland trail
    // Soft sunlit morning sky peeking through the treetops
    pxRect(ctx, 0, 0, 96, 8, '#bae6fd');
    pxRect(ctx, 0, 8, 96, 9, '#e0f2fe');
    pxRect(ctx, 0, 17, 96, 10, '#fef9c3');
    pxRect(ctx, 0, 27, 96, 12, '#ecfccb');
    // Distant misty sage woodland ridges & sunlit grove haze
    for (let x = 0; x < 96; x++) {
      const h1 = Math.round(28 + Math.sin(x * 0.08 + 0.4) * 2.5);
      pxRect(ctx, x, h1, 1, 40 - h1, '#bef264');
      const h2 = Math.round(32 + Math.sin(x * 0.11 + 2.2) * 2);
      pxRect(ctx, x, h2, 1, 40 - h2, '#84cc16');
    }
    // Distant slender pale silver-white birch trunks tucked beneath the left & right woodland canopies
    [[13, 14, 37, 1], [29, 12, 38, 1], [38, 11, 37, 1], [58, 11, 37, 1], [67, 13, 38, 1], [82, 13, 38, 1]].forEach(([bx, topY, botY, w]) => {
      pxRect(ctx, bx, topY, w, botY - topY, '#e2e8f0');
      for (let y = topY + 3; y < botY - 2; y += 5) {
        pxRect(ctx, bx, y, 1, 1, '#94a3b8');
      }
    });
    // Mossy sunlit woodland forest floor
    pxRect(ctx, 0, 36, 96, 5, '#84cc16');
    pxRect(ctx, 0, 41, 96, 7, '#65a30d');
    pxRect(ctx, 0, 48, 96, 7, '#4d7c0f');
    pxRect(ctx, 0, 55, 96, 5, '#3f6212');
    // Dappled golden sunlight patches glowing across the mossy grass
    [
      [14, 39, 10, 2], [32, 42, 12, 2], [58, 40, 11, 2], [75, 44, 9, 2],
      [20, 49, 11, 2], [64, 51, 12, 2], [11, 56, 9, 2], [78, 55, 10, 2]
    ].forEach(([dx, dy, dw, dh]) => {
      pxRect(ctx, dx, dy, dw, dh, 'rgba(254, 240, 138, 0.30)');
      pxRect(ctx, dx + 2, dy, Math.max(2, dw - 4), 1, '#d9f99d');
    });
    // Winding natural dirt woodland trail sweeping from sunlit clearing to foreground
    for (let y = 37; y < 60; y++) {
      const t = (y - 37) / 22;
      const cx = Math.round(50 + Math.sin(t * Math.PI * 1.35 + 0.5) * 6 - t * 3);
      const halfW = Math.round(2.5 + t * 9.5);
      // Soft mossy trail verge
      pxRect(ctx, cx - halfW - 1, y, (halfW + 1) * 2, 1, '#3f6212');
      // Earthy woodland dirt base
      pxRect(ctx, cx - halfW, y, halfW * 2, 1, (y % 2 === 0) ? '#b45309' : '#a16207');
      // Sunlit sandy-loam center track
      const inner = Math.max(1, halfW - 2);
      pxRect(ctx, cx - inner, y, inner * 2, 1, (y % 3 === 0) ? '#d6b27c' : '#caa268');
      // Warm dappled light streaks across the trail
      if (y === 41 || y === 47 || y === 53 || y === 57) {
        pxRect(ctx, cx - inner + 1, y, Math.max(2, inner), 1, '#fde68a');
      }
    }
    // Tiny woodland trail pebbles & leaf litter
    [[44, 48, '#78716c'], [51, 52, '#94a3b8'], [40, 56, '#78716c'], [49, 44, '#a16207'], [54, 57, '#78716c']].forEach(([px, py, col]) => {
      pxRect(ctx, px, py, 1, 1, col);
    });
    // Soft diagonal sunbeams filtering down through the canopy clearing
    for (let y = 10; y < 44; y++) {
      const shift = Math.round((y - 10) * 0.25);
      pxRect(ctx, 43 + shift, y, 5, 1, 'rgba(254, 249, 195, 0.14)');
      pxRect(ctx, 52 + shift, y, 4, 1, 'rgba(254, 249, 195, 0.12)');
    }
    // Helper to render authentic papery white real-world birch trunks with subtle dark bark markings & organic twigs
    const drawBirchTree = (baseX, baseY, topY, width, lean, seed) => {
      // Soft mossy root shadow
      pxRect(ctx, baseX - 1, baseY, width + 3, 1, '#365314');
      for (let y = topY; y <= baseY; y++) {
        const t = (baseY - y) / Math.max(1, baseY - topY);
        const x = Math.round(baseX + lean * t);
        const w = (y > baseY - 3 && width >= 3) ? width + 1 : width;
        // Creamy papery white trunk with gentle cool-grey shading on right edge
        pxRect(ctx, x, y, w, 1, '#f8fafc');
        pxRect(ctx, x, y, 1, 1, '#ffffff');
        if (w >= 3) {
          pxRect(ctx, x + w - 1, y, 1, 1, '#cbd5e1');
        } else if (w === 2) {
          pxRect(ctx, x + 1, y, 1, 1, '#e2e8f0');
        }
        // Subtle dark papery horizontal birch bark lenticels & textured base
        if (y > baseY - 3) {
          pxRect(ctx, x + ((y + seed) % w), y, Math.min(2, w), 1, '#475569');
        } else if (((y * 7 + seed * 13) % 11) === 0) {
          const bx = x + ((y + seed) % Math.max(1, w - 1));
          pxRect(ctx, bx, y, Math.min(2, w), 1, '#334155');
        } else if (((y * 5 + seed * 11) % 13) === 0) {
          pxRect(ctx, x + (w - 1), y, 1, 1, '#64748b');
        }
      }
      // Slender natural upward-forking twigs tucked neatly into the leafy canopy
      const topX = Math.round(baseX + lean);
      for (let i = 1; i <= 3; i++) {
        pxRect(ctx, topX - i, topY + 6 - i, 1, 1, '#78716c');
        pxRect(ctx, topX + width - 1 + i, topY + 7 - i, 1, 1, '#94a3b8');
      }
    };
    // Mid-depth birch trunks
    drawBirchTree(19, 41, 11, 2, -1, 1);
    drawBirchTree(35, 40, 12, 2, 1, 2);
    drawBirchTree(61, 41, 11, 2, -1, 3);
    drawBirchTree(77, 42, 12, 2, 1, 4);
    // Foreground framing papery white birch trunks (leaving center trail & clearing open!)
    drawBirchTree(4, 52, 6, 4, 1, 5);
    drawBirchTree(25, 47, 8, 3, -1, 6);
    drawBirchTree(70, 48, 8, 3, 1, 7);
    drawBirchTree(87, 53, 5, 4, -1, 8);
    // Layered golden-green & spring-green natural leafy canopies (organic feathery edges, sky peeking through center!)
    const canopyClusters = [
      // Deep shade back clusters
      [6, 4, 9, '#15803d'], [20, 3, 8, '#3f6212'], [34, 2, 7, '#15803d'],
      [64, 2, 8, '#3f6212'], [78, 4, 9, '#15803d'], [92, 5, 8, '#15803d'],
      [3, 13, 7, '#3f6212'], [93, 14, 7, '#3f6212'],
      // Mid spring-green clusters
      [10, 7, 8, '#4d7c0f'], [25, 6, 7, '#65a30d'], [37, 5, 6, '#65a30d'],
      [60, 6, 6, '#4d7c0f'], [73, 7, 8, '#65a30d'], [87, 8, 8, '#4d7c0f'],
      [15, 13, 5, '#65a30d'], [82, 14, 6, '#65a30d'],
      // Sunlit golden-green & chartreuse crown highlights
      [14, 6, 5, '#84cc16'], [28, 7, 5, '#a3e635'], [38, 8, 4, '#bef264'],
      [59, 8, 4, '#a3e635'], [70, 8, 5, '#84cc16'], [83, 9, 5, '#a3e635'],
      [9, 11, 4, '#a3e635'], [90, 12, 4, '#84cc16'], [22, 11, 3, '#bef264'], [76, 12, 3, '#bef264']
    ];
    canopyClusters.forEach(([cx, cy, r, col]) => {
      pxCircle(ctx, cx, cy, r, col);
    });
    // Delicate feathery scattered sunlit pixel leaves along canopy edges
    [
      [41, 10, '#a3e635'], [43, 8, '#bef264'], [54, 9, '#a3e635'], [56, 11, '#bef264'],
      [18, 17, '#84cc16'], [27, 15, '#a3e635'], [68, 15, '#84cc16'], [79, 18, '#a3e635'],
      [11, 18, '#65a30d'], [86, 19, '#65a30d'], [32, 12, '#fde047'], [64, 12, '#fde047'],
      [15, 9, '#fde047'], [74, 10, '#fde047']
    ].forEach(([lx, ly, col]) => {
      pxRect(ctx, lx, ly, 2, 1, col);
    });
    // Mossy woodland ferns nestled around tree roots & foreground edges
    const drawFern = (fx, fy) => {
      pxRect(ctx, fx, fy + 2, 5, 1, '#15803d');
      pxRect(ctx, fx - 2, fy + 1, 3, 1, '#16a34a');
      pxRect(ctx, fx + 4, fy + 1, 3, 1, '#16a34a');
      pxRect(ctx, fx - 3, fy, 2, 1, '#4ade80');
      pxRect(ctx, fx + 6, fy, 2, 1, '#4ade80');
      pxRect(ctx, fx + 1, fy - 1, 3, 2, '#22c55e');
      pxRect(ctx, fx + 2, fy - 2, 1, 1, '#84cc16');
    };
    drawFern(8, 52);
    drawFern(21, 46);
    drawFern(66, 47);
    drawFern(81, 52);
    drawFern(2, 44);
    drawFern(90, 45);
    // Small mossy woodland rocks near left & right trail edges
    [[16, 55, 5], [75, 56, 5]].forEach(([rx, ry, rw]) => {
      pxRect(ctx, rx, ry, rw, 3, '#64748b');
      pxRect(ctx, rx + 1, ry, rw - 2, 1, '#84cc16'); // soft green moss cap
      pxRect(ctx, rx + rw - 1, ry + 1, 1, 2, '#475569');
    });
    // Cheerful woodland wildflowers (white anemones, buttercups, bluebells & pink blossoms)
    [
      [13, 47, '#ffffff'], [17, 50, '#fde047'], [28, 52, '#60a5fa'], [31, 45, '#ffffff'],
      [28, 56, '#f472b6'], [63, 44, '#fde047'], [68, 53, '#60a5fa'], [73, 50, '#ffffff'],
      [80, 47, '#f472b6'], [85, 56, '#fde047'], [6, 57, '#60a5fa'], [92, 51, '#ffffff']
    ].forEach(([wx, wy, col]) => {
      pxRect(ctx, wx, wy + 1, 1, 2, '#15803d');
      pxRect(ctx, wx, wy, 2, 1, col);
      pxRect(ctx, wx, wy + 1, 1, 1, col);
    });
  } else if (sceneId === 'scene-aquaticruin') {
    // 🏛️ Sonic Aquatic Ruin Zone — iconic Sonic 2 flooded ancient temple: distant lush hills & blue sky, weathered mossy pillars, carved archway & midground platform, hanging vines & shimmering blue-teal water with submerged pillars
    // Bright Sonic 2 daytime blue sky at the top (extends safely below hill troughs)
    pxRect(ctx, 0, 0, 96, 5, '#1d4ed8');
    pxRect(ctx, 0, 5, 96, 5, '#3b82f6');
    pxRect(ctx, 0, 10, 96, 5, '#60a5fa');
    pxRect(ctx, 0, 15, 96, 12, '#93c5fd');
    // Fluffy pixel clouds drifting across the sky
    pxCloud(ctx, 18, 3, 1, '#ffffff', '#dbeafe');
    pxCloud(ctx, 64, 4, 1, '#ffffff', '#dbeafe');
    // Distant lush rolling emerald hills & ancient forested ruins skyline
    for (let x = 0; x < 96; x++) {
      const h1 = Math.round(18 + Math.sin(x * 0.07 + 0.5) * 3.5);
      pxRect(ctx, x, h1, 1, 41 - h1, '#0d9488');
      pxRect(ctx, x, h1, 1, 1, '#14b8a6');
      const h2 = Math.round(23 + Math.sin(x * 0.095 + 2.4) * 3);
      pxRect(ctx, x, h2, 1, 41 - h2, '#15803d');
      pxRect(ctx, x, h2, 1, 1, '#22c55e');
    }
    // Distant shimmering temple waterfall cascading down far hillside (stopping cleanly at treeline)
    pxRect(ctx, 57, 20, 4, 12, '#38bdf8');
    pxRect(ctx, 58, 20, 2, 12, '#bae6fd');
    for (let wy = 21; wy < 32; wy += 3) {
      pxRect(ctx, 58, wy, 2, 1, '#ffffff');
    }
    // Lush dark jungle treeline behind the flooded temple
    for (let x = 0; x < 96; x += 6) {
      pxCircle(ctx, x + 2, 31, 5, '#064e3b');
      pxCircle(ctx, x + 4, 29, 3, '#14532d');
    }
    // Shimmering blue-teal flooded water base along the lower section (y = 41..60)
    const waterY = 41;
    pxRect(ctx, 0, waterY, 96, 4, '#0891b2');
    pxRect(ctx, 0, waterY + 4, 96, 5, '#0e7490');
    pxRect(ctx, 0, waterY + 9, 96, 5, '#155e75');
    pxRect(ctx, 0, waterY + 14, 96, 5, '#164e63');
    // Sunken carved temple seabed stones along the very bottom
    for (let x = 0; x < 96; x += 8) {
      pxRect(ctx, x, 56, 7, 4, '#134e5e');
      pxRect(ctx, x, 56, 7, 1, '#1e6b7b');
    }
    // Helper to draw weathered fluted ancient stone pillars (above water & submerged beneath!)
    const drawRuinPillar = (px, topY, w, hasCapital, brokenTop) => {
      // Above-water weathered stone column
      const bodyTop = brokenTop ? topY + 3 : topY;
      const aboveH = Math.max(0, waterY - bodyTop);
      if (brokenTop) {
        // Stepped ancient broken left shoulder rising seamlessly against the sky gradient
        const leftW = Math.floor(w / 2);
        pxRect(ctx, px, topY, leftW, 3, '#a8a29e');
        pxRect(ctx, px, topY, 2, 3, '#d6d3d1');
        pxRect(ctx, px, topY, leftW + 1, 2, '#16a34a');
        pxRect(ctx, px + 1, topY - 1, 3, 1, '#4ade80');
      }
      if (aboveH > 0) {
        pxRect(ctx, px, bodyTop, w, aboveH, '#a8a29e');
        pxRect(ctx, px, bodyTop, 2, aboveH, '#d6d3d1'); // sunlit left face
        pxRect(ctx, px + w - 2, bodyTop, 2, aboveH, '#57534e'); // shaded right face
        // Classical vertical fluting grooves
        for (let fx = px + 2; fx < px + w - 2; fx += 2) {
          pxRect(ctx, fx, bodyTop + 2, 1, Math.max(0, aboveH - 3), '#78716c');
        }
        // Horizontal ancient block seams & cracks
        for (let sy = bodyTop + 6; sy < waterY; sy += 7) {
          pxRect(ctx, px, sy, w, 1, '#57534e');
          pxRect(ctx, px + 1, sy + 1, w - 2, 1, '#e7e5e4');
        }
        // Weathered moss patches clinging to the stone
        for (let my = bodyTop + 3; my < waterY - 2; my += 9) {
          pxRect(ctx, px, my, 3, 2, '#16a34a');
          pxRect(ctx, px + 1, my, 2, 1, '#4ade80');
        }
        if (hasCapital) {
          pxRect(ctx, px - 1, bodyTop, w + 2, 3, '#d6d3d1');
          pxRect(ctx, px - 1, bodyTop + 2, w + 2, 1, '#57534e');
          pxRect(ctx, px - 1, bodyTop, w + 2, 1, '#22c55e'); // mossy cap top
        }
      }
      // Submerged lower portion of the pillar visible through shimmering blue-teal water!
      for (let y = waterY; y < 58; y++) {
        const ripple = Math.round(Math.sin(y * 0.65) * 0.6);
        const sx = px + ripple;
        pxRect(ctx, sx, y, w, 1, '#1e6b7b');
        pxRect(ctx, sx, y, 2, 1, '#2c8394');
        pxRect(ctx, sx + w - 2, y, 2, 1, '#124b59');
        if (y % 6 === 0) {
          pxRect(ctx, sx, y, w, 1, '#124b59');
        }
      }
    };
    // Background archway supporting columns (descending right into the water!)
    drawRuinPillar(24, 18, 7, false, false);
    drawRuinPillar(65, 18, 7, false, false);
    // Iconic midground carved stone temple archway lintel & pediment (x = 20..76, y = 12..19)
    pxRect(ctx, 20, 13, 56, 6, '#a8a29e');
    pxRect(ctx, 20, 13, 56, 1, '#e7e5e4');
    pxRect(ctx, 20, 18, 56, 1, '#57534e');
    // Carved geometric Sonic 2 frieze blocks along the archway lintel
    for (let x = 22; x < 74; x += 6) {
      pxRect(ctx, x, 14, 4, 3, '#78716c');
      pxRect(ctx, x + 1, 15, 2, 1, '#d6d3d1');
    }
    // Weathered stepped pediment & emerald moss crown atop the archway
    pxRect(ctx, 27, 10, 42, 3, '#a8a29e');
    pxRect(ctx, 35, 8, 26, 2, '#d6d3d1');
    pxRect(ctx, 20, 12, 56, 1, '#16a34a');
    pxRect(ctx, 26, 10, 16, 1, '#22c55e');
    pxRect(ctx, 48, 8, 13, 1, '#4ade80');
    // Inner curved stone arch spandrels under lintel
    pxRect(ctx, 31, 19, 4, 2, '#78716c');
    pxRect(ctx, 31, 21, 2, 2, '#57534e');
    pxRect(ctx, 61, 19, 4, 2, '#78716c');
    pxRect(ctx, 63, 21, 2, 2, '#57534e');
    // Foreground left & right towering weathered ancient temple pillars (extending into water!)
    drawRuinPillar(4, 3, 10, true, false);
    drawRuinPillar(82, 7, 10, false, true);
    // Midground solid mossy carved stone platform (spacious flat deck for placing Sonic & characters!)
    pxRect(ctx, 18, 34, 60, 6, '#a8a29e');
    pxRect(ctx, 18, 39, 60, 1, '#57534e');
    // Classic Sonic 2 carved checkered stone reliefs on platform fascia
    for (let x = 18; x < 78; x += 6) {
      pxRect(ctx, x, 35, 5, 4, (x % 12 === 0) ? '#78716c' : '#a8a29e');
      pxRect(ctx, x + 1, 36, 3, 2, (x % 12 === 0) ? '#a8a29e' : '#d6d3d1');
      pxRect(ctx, x + 5, 35, 1, 4, '#57534e');
    }
    // Lush vibrant emerald moss & grass carpet along the platform top edge
    pxRect(ctx, 17, 32, 62, 2, '#16a34a');
    pxRect(ctx, 17, 32, 62, 1, '#4ade80');
    for (let x = 19; x < 77; x += 5) {
      pxRect(ctx, x, 34, 2, 2, '#15803d');
    }
    // Floating classic golden Sonic rings above the midground stone platform
    [[38, 27], [46, 27], [54, 27]].forEach(([rx, ry]) => {
      pxRect(ctx, rx, ry, 4, 4, '#facc15');
      pxRect(ctx, rx + 1, ry, 2, 1, '#fef08a');
      pxRect(ctx, rx + 1, ry + 1, 2, 2, '#15803d');
    });
    // Draped hanging lush green vines cascading from archway & pillars
    [
      [13, 6, 17], [23, 13, 11], [34, 18, 9], [43, 18, 6],
      [56, 18, 10], [64, 18, 7], [74, 13, 13], [83, 10, 15]
    ].forEach(([vx, vy, vh], idx) => {
      for (let i = 0; i < vh; i++) {
        const sway = Math.round(Math.sin(i * 0.45 + idx) * 0.8);
        pxRect(ctx, vx + sway, vy + i, 1, 1, i % 3 === 0 ? '#4ade80' : '#16a34a');
        if (i % 3 === 1) {
          pxRect(ctx, vx + sway + (idx % 2 === 0 ? 1 : -1), vy + i, 1, 1, '#22c55e');
        }
      }
    });
    // Crisp shimmering waterline & translucent teal water caustics over the submerged pillars
    for (let x = 0; x < 96; x++) {
      const wave = Math.round(Math.sin(x * 0.24) * 0.6);
      pxRect(ctx, x, waterY + wave, 1, 1, (x % 4 === 0) ? '#ffffff' : '#67e8f9');
      pxRect(ctx, x, waterY + 1 + wave, 1, 1, 'rgba(165, 243, 252, 0.55)');
    }
    // Shimmering underwater turquoise light ribbons
    [
      [16, 45, 9], [36, 46, 12], [58, 44, 10], [74, 47, 8],
      [10, 51, 11], [42, 52, 13], [66, 50, 9], [25, 55, 10], [54, 56, 11]
    ].forEach(([rx, ry, rw]) => {
      pxRect(ctx, rx, ry, rw, 1, 'rgba(103, 232, 249, 0.40)');
    });
    // Rising underwater air bubbles
    [[19, 53], [20, 49], [49, 54], [50, 50], [49, 46], [76, 52], [77, 48]].forEach(([bx, by]) => {
      pxRect(ctx, bx, by, 1, 1, '#e0f2fe');
    });
  } else if (sceneId === 'scene-icecave') {
    // 🧊 Minecraft Ice Cave — Deep Freeze underground cavern: dark stone/slate ceiling with glowing icicles, blocky packed-ice & bright blue-ice walls, glowing ice crystal clusters, snow-dusted stone floor & frosty brittle-ice pool
    // Deep underground cavern interior backdrop (4x4 blocky deepslate stone texture)
    for (let y = 0; y < 60; y += 4) {
      for (let x = 0; x < 96; x += 4) {
        const alt = (((x >> 2) + (y >> 2)) & 1);
        pxRect(ctx, x, y, 4, 4, alt ? '#0d1526' : '#111c33');
        pxRect(ctx, x, y, 4, 1, '#172540');
        pxRect(ctx, x, y + 3, 4, 1, '#080d18');
      }
    }
    // Distant cavernous depth packed-ice columns in the far background
    [[30, 8, 8], [58, 10, 8]].forEach(([cx, cy, cw]) => {
      for (let y = cy; y < 44; y += 4) {
        for (let x = cx; x < cx + cw; x += 4) {
          const alt = (((x >> 2) + (y >> 2)) & 1);
          pxRect(ctx, x, y, 4, 4, alt ? '#172f54' : '#1d3c6a');
          pxRect(ctx, x + 1, y + 1, 1, 1, '#2563eb');
          pxRect(ctx, x + 2, y + 2, 1, 1, '#1e40af');
        }
      }
    });
    // Helper: authentic 4x4 Minecraft block drawers (deepslate, packed ice, bright blue ice)
    const drawSlateBlock = (bx, by) => {
      const alt = (((bx >> 2) + (by >> 2)) & 1);
      pxRect(ctx, bx, by, 4, 4, alt ? '#334155' : '#293548');
      pxRect(ctx, bx, by, 4, 1, '#475569');
      pxRect(ctx, bx, by + 3, 4, 1, '#1e293b');
      pxRect(ctx, bx + 1, by + 2, 2, 1, '#1e293b');
    };
    const drawIceBlock = (bx, by, brightBlue) => {
      if (brightBlue) {
        // Bright glowing Minecraft Blue Ice block
        pxRect(ctx, bx, by, 4, 4, '#0ea5e9');
        pxRect(ctx, bx, by, 4, 1, '#38bdf8');
        pxRect(ctx, bx, by + 3, 4, 1, '#0284c7');
        pxRect(ctx, bx + 1, by + 1, 1, 1, '#bae6fd');
        pxRect(ctx, bx + 2, by + 2, 1, 1, '#67e8f9');
      } else {
        // Classic Minecraft Packed Ice block
        pxRect(ctx, bx, by, 4, 4, '#60a5fa');
        pxRect(ctx, bx, by, 4, 1, '#93c5fd');
        pxRect(ctx, bx, by + 3, 4, 1, '#3b82f6');
        pxRect(ctx, bx + 1, by + 1, 1, 1, '#dbeafe');
        pxRect(ctx, bx + 2, by + 2, 1, 1, '#e0f2fe');
      }
    };
    // Dark stone/deepslate blocky cave ceiling arching across the top
    const ceilDepth = [
      3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1, 1,
      1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3
    ]; // height in 4px blocks across 24 columns (96px)
    for (let col = 0; col < 24; col++) {
      const h = ceilDepth[col];
      for (let row = 0; row < h; row++) {
        drawSlateBlock(col * 4, row * 4);
      }
    }
    // Blocky Packed-Ice & Bright Blue-Ice cavern walls framing left & right
    const leftWallW = [5, 5, 4, 4, 3, 3, 4, 4, 4, 5, 5, 5]; // blocks wide per 4px row (y=0..48)
    for (let row = 2; row < 11; row++) {
      const bw = leftWallW[row] || 3;
      for (let col = 0; col < bw; col++) {
        const isBlue = ((col + row) % 3 === 0) || (col === bw - 1 && row % 2 === 0);
        if (col === 0 && row < 6) {
          drawSlateBlock(col * 4, row * 4);
        } else {
          drawIceBlock(col * 4, row * 4, isBlue);
        }
      }
    }
    const rightWallW = [5, 5, 4, 4, 3, 3, 3, 4, 4, 5, 5, 5];
    for (let row = 2; row < 11; row++) {
      const bw = rightWallW[row] || 3;
      for (let c = 0; c < bw; c++) {
        const col = 23 - c;
        const isBlue = ((col + row) % 3 === 1) || (c === bw - 1 && row % 2 === 1);
        if (c === 0 && row < 6) {
          drawSlateBlock(col * 4, row * 4);
        } else {
          drawIceBlock(col * 4, row * 4, isBlue);
        }
      }
    }
    // Glowing icy-white & cyan hanging icicles lining the dark cave ceiling
    const icicles = [
      [15, 12, 7], [21, 8, 10], [27, 8, 6], [33, 4, 11], [39, 4, 8],
      [46, 4, 13], [53, 4, 9], [60, 4, 12], [67, 4, 7], [73, 8, 10], [79, 12, 7]
    ];
    icicles.forEach(([ix, iy, len], idx) => {
      // Soft ethereal cyan glow around prominent icicles
      if (idx % 2 === 1) {
        pxCircle(ctx, ix + 1, iy + Math.floor(len * 0.55), 5, 'rgba(34, 211, 238, 0.14)');
      }
      // Blocky tapered Minecraft icicle body
      pxRect(ctx, ix, iy, 3, Math.max(2, Math.floor(len * 0.35)), '#38bdf8');
      pxRect(ctx, ix + 1, iy, 1, Math.max(2, Math.floor(len * 0.35)), '#e0f2fe');
      const midY = iy + Math.floor(len * 0.35);
      const midH = Math.max(2, Math.floor(len * 0.38));
      pxRect(ctx, ix + 1, midY, 2, midH, '#67e8f9');
      pxRect(ctx, ix + 1, midY, 1, midH, '#ffffff');
      // Sharp glowing icy tip
      const tipY = midY + midH;
      pxRect(ctx, ix + 1, tipY, 1, Math.max(1, iy + len - tipY), '#e0f2fe');
      pxRect(ctx, ix + 1, iy + len - 1, 1, 1, '#ffffff');
    });
    // Snow-dusted blocky stone cavern floor ledges (plenty of clear room for characters!)
    // Center back snow-dusted terrace (x = 24..72, y = 40..48)
    for (let x = 24; x < 72; x += 4) {
      drawSlateBlock(x, 40);
      drawSlateBlock(x, 44);
      // Crisp Minecraft snow-layer cap on top
      pxRect(ctx, x, 40, 4, 2, '#ffffff');
      pxRect(ctx, x, 42, 4, 1, (x % 8 === 0) ? '#dbeafe' : '#bae6fd');
    }
    // Left & right raised snow-dusted stone floor shelves (x = 0..24 & x = 72..96, y = 44..52)
    for (let x = 0; x < 24; x += 4) {
      drawSlateBlock(x, 44);
      drawSlateBlock(x, 48);
      pxRect(ctx, x, 44, 4, 2, '#ffffff');
      pxRect(ctx, x, 46, 4, 1, '#dbeafe');
    }
    for (let x = 72; x < 96; x += 4) {
      drawSlateBlock(x, 44);
      drawSlateBlock(x, 48);
      pxRect(ctx, x, 44, 4, 2, '#ffffff');
      pxRect(ctx, x, 46, 4, 1, '#dbeafe');
    }
    // Glowing ice crystal clusters sprouting on cavern shelves
    const drawCrystalCluster = (cx, baseY) => {
      pxCircle(ctx, cx, baseY - 5, 6, 'rgba(34, 211, 238, 0.22)');
      // Left angled spire
      pxRect(ctx, cx - 4, baseY - 4, 2, 4, '#06b6d4');
      pxRect(ctx, cx - 5, baseY - 5, 2, 2, '#67e8f9');
      pxRect(ctx, cx - 5, baseY - 6, 1, 1, '#ffffff');
      // Tall center crystal spire
      pxRect(ctx, cx - 1, baseY - 7, 3, 7, '#22d3ee');
      pxRect(ctx, cx, baseY - 8, 1, 7, '#e0f2fe');
      pxRect(ctx, cx, baseY - 9, 1, 2, '#ffffff');
      // Right angled spire
      pxRect(ctx, cx + 2, baseY - 5, 2, 5, '#0891b2');
      pxRect(ctx, cx + 3, baseY - 6, 2, 2, '#22d3ee');
      pxRect(ctx, cx + 4, baseY - 7, 1, 1, '#bae6fd');
    };
    drawCrystalCluster(15, 44); // Left shelf crystal cluster
    drawCrystalCluster(80, 44); // Right shelf crystal cluster
    // Smaller glowing crystal bud anchored cleanly on upper-left packed-ice ledge (x=12..16, y=24)
    pxCircle(ctx, 14, 22, 4, 'rgba(103, 232, 249, 0.22)');
    pxRect(ctx, 12, 21, 2, 3, '#22d3ee');
    pxRect(ctx, 13, 19, 1, 5, '#ffffff');
    pxRect(ctx, 14, 22, 2, 2, '#06b6d4');
    // Frosty frozen aquifer / brittle-ice pool spanning along the bottom (y = 48..60)
    // Deep icy underground aquifer beneath the brittle ice (preserving stone banks at x<20 & x>=76 on y=48..51)
    pxRect(ctx, 20, 48, 56, 4, '#0c4a6e');
    pxRect(ctx, 0, 52, 96, 8, '#0c4a6e');
    // Blocky frozen brittle-ice panes across the pool surface
    for (let y = 48; y < 60; y += 4) {
      for (let x = 0; x < 96; x += 4) {
        // Keep left/right corners anchored under stone shelves at y=48
        if (y === 48 && (x < 20 || x >= 76)) continue;
        const alt = (((x >> 2) + (y >> 2)) & 1);
        const col = y === 48 ? (alt ? '#38bdf8' : '#7dd3fc') : (y === 52 ? (alt ? '#0ea5e9' : '#38bdf8') : (alt ? '#0284c7' : '#0369a1'));
        pxRect(ctx, x, y, 4, 4, col);
        pxRect(ctx, x, y, 4, 1, y < 56 ? '#bae6fd' : '#38bdf8');
        pxRect(ctx, x + 1, y + 1, 1, 1, y < 56 ? '#e0f2fe' : '#7dd3fc');
      }
    }
    // Crisp brittle-ice fracture cracks & icy shoreline frost rim
    pxRect(ctx, 20, 48, 56, 1, '#e0f2fe');
    [
      [27, 50, 5], [31, 51, 4], [44, 53, 6], [49, 54, 4],
      [62, 50, 5], [60, 51, 4], [36, 56, 7], [71, 55, 5], [14, 54, 6]
    ].forEach(([fx, fy, fw]) => {
      pxRect(ctx, fx, fy, fw, 1, '#e0f2fe');
      pxRect(ctx, fx + 1, fy + 1, Math.max(2, fw - 2), 1, '#0369a1');
    });
    // Subtle glowing cyan reflections of the overhead icicles on the frozen pool
    [[33, 50, 4], [46, 51, 5], [60, 50, 4], [15, 53, 4], [80, 53, 4]].forEach(([rx, ry, rw]) => {
      pxRect(ctx, rx, ry, rw, 2, 'rgba(165, 243, 252, 0.35)');
    });
    // Tiny floating chilly frost sparkles in the cavern air
    [[26, 26], [42, 22], [54, 28], [67, 24], [38, 34], [61, 35], [22, 37], [74, 36]].forEach(([sx, sy], i) => {
      pxRect(ctx, sx, sy, 1, 1, i % 2 === 0 ? '#ffffff' : '#67e8f9');
    });
  }

  sceneBgCache.set(sceneId, c);
  return c;
}

function encodeGridBase36(grid) {
  let s = '';
  for (let i = 0; i < grid.length; i++) s += (grid[i] || 0).toString(36);
  return s;
}

function decodeGridBase36(str, len) {
  const arr = new Uint16Array(len);
  for (let i = 0; i < len && i < str.length; i++) {
    const v = parseInt(str[i], 36);
    arr[i] = Number.isFinite(v) ? v : 0;
  }
  return arr;
}

function loadSavedScenes() {
  try {
    const raw = localStorage.getItem(SCENES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return (parsed && typeof parsed === 'object') ? parsed : {};
  } catch (e) {
    return {};
  }
}

function writeSavedScenes(map) {
  try {
    localStorage.setItem(SCENES_STORAGE_KEY, JSON.stringify(map));
  } catch (e) {
    showToast('Storage almost full — delete an old scene if needed');
  }
}

function deleteSavedScene(id) {
  const map = loadSavedScenes();
  delete map[id];
  writeSavedScenes(map);
}

// Active Scene Studio State
let activeScene = null;
let selectedStickerUid = null;
let sceneRenderRaf = null;
let sceneSaveTimer = null;
const sceneMetrics = { scale: 6, canvasW: 576, canvasH: 360 };
let sceneDrag = null;

function getStickerPixelColor(obj, idx) {
  if (obj && obj.customColors && obj.customColors[idx]) {
    return obj.customColors[idx];
  }
  return (obj && obj.palette && obj.palette[obj.grid[idx]]) || '#cccccc';
}

function buildStickerCanvas(sticker) {
  const c = document.createElement('canvas');
  c.width = sticker.width;
  c.height = sticker.height;
  const ctx = c.getContext('2d');
  const mask = sticker.mask;
  for (let y = 0; y < sticker.height; y++) {
    for (let x = 0; x < sticker.width; x++) {
      const i = y * sticker.width + x;
      if (mask && mask[i]) continue; // transparent pixel
      ctx.fillStyle = getStickerPixelColor(sticker, i);
      ctx.fillRect(x, y, 1, 1);
    }
  }
  sticker._canvas = c;
  return c;
}

function saveActiveSceneNow() {
  if (!activeScene) return;
  const map = loadSavedScenes();
  map[activeScene.id] = {
    id: activeScene.id,
    sceneId: activeScene.sceneId,
    name: activeScene.name,
    updatedAt: Date.now(),
    stickers: activeScene.stickers.map(st => {
      const out = {
        uid: st.uid,
        sourceId: st.sourceId,
        name: st.name,
        width: st.width,
        height: st.height,
        palette: st.palette,
        grid36: encodeGridBase36(st.grid),
        maskB64: encodeBitset(st.mask),
        x: st.x,
        y: st.y,
        scale: st.scale,
        flipX: !!st.flipX
      };
      if (st.customColors && typeof st.customColors === 'object' && Object.keys(st.customColors).length > 0) {
        out.customColors = { ...st.customColors };
      }
      return out;
    })
  };
  writeSavedScenes(map);
}

function scheduleSaveActiveScene() {
  clearTimeout(sceneSaveTimer);
  sceneSaveTimer = setTimeout(saveActiveSceneNow, 300);
}

function renderSceneThumbUrl(sceneId, stickers) {
  const scale = 3;
  const c = document.createElement('canvas');
  c.width = SCENE_W * scale;
  c.height = SCENE_H * scale;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(getSceneBackgroundCanvas(sceneId), 0, 0, c.width, c.height);

  if (Array.isArray(stickers)) {
    stickers.forEach(raw => {
      const total = raw.width * raw.height;
      const st = {
        width: raw.width,
        height: raw.height,
        palette: raw.palette,
        grid: raw.grid || decodeGridBase36(raw.grid36 || '', total),
        mask: raw.mask || decodeBitset(raw.maskB64 || '', total),
        customColors: (raw.customColors && typeof raw.customColors === 'object') ? raw.customColors : null
      };
      const sc = buildStickerCanvas(st);
      const drawW = st.width * raw.scale * scale;
      const drawH = st.height * raw.scale * scale;
      const dx = raw.x * scale;
      const dy = raw.y * scale;
      ctx.save();
      if (raw.flipX) {
        ctx.translate(dx + drawW, dy);
        ctx.scale(-1, 1);
        ctx.drawImage(sc, 0, 0, drawW, drawH);
      } else {
        ctx.drawImage(sc, dx, dy, drawW, drawH);
      }
      ctx.restore();
    });
  }
  return c.toDataURL();
}

function renderScenePickerView() {
  const savedMap = loadSavedScenes();
  const savedList = Object.values(savedMap).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  const savedSec = $('savedScenesSection');
  const savedGrid = $('savedScenesGrid');
  savedGrid.innerHTML = '';

  if (savedList.length > 0) {
    savedSec.classList.remove('hidden');
    savedList.forEach(entry => {
      const card = document.createElement('div');
      card.className = 'scene-card';
      const thumbUrl = renderSceneThumbUrl(entry.sceneId, entry.stickers);
      const count = (entry.stickers || []).length;
      card.innerHTML = `
        <div class="scene-thumb-wrap"><img class="scene-thumb" src="${thumbUrl}" alt="${entry.name}"></div>
        <div class="art-card-title">${entry.name}</div>
        <div class="art-card-meta">
          <span>${count} creation${count === 1 ? '' : 's'}</span>
          <span class="pill-tag done">Saved</span>
        </div>
        <button class="scene-open-btn" type="button">Edit Scene 🏞️</button>
      `;
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'card-delete-btn';
      delBtn.textContent = '✕';
      delBtn.title = 'Delete saved scene';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openDeleteModal(entry.id, entry.name, 'scene');
      });
      card.appendChild(delBtn);
      card.addEventListener('click', () => openSavedScene(entry));
      savedGrid.appendChild(card);
    });
  } else {
    savedSec.classList.add('hidden');
  }

  const starterGrid = $('starterScenesGrid');
  starterGrid.innerHTML = '';
  STARTER_SCENES.forEach(sc => {
    const card = document.createElement('div');
    card.className = 'scene-card';
    const thumbUrl = renderSceneThumbUrl(sc.id, null);
    card.innerHTML = `
      <div class="scene-thumb-wrap"><img class="scene-thumb" src="${thumbUrl}" alt="${sc.name}"></div>
      <div class="art-card-title">${sc.emoji} ${sc.name}</div>
      <div class="art-card-meta"><span>${sc.desc}</span></div>
      <button class="scene-open-btn" type="button">Use Scene →</button>
    `;
    card.addEventListener('click', () => createNewScene(sc));
    starterGrid.appendChild(card);
  });
}

function createNewScene(starter) {
  resetScenePointerState(false);
  activeScene = {
    id: 'myscene-' + Date.now(),
    sceneId: starter.id,
    name: starter.name,
    stickers: []
  };
  selectedStickerUid = null;
  $('sceneStudioTitle').textContent = `${starter.emoji} ${starter.name}`;
  updateSceneDockUI();
  showSceneStudioView();
}

function openSavedScene(entry) {
  resetScenePointerState(false);
  const starter = STARTER_SCENES.find(s => s.id === entry.sceneId) || STARTER_SCENES[0];
  activeScene = {
    id: entry.id,
    sceneId: starter.id,
    name: entry.name || starter.name,
    stickers: (entry.stickers || []).map(raw => {
      const total = raw.width * raw.height;
      const st = {
        uid: raw.uid || ('st-' + Math.random().toString(36).slice(2)),
        sourceId: raw.sourceId,
        name: raw.name || 'Creation',
        width: raw.width,
        height: raw.height,
        palette: raw.palette || ['#cccccc'],
        grid: decodeGridBase36(raw.grid36 || '', total),
        mask: decodeBitset(raw.maskB64 || '', total),
        customColors: (raw.customColors && typeof raw.customColors === 'object') ? { ...raw.customColors } : null,
        x: Number.isFinite(raw.x) ? raw.x : 10,
        y: Number.isFinite(raw.y) ? raw.y : 10,
        scale: Number.isFinite(raw.scale) ? raw.scale : 1,
        flipX: !!raw.flipX
      };
      buildStickerCanvas(st);
      return st;
    })
  };
  selectedStickerUid = null;
  $('sceneStudioTitle').textContent = `${starter.emoji} ${activeScene.name}`;
  updateSceneDockUI();
  showSceneStudioView();
}

function getSelectedSticker() {
  if (!activeScene || !selectedStickerUid) return null;
  return activeScene.stickers.find(s => s.uid === selectedStickerUid) || null;
}

function updateSceneDockUI() {
  if (!activeScene) return;
  const n = activeScene.stickers.length;
  $('sceneStickerCount').textContent = `${n} creation${n === 1 ? '' : 's'} added`;
  const sel = getSelectedSticker();
  if (sel) {
    $('sceneDockHint').classList.add('hidden');
    $('stickerControls').classList.remove('hidden');
    $('selectedStickerName').textContent = sel.name;
  } else {
    $('sceneDockHint').classList.remove('hidden');
    $('stickerControls').classList.add('hidden');
  }
}

function syncSceneCanvasSize() {
  if (!activeScene) return null;
  const stage = $('sceneStage');
  if (!stage) return null;
  const rect = stage.getBoundingClientRect();
  if (rect.width < 20 || rect.height < 20) return null;

  const availW = Math.max(1, rect.width - 20);
  const availH = Math.max(1, rect.height - 20);
  const scale = Math.min(availW / SCENE_W, availH / SCENE_H);
  const cssW = Math.max(1, Math.round(SCENE_W * scale));
  const cssH = Math.max(1, Math.round(SCENE_H * scale));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.max(1, Math.round(cssW * dpr));
  const targetH = Math.max(1, Math.round(cssH * dpr));

  sceneMetrics.scale = cssW / SCENE_W;
  sceneMetrics.canvasW = cssW;
  sceneMetrics.canvasH = cssH;

  const canvas = $('sceneCanvas');
  const cssWStr = `${cssW}px`;
  const cssHStr = `${cssH}px`;
  if (canvas.style.width !== cssWStr) canvas.style.width = cssWStr;
  if (canvas.style.height !== cssHStr) canvas.style.height = cssHStr;

  const ctx = canvas.getContext('2d');
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }

  return { canvas, ctx, dpr, scale: sceneMetrics.scale, canvasW: cssW, canvasH: cssH };
}

function resizeSceneCanvas() {
  syncSceneCanvasSize();
}

function scheduleSceneRender() {
  if (sceneRenderRaf) return;
  sceneRenderRaf = requestAnimationFrame(() => {
    sceneRenderRaf = null;
    renderSceneCanvas();
  });
}

function renderSceneCanvas() {
  if (!activeScene) return;
  const sync = syncSceneCanvasSize();
  if (!sync) return;
  const { canvas, ctx, dpr, scale, canvasW, canvasH } = sync;
  if (canvasW < 10 || canvasH < 10) return;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(getSceneBackgroundCanvas(activeScene.sceneId), 0, 0, canvasW, canvasH);

  activeScene.stickers.forEach(st => {
    if (!st._canvas) buildStickerCanvas(st);
    const drawW = st.width * st.scale * scale;
    const drawH = st.height * st.scale * scale;
    const dx = st.x * scale;
    const dy = st.y * scale;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (st.flipX) {
      ctx.translate(dx + drawW, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(st._canvas, 0, 0, drawW, drawH);
    } else {
      ctx.drawImage(st._canvas, dx, dy, drawW, drawH);
    }
    ctx.restore();

    // Selection frame + corner resize handle
    if (st.uid === selectedStickerUid) {
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(dx - 1, dy - 1, drawW + 2, drawH + 2);
      ctx.setLineDash([]);
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(dx - 2, dy - 2, drawW + 4, drawH + 4);

      // Bottom-right resize handle
      const hx = dx + drawW;
      const hy = dy + drawH;
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.arc(hx, hy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }
  });
}

function hitTestSceneSticker(sceneX, sceneY) {
  if (!activeScene) return null;
  // Check from topmost sticker down
  for (let i = activeScene.stickers.length - 1; i >= 0; i--) {
    const st = activeScene.stickers[i];
    const w = st.width * st.scale;
    const h = st.height * st.scale;
    if (sceneX >= st.x && sceneX <= st.x + w && sceneY >= st.y && sceneY <= st.y + h) {
      let lx = Math.floor((sceneX - st.x) / st.scale);
      const ly = Math.floor((sceneY - st.y) / st.scale);
      if (st.flipX) lx = st.width - 1 - lx;
      if (lx >= 0 && ly >= 0 && lx < st.width && ly < st.height) {
        if (!st.mask || !st.mask[ly * st.width + lx]) return st;
      }
    }
  }
  // Fallback: bounding box hit so thin/hollow stickers are still easy to grab
  for (let i = activeScene.stickers.length - 1; i >= 0; i--) {
    const st = activeScene.stickers[i];
    const w = st.width * st.scale;
    const h = st.height * st.scale;
    if (sceneX >= st.x && sceneX <= st.x + w && sceneY >= st.y && sceneY <= st.y + h) {
      return st;
    }
  }
  return null;
}

function resetScenePointerState(shouldSave = false) {
  const hadDrag = !!sceneDrag;
  const canvas = $('sceneCanvas');
  if (canvas && sceneDrag && sceneDrag.pointerId !== undefined && typeof canvas.releasePointerCapture === 'function') {
    try {
      if (!canvas.hasPointerCapture || canvas.hasPointerCapture(sceneDrag.pointerId)) {
        canvas.releasePointerCapture(sceneDrag.pointerId);
      }
    } catch (_) {}
  }
  sceneDrag = null;
  if (shouldSave && hadDrag && activeScene) {
    scheduleSaveActiveScene();
  }
}

function setupSceneCanvasEvents() {
  const canvas = $('sceneCanvas');

  canvas.addEventListener('pointerdown', (e) => {
    if (!activeScene) return;
    if (sceneDrag !== null) {
      if (e.isPrimary) {
        resetScenePointerState(true);
      } else {
        return;
      }
    }

    syncSceneCanvasSize();
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0 || sceneMetrics.scale <= 0) return;
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const sx = px / sceneMetrics.scale;
    const sy = py / sceneMetrics.scale;

    // Check corner resize handle on currently selected sticker first
    const curSel = getSelectedSticker();
    if (curSel) {
      const hx = (curSel.x + curSel.width * curSel.scale) * sceneMetrics.scale;
      const hy = (curSel.y + curSel.height * curSel.scale) * sceneMetrics.scale;
      if (Math.hypot(px - hx, py - hy) <= 22) {
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch (_) {}
        sceneDrag = {
          pointerId: e.pointerId,
          mode: 'resize',
          sticker: curSel,
          startPx: px,
          startScale: curSel.scale
        };
        return;
      }
    }

    const hit = hitTestSceneSticker(sx, sy);
    if (hit) {
      selectedStickerUid = hit.uid;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (_) {}
      sceneDrag = {
        pointerId: e.pointerId,
        mode: 'move',
        sticker: hit,
        offsetX: sx - hit.x,
        offsetY: sy - hit.y
      };
      updateSceneDockUI();
      scheduleSceneRender();
    } else {
      resetScenePointerState(false);
      selectedStickerUid = null;
      updateSceneDockUI();
      scheduleSceneRender();
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!sceneDrag || !activeScene || e.pointerId !== sceneDrag.pointerId) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const st = sceneDrag.sticker;

    if (sceneDrag.mode === 'move') {
      const sx = px / sceneMetrics.scale;
      const sy = py / sceneMetrics.scale;
      const w = st.width * st.scale;
      const h = st.height * st.scale;
      st.x = Math.max(-w * 0.65, Math.min(SCENE_W - w * 0.35, sx - sceneDrag.offsetX));
      st.y = Math.max(-h * 0.65, Math.min(SCENE_H - h * 0.35, sy - sceneDrag.offsetY));
      scheduleSceneRender();
    } else if (sceneDrag.mode === 'resize') {
      const deltaSceneX = (px - sceneDrag.startPx) / sceneMetrics.scale;
      const newW = Math.max(6, st.width * sceneDrag.startScale + deltaSceneX);
      const minScale = Math.max(0.18, 6 / Math.max(st.width, st.height));
      const maxScale = Math.min(4.5, 54 / Math.max(st.width, st.height));
      st.scale = Math.max(minScale, Math.min(maxScale, newW / st.width));
      scheduleSceneRender();
    }
  });

  function endSceneDrag(e) {
    if (sceneDrag && (!e || e.pointerId === undefined || e.pointerId === sceneDrag.pointerId)) {
      resetScenePointerState(true);
    }
  }
  canvas.addEventListener('pointerup', endSceneDrag);
  canvas.addEventListener('pointercancel', endSceneDrag);
  canvas.addEventListener('lostpointercapture', endSceneDrag);
  window.addEventListener('pointerup', endSceneDrag);
  window.addEventListener('pointercancel', endSceneDrag);

  function handleSceneTouchEnd(e) {
    if (e.touches && e.touches.length === 0 && sceneDrag) {
      resetScenePointerState(true);
    }
  }
  window.addEventListener('touchend', handleSceneTouchEnd, { passive: true });
  window.addEventListener('touchcancel', handleSceneTouchEnd, { passive: true });
  window.addEventListener('blur', () => resetScenePointerState(true));
  window.addEventListener('pagehide', () => resetScenePointerState(true));
  document.addEventListener('visibilitychange', () => resetScenePointerState(true));
}

function exportActiveScenePng() {
  if (!activeScene) return;
  const outScale = 10; // 960 x 600 crisp pixel art PNG
  const c = document.createElement('canvas');
  c.width = SCENE_W * outScale;
  c.height = SCENE_H * outScale;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(getSceneBackgroundCanvas(activeScene.sceneId), 0, 0, c.width, c.height);

  activeScene.stickers.forEach(st => {
    if (!st._canvas) buildStickerCanvas(st);
    const drawW = st.width * st.scale * outScale;
    const drawH = st.height * st.scale * outScale;
    const dx = st.x * outScale;
    const dy = st.y * outScale;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (st.flipX) {
      ctx.translate(dx + drawW, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(st._canvas, 0, 0, drawW, drawH);
    } else {
      ctx.drawImage(st._canvas, dx, dy, drawW, drawH);
    }
    ctx.restore();
  });

  const link = document.createElement('a');
  link.download = `${activeScene.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-scene.png`;
  link.href = c.toDataURL('image/png');
  link.click();
  showToast('Scene saved as PNG! 🖼️');
}

/* ---------- Creation Picker Modal (My Creations + Sample Library) ---------- */
let creationPickerTab = 'mine';

function openCreationPickerModal() {
  resetScenePointerState(false);
  const savedLib = loadSavedLibrary();
  const hasMine = Object.keys(savedLib).length > 0;
  creationPickerTab = hasMine ? 'mine' : 'library';
  document.querySelectorAll('#creationPickerTabs .cat-pill').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === creationPickerTab);
  });
  renderCreationPickerGrid();
  $('creationPickerModal').classList.remove('hidden');
}

function closeCreationPickerModal() {
  $('creationPickerModal').classList.add('hidden');
}

function renderCreationPickerGrid() {
  const grid = $('creationPickerGrid');
  grid.innerHTML = '';
  const savedLib = loadSavedLibrary();

  if (creationPickerTab === 'mine') {
    const entries = Object.values(savedLib).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    if (entries.length === 0) {
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1;">No painted creations yet! Paint a picture first, or switch to the <strong>Sample Library</strong> tab above.</div>';
      return;
    }
    entries.forEach(entry => {
      const resolved = resolveSavedItem(entry);
      if (!resolved) return;
      const item = {
        ...resolved,
        grid: Uint16Array.from(resolved.grid),
        customColors: resolved.customColors ? { ...resolved.customColors } : null
      };

      const total = item.width * item.height;
      const pct = total > 0 ? Math.round(((entry.doneCount || 0) / total) * 100) : 0;
      const card = document.createElement('div');
      card.className = 'art-card';
      const thumbUrl = renderThumbDataUrl(item.width, item.height, item.palette, item.grid, null, null, item.customColors);
      const safeName = escapeHtml(item.name);
      card.innerHTML = `
        <div class="art-thumb-wrap"><img class="art-thumb" src="${thumbUrl}" alt="${safeName}"></div>
        <div class="art-card-title" title="${safeName}">${safeName}</div>
        <div class="art-card-meta">
          <span>${item.width}×${item.height}</span>
          <span class="pill-tag ${pct >= 100 ? 'done' : 'progress'}">${pct >= 100 ? '✓ Done' : pct + '%'}</span>
        </div>
        <button class="card-paint-btn" type="button">Cutout &amp; Add ✂️</button>
      `;
      card.addEventListener('click', () => {
        closeCreationPickerModal();
        openCutoutEditor({ item, existingSticker: null });
      });
      grid.appendChild(card);
    });
  } else {
    SAMPLE_LIBRARY.forEach(tpl => {
      const card = document.createElement('div');
      card.className = 'art-card';
      const thumbUrl = renderThumbDataUrl(tpl.width, tpl.height, tpl.palette, tpl.grid, null, tpl.id);
      card.innerHTML = `
        <div class="art-thumb-wrap"><img class="art-thumb" src="${thumbUrl}" alt="${tpl.name}"></div>
        <div class="art-card-title">${tpl.name}</div>
        <div class="art-card-meta">
          <span>${tpl.width}×${tpl.height}</span>
          <span class="pill-tag">${tpl.palette.length} cols</span>
        </div>
        <button class="card-paint-btn" type="button">Cutout &amp; Add ✂️</button>
      `;
      card.addEventListener('click', () => {
        closeCreationPickerModal();
        openCutoutEditor({ item: { ...tpl, grid: Uint16Array.from(tpl.grid) }, existingSticker: null });
      });
      grid.appendChild(card);
    });
  }
}

/* ---------- Non-Destructive Cutout / Transparency Sub-Editor ---------- */
const cutoutState = {
  item: null,
  existingSticker: null,
  mask: null,
  undoStack: [],
  tool: 'wand',
  cellSize: 16,
  isDragging: false,
  dragPointerId: null
};

function resetCutoutPointerState() {
  const canvas = $('cutoutCanvas');
  if (canvas && cutoutState.dragPointerId !== null && typeof canvas.releasePointerCapture === 'function') {
    try {
      if (!canvas.hasPointerCapture || canvas.hasPointerCapture(cutoutState.dragPointerId)) {
        canvas.releasePointerCapture(cutoutState.dragPointerId);
      }
    } catch (_) {}
  }
  cutoutState.isDragging = false;
  cutoutState.dragPointerId = null;
}

function openCutoutEditor({ item, existingSticker }) {
  resetScenePointerState(false);
  resetCutoutPointerState();
  cutoutState.item = item;
  cutoutState.existingSticker = existingSticker;
  const total = item.width * item.height;
  cutoutState.mask = existingSticker && existingSticker.mask
    ? new Uint8Array(existingSticker.mask)
    : new Uint8Array(total);
  cutoutState.undoStack = [];
  cutoutState.tool = 'wand';
  cutoutState.isDragging = false;
  cutoutState.dragPointerId = null;

  document.querySelectorAll('#cutoutToolRow .dark-chip').forEach(b => {
    b.classList.toggle('active', b.dataset.tool === 'wand');
  });
  $('cutoutConfirmBtn').textContent = existingSticker ? 'Update Sticker ✓' : 'Add to Scene ✓';
  $('cutoutModal').classList.remove('hidden');
  updateCutoutStats();
  requestAnimationFrame(() => renderCutoutCanvas());
}

function closeCutoutEditor() {
  resetCutoutPointerState();
  $('cutoutModal').classList.add('hidden');
  cutoutState.item = null;
  cutoutState.existingSticker = null;
}

function pushCutoutUndo() {
  if (!cutoutState.mask) return;
  cutoutState.undoStack.push(new Uint8Array(cutoutState.mask));
  if (cutoutState.undoStack.length > 20) cutoutState.undoStack.shift();
}

function updateCutoutStats() {
  if (!cutoutState.mask) return;
  let count = 0;
  for (let i = 0; i < cutoutState.mask.length; i++) if (cutoutState.mask[i]) count++;
  $('cutoutStats').textContent = `${count} of ${cutoutState.mask.length} pixels transparent`;
}

function renderCutoutCanvas() {
  const item = cutoutState.item;
  if (!item) return;
  const stage = $('cutoutStage');
  const rect = stage.getBoundingClientRect();
  if (rect.width < 20 || rect.height < 20) return;

  const availW = Math.max(1, rect.width - 28);
  const availH = Math.max(1, rect.height - 28);
  const cell = Math.max(4, Math.floor(Math.min(availW / item.width, availH / item.height)));
  cutoutState.cellSize = cell;

  const cssW = item.width * cell;
  const cssH = item.height * cell;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.max(1, Math.round(cssW * dpr));
  const targetH = Math.max(1, Math.round(cssH * dpr));

  const canvas = $('cutoutCanvas');
  const cssWStr = `${cssW}px`;
  const cssHStr = `${cssH}px`;
  if (canvas.style.width !== cssWStr) canvas.style.width = cssWStr;
  if (canvas.style.height !== cssHStr) canvas.style.height = cssHStr;
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const mask = cutoutState.mask;

  for (let y = 0; y < item.height; y++) {
    for (let x = 0; x < item.width; x++) {
      const idx = y * item.width + x;
      const px = x * cell;
      const py = y * cell;
      if (mask[idx]) {
        // Crisp 2x2 transparency checkerboard inside each transparent pixel
        const half = Math.max(2, Math.floor(cell / 2));
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(px, py, cell, cell);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(px, py, half, half);
        ctx.fillRect(px + half, py + half, cell - half, cell - half);
      } else {
        ctx.fillStyle = getStickerPixelColor(item, idx);
        ctx.fillRect(px, py, cell, cell);
      }
    }
  }

  // Subtle grid overlay when cells are large enough
  if (cell >= 10) {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= item.width; x++) {
      ctx.moveTo(x * cell + 0.5, 0);
      ctx.lineTo(x * cell + 0.5, cssH);
    }
    for (let y = 0; y <= item.height; y++) {
      ctx.moveTo(0, y * cell + 0.5);
      ctx.lineTo(cssW, y * cell + 0.5);
    }
    ctx.stroke();
  }
}

function floodFillTransparent(startX, startY) {
  const item = cutoutState.item;
  const w = item.width;
  const h = item.height;
  const startIdx = startY * w + startX;
  const targetHex = getStickerPixelColor(item, startIdx).toLowerCase();
  const mask = cutoutState.mask;
  const targetState = mask[startIdx] ? 0 : 1; // toggle if already transparent
  const visited = new Uint8Array(w * h);
  const queue = [startIdx];
  visited[startIdx] = 1;
  let head = 0;

  while (head < queue.length) {
    const cur = queue[head++];
    mask[cur] = targetState;
    const cx = cur % w;
    const cy = (cur - cx) / w;
    const neighbors = [
      cx > 0 ? cur - 1 : -1,
      cx < w - 1 ? cur + 1 : -1,
      cy > 0 ? cur - w : -1,
      cy < h - 1 ? cur + w : -1
    ];
    for (let n = 0; n < 4; n++) {
      const ni = neighbors[n];
      if (ni >= 0 && !visited[ni] && getStickerPixelColor(item, ni).toLowerCase() === targetHex) {
        visited[ni] = 1;
        queue.push(ni);
      }
    }
  }
}

function autoRemoveBackground() {
  const item = cutoutState.item;
  if (!item) return;
  const w = item.width;
  const h = item.height;
  // Count border pixel colours to find the dominant background colour
  const counts = new Map();
  const borderIndices = [];
  for (let x = 0; x < w; x++) {
    borderIndices.push(x);
    if (h > 1) borderIndices.push((h - 1) * w + x);
  }
  for (let y = 1; y < h - 1; y++) {
    borderIndices.push(y * w);
    if (w > 1) borderIndices.push(y * w + (w - 1));
  }
  borderIndices.forEach(idx => {
    const c = getStickerPixelColor(item, idx).toLowerCase();
    counts.set(c, (counts.get(c) || 0) + 1);
  });

  let bgHex = getStickerPixelColor(item, 0).toLowerCase();
  let bestCount = -1;
  for (const [c, cnt] of counts.entries()) {
    if (cnt > bestCount) { bestCount = cnt; bgHex = c; }
  }

  pushCutoutUndo();
  const mask = cutoutState.mask;
  const visited = new Uint8Array(w * h);
  const queue = [];
  borderIndices.forEach(idx => {
    if (!visited[idx] && getStickerPixelColor(item, idx).toLowerCase() === bgHex) {
      visited[idx] = 1;
      queue.push(idx);
    }
  });

  let head = 0;
  let removed = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    if (!mask[cur]) { mask[cur] = 1; removed++; }
    const cx = cur % w;
    const cy = (cur - cx) / w;
    const neighbors = [
      cx > 0 ? cur - 1 : -1,
      cx < w - 1 ? cur + 1 : -1,
      cy > 0 ? cur - w : -1,
      cy < h - 1 ? cur + w : -1
    ];
    for (let n = 0; n < 4; n++) {
      const ni = neighbors[n];
      if (ni >= 0 && !visited[ni] && getStickerPixelColor(item, ni).toLowerCase() === bgHex) {
        visited[ni] = 1;
        queue.push(ni);
      }
    }
  }

  playPopSound();
  updateCutoutStats();
  renderCutoutCanvas();
  showToast(removed > 0 ? `Removed ${removed} background pixels! ✨` : 'Background already transparent!');
}

function applyCutoutAtPointer(clientX, clientY, isFirstTap) {
  const item = cutoutState.item;
  if (!item) return;
  const canvas = $('cutoutCanvas');
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const gx = Math.floor(((clientX - rect.left) / rect.width) * item.width);
  const gy = Math.floor(((clientY - rect.top) / rect.height) * item.height);
  if (gx < 0 || gy < 0 || gx >= item.width || gy >= item.height) return;

  const idx = gy * item.width + gx;
  const tool = cutoutState.tool;

  if (tool === 'wand') {
    if (!isFirstTap) return;
    pushCutoutUndo();
    floodFillTransparent(gx, gy);
    playPopSound();
  } else if (tool === 'color') {
    if (!isFirstTap) return;
    pushCutoutUndo();
    const targetHex = getStickerPixelColor(item, idx).toLowerCase();
    const targetState = cutoutState.mask[idx] ? 0 : 1;
    for (let i = 0; i < item.grid.length; i++) {
      if (getStickerPixelColor(item, i).toLowerCase() === targetHex) cutoutState.mask[i] = targetState;
    }
    playPopSound();
  } else if (tool === 'erase') {
    if (isFirstTap) pushCutoutUndo();
    if (cutoutState.mask[idx] !== 1) {
      cutoutState.mask[idx] = 1;
    }
  } else if (tool === 'restore') {
    if (isFirstTap) pushCutoutUndo();
    if (cutoutState.mask[idx] !== 0) {
      cutoutState.mask[idx] = 0;
    }
  }

  updateCutoutStats();
  renderCutoutCanvas();
}

function setupCutoutCanvasEvents() {
  const canvas = $('cutoutCanvas');
  canvas.addEventListener('pointerdown', (e) => {
    if (!cutoutState.item) return;
    if (cutoutState.isDragging) {
      if (e.isPrimary) {
        resetCutoutPointerState();
      } else {
        return;
      }
    }
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (_) {}
    cutoutState.isDragging = true;
    cutoutState.dragPointerId = e.pointerId;
    applyCutoutAtPointer(e.clientX, e.clientY, true);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!cutoutState.isDragging || e.pointerId !== cutoutState.dragPointerId) return;
    if (cutoutState.tool === 'erase' || cutoutState.tool === 'restore') {
      applyCutoutAtPointer(e.clientX, e.clientY, false);
    }
  });
  function endCutoutDrag(e) {
    if (!e || e.pointerId === undefined || e.pointerId === cutoutState.dragPointerId) {
      resetCutoutPointerState();
    }
  }
  canvas.addEventListener('pointerup', endCutoutDrag);
  canvas.addEventListener('pointercancel', endCutoutDrag);
  canvas.addEventListener('lostpointercapture', endCutoutDrag);
  window.addEventListener('pointerup', endCutoutDrag);
  window.addEventListener('pointercancel', endCutoutDrag);

  function handleCutoutTouchEnd(e) {
    if (e.touches && e.touches.length === 0) {
      resetCutoutPointerState();
    }
  }
  window.addEventListener('touchend', handleCutoutTouchEnd, { passive: true });
  window.addEventListener('touchcancel', handleCutoutTouchEnd, { passive: true });
  window.addEventListener('blur', resetCutoutPointerState);
  window.addEventListener('pagehide', resetCutoutPointerState);
  document.addEventListener('visibilitychange', resetCutoutPointerState);
}

function confirmCutoutToScene() {
  if (!activeScene || !cutoutState.item) return;
  if (cutoutState.existingSticker) {
    cutoutState.existingSticker.mask = new Uint8Array(cutoutState.mask);
    buildStickerCanvas(cutoutState.existingSticker);
    showToast('Sticker cutout updated! ✂️');
  } else {
    const item = cutoutState.item;
    // Pick a friendly default scale so 2-3 creations fit nicely on the 96x60 scene
    const maxDim = Math.max(item.width, item.height);
    const defaultScale = Math.max(0.35, Math.min(1.5, 22 / maxDim));
    const drawW = item.width * defaultScale;
    const drawH = item.height * defaultScale;
    const stagger = (activeScene.stickers.length % 4) * 8 - 10;

    const sticker = {
      uid: 'st-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      sourceId: item.id,
      name: item.name,
      width: item.width,
      height: item.height,
      palette: item.palette.slice(),
      grid: Uint16Array.from(item.grid),
      mask: new Uint8Array(cutoutState.mask),
      customColors: (item.customColors && Object.keys(item.customColors).length > 0)
        ? { ...item.customColors }
        : null,
      x: Math.max(2, Math.min(SCENE_W - drawW - 2, (SCENE_W - drawW) / 2 + stagger)),
      y: Math.max(2, Math.min(SCENE_H - drawH - 2, SCENE_H - drawH - 6)),
      scale: defaultScale,
      flipX: false
    };
    buildStickerCanvas(sticker);
    activeScene.stickers.push(sticker);
    selectedStickerUid = sticker.uid;
    showToast(`Added "${item.name}" to scene! ✨`);
  }

  closeCutoutEditor();
  updateSceneDockUI();
  renderSceneCanvas();
  saveActiveSceneNow();
}

