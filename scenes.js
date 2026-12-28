/* =========================================================================
   8. CREATE SCENE STUDIO & NON-DESTRUCTIVE CUTOUT SUB-EDITOR
      (Stored separately in pixel_paint_scenes_v1; library saves untouched)
========================================================================= */
const SCENES_STORAGE_KEY = 'pixel_paint_scenes_v1';
const SCENE_W = 96;
const SCENE_H = 60;
const sceneBgCache = new Map();

// 7 Pre-Generated Pixel Art Starter Scenes (96 x 60 pixels — roomy for 2-4+ creations)
const STARTER_SCENES = [
  { id: 'scene-countryside', name: 'Countryside', emoji: '🌻', desc: 'Sunny rolling hills, red barn & flowers' },
  { id: 'scene-buildingsite', name: 'Building Site', emoji: '🏗️', desc: 'Yellow crane, dirt mounds & brick wall' },
  { id: 'scene-space', name: 'Outer Space', emoji: '🪐', desc: 'Starry galaxy, ringed planet & moon ground' },
  { id: 'scene-cafe', name: 'Cosy Cafe', emoji: '☕', desc: 'Warm wooden cafe with awning & counter' },
  { id: 'scene-mario', name: "Mario's World", emoji: '🍄', desc: 'Blue sky, green pipes, bricks & ? blocks' },
  { id: 'scene-sonic', name: "Sonic's Green Hill", emoji: '💨', desc: 'Checkered cliffs, palm trees & ocean' },
  { id: 'scene-minecraft', name: 'Minecraft Night Forest', emoji: '🌲', desc: 'Blocky night trees, square moon & torches' }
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
  } else {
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

