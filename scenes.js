/* =========================================================================
   8. CREATE SCENE STUDIO & NON-DESTRUCTIVE CUTOUT SUB-EDITOR
      (Stored separately in pixel_paint_scenes_v1; library saves untouched)
========================================================================= */
const SCENES_STORAGE_KEY = 'pixel_paint_scenes_v1';
const SCENE_W = 96;
const SCENE_H = 60;
const sceneBgCache = new Map();

// 11 Pre-Generated Pixel Art Starter Scenes (96 x 60 pixels — roomy for 2-4+ creations)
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
  { id: 'scene-mansion', name: 'Minecraft Woodland Mansion', emoji: '🏚️', desc: 'Oak pillars, birch walls, bookshelf, banner & carpet' }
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
  } else {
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

function resizeSceneCanvas() {
  if (!activeScene) return;
  const stage = $('sceneStage');
  const rect = stage.getBoundingClientRect();
  if (rect.width < 20 || rect.height < 20) return;

  const availW = Math.max(120, rect.width - 20);
  const availH = Math.max(80, rect.height - 20);
  const scale = Math.min(availW / SCENE_W, availH / SCENE_H);
  const cssW = Math.max(1, Math.floor(SCENE_W * scale));
  const cssH = Math.max(1, Math.floor(SCENE_H * scale));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  sceneMetrics.scale = cssW / SCENE_W;
  sceneMetrics.canvasW = cssW;
  sceneMetrics.canvasH = cssH;

  const canvas = $('sceneCanvas');
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.width = Math.floor(cssW * dpr);
  canvas.height = Math.floor(cssH * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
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
  const canvas = $('sceneCanvas');
  const ctx = canvas.getContext('2d');
  const { scale, canvasW, canvasH } = sceneMetrics;
  if (canvasW < 10 || canvasH < 10) return;

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvasW, canvasH);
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

function setupSceneCanvasEvents() {
  const canvas = $('sceneCanvas');

  canvas.addEventListener('pointerdown', (e) => {
    if (!activeScene) return;
    const rect = canvas.getBoundingClientRect();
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
        canvas.setPointerCapture(e.pointerId);
        sceneDrag = {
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
      canvas.setPointerCapture(e.pointerId);
      sceneDrag = {
        mode: 'move',
        sticker: hit,
        offsetX: sx - hit.x,
        offsetY: sy - hit.y
      };
      updateSceneDockUI();
      scheduleSceneRender();
    } else {
      selectedStickerUid = null;
      updateSceneDockUI();
      scheduleSceneRender();
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!sceneDrag || !activeScene) return;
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

  function endSceneDrag() {
    if (sceneDrag) {
      sceneDrag = null;
      scheduleSaveActiveScene();
    }
  }
  canvas.addEventListener('pointerup', endSceneDrag);
  canvas.addEventListener('pointercancel', endSceneDrag);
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
  isDragging: false
};

function openCutoutEditor({ item, existingSticker }) {
  cutoutState.item = item;
  cutoutState.existingSticker = existingSticker;
  const total = item.width * item.height;
  cutoutState.mask = existingSticker && existingSticker.mask
    ? new Uint8Array(existingSticker.mask)
    : new Uint8Array(total);
  cutoutState.undoStack = [];
  cutoutState.tool = 'wand';
  cutoutState.isDragging = false;

  document.querySelectorAll('#cutoutToolRow .dark-chip').forEach(b => {
    b.classList.toggle('active', b.dataset.tool === 'wand');
  });
  $('cutoutConfirmBtn').textContent = existingSticker ? 'Update Sticker ✓' : 'Add to Scene ✓';
  $('cutoutModal').classList.remove('hidden');
  updateCutoutStats();
  requestAnimationFrame(() => renderCutoutCanvas());
}

function closeCutoutEditor() {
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

  const availW = Math.max(100, rect.width - 28);
  const availH = Math.max(100, rect.height - 28);
  const cell = Math.max(4, Math.floor(Math.min(availW / item.width, availH / item.height)));
  cutoutState.cellSize = cell;

  const canvas = $('cutoutCanvas');
  canvas.width = item.width * cell;
  canvas.height = item.height * cell;
  const ctx = canvas.getContext('2d');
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
      ctx.lineTo(x * cell + 0.5, canvas.height);
    }
    for (let y = 0; y <= item.height; y++) {
      ctx.moveTo(0, y * cell + 0.5);
      ctx.lineTo(canvas.width, y * cell + 0.5);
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
    canvas.setPointerCapture(e.pointerId);
    cutoutState.isDragging = true;
    applyCutoutAtPointer(e.clientX, e.clientY, true);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!cutoutState.isDragging) return;
    if (cutoutState.tool === 'erase' || cutoutState.tool === 'restore') {
      applyCutoutAtPointer(e.clientX, e.clientY, false);
    }
  });
  function endCutoutDrag() { cutoutState.isDragging = false; }
  canvas.addEventListener('pointerup', endCutoutDrag);
  canvas.addEventListener('pointercancel', endCutoutDrag);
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

