/* =========================================================================
   2. STORAGE (COMPACT BITSET IN LOCALSTORAGE — PRESERVES EXISTING SAVES)
========================================================================= */
const STORAGE_KEY = 'pixel_paint_library_v4';

function encodeBitset(paintedArr) {
  const byteLen = Math.ceil(paintedArr.length / 8);
  const bytes = new Uint8Array(byteLen);
  for (let i = 0; i < paintedArr.length; i++) {
    if (paintedArr[i]) bytes[i >> 3] |= (1 << (i & 7));
  }
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function decodeBitset(b64, len) {
  const arr = new Uint8Array(len);
  if (!b64) return arr;
  try {
    const bin = atob(b64);
    for (let i = 0; i < len; i++) {
      const byteIdx = i >> 3;
      if (byteIdx < bin.length && (bin.charCodeAt(byteIdx) & (1 << (i & 7)))) {
        arr[i] = 1;
      }
    }
  } catch (e) {
    console.warn('Bitset decode failed', e);
  }
  return arr;
}

function loadSavedLibrary() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      // Migrate legacy array format seamlessly without losing progress
      const migrated = {};
      parsed.forEach(item => {
        if (!item || !item.id) return;
        const total = (item.width || 0) * (item.height || 0);
        const paintedB64 = item.paintedB64 || item.paintedEnc || '';
        const paintedArr = decodeBitset(paintedB64, total);
        let doneCount = 0;
        for (let i = 0; i < paintedArr.length; i++) if (paintedArr[i]) doneCount++;
        const isSample = SAMPLE_LIBRARY.some(t => t.id === item.id);
        let gridArr = null;
        if (Array.isArray(item.grid)) {
          gridArr = item.grid;
        } else if (typeof item.gridEnc === 'string' && !isSample) {
          gridArr = Array.from(decodeGridBase36(item.gridEnc, total));
        }
        const migratedEntry = {
          id: item.id,
          name: item.name || item.title || 'My Picture',
          isPhoto: item.isPhoto !== undefined ? !!item.isPhoto : !isSample,
          width: item.width,
          height: item.height,
          palette: item.palette || [],
          grid: gridArr,
          paintedB64,
          doneCount,
          totalCount: total,
          updatedAt: item.updatedAt || Date.now()
        };
        if (item.templateId) migratedEntry.templateId = item.templateId;
        if (item.customColors && typeof item.customColors === 'object') {
          migratedEntry.customColors = item.customColors;
        }
        migrated[item.id] = migratedEntry;
      });
      return migrated;
    }
    return (parsed && typeof parsed === 'object') ? parsed : {};
  } catch (e) {
    return {};
  }
}

function saveLibraryToDisk(lib) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lib));
  } catch (e) {
    showToast('Storage almost full — delete an old picture if needed');
  }
}

function saveSessionProgress(session) {
  const lib = loadSavedLibrary();
  let doneCount = 0;
  for (let i = 0; i < session.painted.length; i++) {
    if (session.painted[i]) doneCount++;
  }
  const entry = {
    id: session.id,
    name: session.name,
    isPhoto: !!session.isPhoto,
    width: session.width,
    height: session.height,
    palette: session.palette,
    grid: session.isPhoto ? Array.from(session.grid) : null,
    paintedB64: encodeBitset(session.painted),
    doneCount,
    totalCount: session.width * session.height,
    updatedAt: Date.now()
  };
  if (session.templateId && session.templateId !== session.id) {
    entry.templateId = session.templateId;
  }
  if (session.customColors && typeof session.customColors === 'object') {
    const cleanCustom = {};
    let hasCustom = false;
    Object.keys(session.customColors).forEach(k => {
      const idx = parseInt(k, 10);
      const val = session.customColors[k];
      if (Number.isFinite(idx) && session.painted[idx] && typeof val === 'string' && val) {
        cleanCustom[idx] = val;
        hasCustom = true;
      }
    });
    if (hasCustom) entry.customColors = cleanCustom;
  }
  lib[session.id] = entry;
  saveLibraryToDisk(lib);
}

function deleteSavedPicture(id) {
  const lib = loadSavedLibrary();
  delete lib[id];
  saveLibraryToDisk(lib);
}

function resolveSavedItem(entry) {
  if (!entry) return null;
  const customColors = (entry.customColors && typeof entry.customColors === 'object')
    ? entry.customColors
    : null;

  if (entry.isPhoto && Array.isArray(entry.grid)) {
    return {
      id: entry.id,
      templateId: null,
      name: entry.name || 'My Photo',
      isPhoto: true,
      width: entry.width,
      height: entry.height,
      palette: entry.palette,
      grid: entry.grid,
      customColors
    };
  }

  const tplId = entry.templateId || entry.id;
  const tpl = SAMPLE_LIBRARY.find(t => t.id === tplId);
  if (tpl) {
    return {
      id: entry.id,
      templateId: tpl.id,
      name: entry.name || tpl.name,
      isPhoto: false,
      width: tpl.width,
      height: tpl.height,
      palette: tpl.palette,
      grid: tpl.grid,
      customColors
    };
  }

  if (Array.isArray(entry.grid) && Array.isArray(entry.palette)) {
    return {
      id: entry.id,
      templateId: entry.templateId || null,
      name: entry.name || 'My Picture',
      isPhoto: !!entry.isPhoto,
      width: entry.width,
      height: entry.height,
      palette: entry.palette,
      grid: entry.grid,
      customColors
    };
  }
  return null;
}

function getNextRepaintTitle(sourceName, savedLib) {
  const baseName = String(sourceName || 'My Picture').replace(/\s+#\d+$/, '').trim() || 'My Picture';
  let maxNum = 1;
  Object.values(savedLib || {}).forEach(entry => {
    if (!entry || !entry.name) return;
    if (entry.name === baseName) {
      maxNum = Math.max(maxNum, 1);
    } else if (entry.name.startsWith(baseName + ' #')) {
      const suffix = entry.name.slice(baseName.length + 2);
      if (/^\d+$/.test(suffix)) {
        maxNum = Math.max(maxNum, parseInt(suffix, 10));
      }
    }
  });
  return `${baseName} #${maxNum + 1}`;
}

/* =========================================================================
   3. WEB AUDIO API SOUND EFFECTS (ZERO EXTERNAL FILES)
========================================================================= */
let soundEnabled = true;
let audioCtx = null;

function getAudioCtx() {
  if (!soundEnabled) return null;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  } catch (e) {
    return null;
  }
}

function playPopSound() {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520 + Math.random() * 120, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.055);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  } catch (e) {}
}

function playChimeSound() {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.11, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.25);
    });
  } catch (e) {}
}

/* =========================================================================
   4. UI HELPERS & THUMBNAIL RENDERER
========================================================================= */
const $ = id => document.getElementById(id);
let toastTimer = null;

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

function showLoading(text) {
  resetPointerState();
  $('loadingText').textContent = text || 'Working…';
  $('loadingOverlay').classList.remove('hidden');
}

function hideLoading() {
  $('loadingOverlay').classList.add('hidden');
}

function getContrastColor(hex) {
  const c = hex.replace('#', '');
  const r = parseInt(c.substr(0, 2), 16) || 0;
  const g = parseInt(c.substr(2, 2), 16) || 0;
  const b = parseInt(c.substr(4, 2), 16) || 0;
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 145 ? '#0f172a' : '#ffffff';
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Cache static template thumbnails so switching categories/views is instant
const templateThumbCache = new Map();

function renderThumbDataUrl(width, height, palette, grid, painted, cacheKey, customColors) {
  const hasCustom = !!(customColors && Object.keys(customColors).length > 0);
  if (cacheKey && !painted && !hasCustom && templateThumbCache.has(cacheKey)) {
    return templateThumbCache.get(cacheKey);
  }
  const scale = Math.max(1, Math.floor(160 / Math.max(width, height)));
  const c = document.createElement('canvas');
  c.width = width * scale;
  c.height = height * scale;
  const ctx = c.getContext('2d');
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (!painted || painted[i]) {
        ctx.fillStyle = (hasCustom && customColors[i]) || palette[grid[i]] || '#cccccc';
      } else {
        ctx.fillStyle = ((x + y) & 1) ? '#e2e8f0' : '#f1f5f9';
      }
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  const url = c.toDataURL();
  if (cacheKey && !painted && !hasCustom) templateThumbCache.set(cacheKey, url);
  return url;
}

function buildCardElement(item, savedEntry, isSavedSection) {
  const card = document.createElement('div');
  card.className = 'art-card';

  const paintedArr = (savedEntry && savedEntry.paintedB64)
    ? decodeBitset(savedEntry.paintedB64, item.width * item.height)
    : null;
  const customColors = (isSavedSection && savedEntry && savedEntry.customColors)
    ? savedEntry.customColors
    : null;
  const thumbUrl = renderThumbDataUrl(
    item.width,
    item.height,
    item.palette,
    item.grid,
    isSavedSection ? paintedArr : null,
    (!isSavedSection && !item.isPhoto) ? item.id : null,
    customColors
  );

  const total = item.width * item.height;
  const done = savedEntry ? (savedEntry.doneCount || 0) : 0;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const canRepaint = !!(savedEntry && done > 0);

  let statusHtml = `<span class="pill-tag">${item.width}×${item.height}</span>`;
  if (savedEntry && pct >= 100) {
    statusHtml = '<span class="pill-tag done">✓ Done</span>';
  } else if (savedEntry && done > 0) {
    statusHtml = `<span class="pill-tag progress">${pct}%</span>`;
  }

  const safeName = escapeHtml(item.name);
  const actionsHtml = canRepaint
    ? `<div class="card-actions">
         <button class="card-paint-btn" type="button">${pct >= 100 ? 'Open 🎨' : 'Resume 🎨'}</button>
         <button class="card-repaint-btn" type="button" title="Start a fresh blank copy">🔄 New</button>
       </div>`
    : `<button class="card-paint-btn" type="button">Paint 🎨</button>`;

  card.innerHTML = `
    <div class="art-thumb-wrap">
      <img class="art-thumb" src="${thumbUrl}" alt="${safeName}">
    </div>
    <div class="art-card-title" title="${safeName}">${safeName}</div>
    <div class="art-card-meta">
      <span>${item.palette.length} colours</span>
      ${statusHtml}
    </div>
    ${actionsHtml}
  `;

  if (canRepaint) {
    const repaintBtn = card.querySelector('.card-repaint-btn');
    if (repaintBtn) {
      repaintBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        startRepaintCopy(item);
      });
    }
  }

  if (isSavedSection) {
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'card-delete-btn';
    delBtn.title = 'Delete saved picture';
    delBtn.textContent = '✕';
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openDeleteModal(item.id, item.name);
    });
    card.appendChild(delBtn);
  }

  card.addEventListener('click', () => {
    startPaintingSession(item, savedEntry || null);
  });

  return card;
}

/* =========================================================================
   5. HOME & SAMPLE LIBRARY VIEWS
========================================================================= */
let activeCategory = 'All';
let pendingDeleteId = null;
let pendingDeleteType = 'picture';
let returnView = 'home';

function renderHomeView() {
  const savedLib = loadSavedLibrary();
  const savedEntries = Object.values(savedLib).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  const savedSection = $('savedSection');
  const savedGrid = $('savedGrid');
  savedGrid.innerHTML = '';

  if (savedEntries.length > 0) {
    savedSection.classList.remove('hidden');
    savedEntries.forEach(entry => {
      const item = resolveSavedItem(entry);
      if (item) {
        savedGrid.appendChild(buildCardElement(item, entry, true));
      }
    });
  } else {
    savedSection.classList.add('hidden');
  }

  const featuredGrid = $('featuredGrid');
  featuredGrid.innerHTML = '';
  FEATURED_IDS.forEach(id => {
    const tpl = SAMPLE_LIBRARY.find(t => t.id === id);
    if (tpl) {
      featuredGrid.appendChild(buildCardElement(tpl, savedLib[tpl.id] || null, false));
    }
  });
}

function renderLibraryView() {
  const savedLib = loadSavedLibrary();
  const filtered = activeCategory === 'All'
    ? SAMPLE_LIBRARY
    : SAMPLE_LIBRARY.filter(t => t.category === activeCategory);

  $('libCountBadge').textContent = `${filtered.length} Picture${filtered.length === 1 ? '' : 's'}`;
  const grid = $('libraryGrid');
  grid.innerHTML = '';

  filtered.forEach(tpl => {
    grid.appendChild(buildCardElement(tpl, savedLib[tpl.id] || null, false));
  });
}

function resetAllInteractivePointerStates() {
  resetPointerState();
  resetCropPointerState();
  if (typeof resetScenePointerState === 'function') resetScenePointerState(false);
  if (typeof resetCutoutPointerState === 'function') resetCutoutPointerState();
}

function showHomeView() {
  resetAllInteractivePointerStates();
  stopConfetti();
  document.body.classList.remove('lock-scroll');
  $('homeView').classList.remove('hidden');
  $('libraryView').classList.add('hidden');
  $('paintView').classList.add('hidden');
  $('scenePickerView').classList.add('hidden');
  $('sceneStudioView').classList.add('hidden');
  $('completeModal').classList.add('hidden');
  $('repaintModal').classList.add('hidden');
  renderHomeView();
}

function showLibraryView() {
  resetAllInteractivePointerStates();
  stopConfetti();
  document.body.classList.remove('lock-scroll');
  $('homeView').classList.add('hidden');
  $('libraryView').classList.remove('hidden');
  $('paintView').classList.add('hidden');
  $('scenePickerView').classList.add('hidden');
  $('sceneStudioView').classList.add('hidden');
  $('completeModal').classList.add('hidden');
  $('repaintModal').classList.add('hidden');
  renderLibraryView();
}

function showPaintView() {
  resetAllInteractivePointerStates();
  document.body.classList.add('lock-scroll');
  $('homeView').classList.add('hidden');
  $('libraryView').classList.add('hidden');
  $('scenePickerView').classList.add('hidden');
  $('sceneStudioView').classList.add('hidden');
  $('paintView').classList.remove('hidden');
}

function showScenePickerView() {
  resetAllInteractivePointerStates();
  stopConfetti();
  document.body.classList.remove('lock-scroll');
  $('homeView').classList.add('hidden');
  $('libraryView').classList.add('hidden');
  $('paintView').classList.add('hidden');
  $('sceneStudioView').classList.add('hidden');
  $('scenePickerView').classList.remove('hidden');
  renderScenePickerView();
}

function showSceneStudioView() {
  resetAllInteractivePointerStates();
  document.body.classList.add('lock-scroll');
  $('homeView').classList.add('hidden');
  $('libraryView').classList.add('hidden');
  $('paintView').classList.add('hidden');
  $('scenePickerView').classList.add('hidden');
  $('sceneStudioView').classList.remove('hidden');
  resizeSceneCanvas();
  renderSceneCanvas();
  scheduleCanvasResizeSync(true);
}

function openDeleteModal(id, name, type = 'picture') {
  resetAllInteractivePointerStates();
  pendingDeleteId = id;
  pendingDeleteType = type;
  $('deleteMsg').textContent = type === 'scene'
    ? `Remove saved scene "${name}"? Your original creations will NOT be affected.`
    : `Remove "${name}" and its saved progress?`;
  $('deleteModal').classList.remove('hidden');
}

/* =========================================================================
   6. PAINTING ENGINE, FREESTYLE MODE, ZOOM/PAN & AUTO-ADVANCE PALETTE
========================================================================= */
const FREESTYLE_PRESETS = [
  '#ef4444', '#f97316', '#f59e0b', '#facc15', '#a3e635',
  '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#38bdf8',
  '#2563eb', '#4f46e5', '#8b5cf6', '#d946ef', '#ec4899',
  '#fda4af', '#fdba74', '#92400e', '#ffffff', '#0f172a'
];

let currentSession = null;
const viewState = { scale: 20, offsetX: 0, offsetY: 0, minScale: 6, maxScale: 96, stageW: 0, stageH: 0 };
let hintCell = null;
let hintTimer = null;
let saveDebounceTimer = null;

function getCellDisplayColor(session, idx) {
  if (session.customColors && session.customColors[idx]) {
    return session.customColors[idx];
  }
  return session.palette[session.grid[idx]] || '#cccccc';
}

function startPaintingSession(item, savedEntry, preserveReturnView = false) {
  resetPointerState();
  if (!preserveReturnView) {
    returnView = $('libraryView').classList.contains('hidden') ? 'home' : 'library';
  }
  const totalCells = item.width * item.height;
  const gridArr = item.grid instanceof Uint16Array ? item.grid : Uint16Array.from(item.grid);
  const painted = (savedEntry && savedEntry.paintedB64)
    ? decodeBitset(savedEntry.paintedB64, totalCells)
    : new Uint8Array(totalCells);

  const customColors = {};
  if (savedEntry && savedEntry.customColors && typeof savedEntry.customColors === 'object') {
    Object.keys(savedEntry.customColors).forEach(k => {
      const idx = parseInt(k, 10);
      const hex = savedEntry.customColors[k];
      if (Number.isFinite(idx) && idx >= 0 && idx < totalCells && painted[idx] && typeof hex === 'string' && hex) {
        customColors[idx] = hex;
      }
    });
  }

  const colorTotals = new Array(item.palette.length).fill(0);
  const colorDone = new Array(item.palette.length).fill(0);
  let doneCells = 0;

  for (let i = 0; i < totalCells; i++) {
    const c = gridArr[i];
    if (c < colorTotals.length) {
      colorTotals[c]++;
      if (painted[i]) {
        colorDone[c]++;
        doneCells++;
      }
    }
  }

  let firstColor = 0;
  for (let c = 0; c < item.palette.length; c++) {
    if (colorTotals[c] > colorDone[c]) {
      firstColor = c;
      break;
    }
  }

  const templateId = item.templateId || (!item.isPhoto ? item.id : null);

  currentSession = {
    id: item.id,
    templateId,
    name: item.name,
    isPhoto: !!item.isPhoto,
    width: item.width,
    height: item.height,
    palette: item.palette.slice(),
    grid: gridArr,
    painted,
    customColors,
    totalCells,
    doneCells,
    colorTotals,
    colorDone,
    selectedColor: firstColor,
    peekMode: false,
    freestyleMode: false,
    freestyleTool: 'color',
    freestyleColor: FREESTYLE_PRESETS[0],
    freestyleUsingCustomPicker: false,
    completedModalShown: doneCells >= totalCells
  };

  hintCell = null;
  $('paintTitle').textContent = currentSession.name;
  $('peekBtn').classList.remove('active');
  $('freestyleBtn').classList.remove('active');
  $('completeModal').classList.add('hidden');
  $('repaintModal').classList.add('hidden');
  showPaintView();
  viewState.stageW = 0;
  viewState.stageH = 0;
  resizePaintCanvas();
  fitCanvasToScreen();
  renderPalette();
  updateProgressUI();
  renderPaintCanvas();
  if (viewState.stageW === 0) {
    requestAnimationFrame(() => {
      if (currentSession && viewState.stageW === 0) fitCanvasToScreen();
    });
  }
}

function startRepaintCopy(sourceItem, fromPaintView = false) {
  if (!sourceItem) return;
  if (currentSession) {
    clearTimeout(saveDebounceTimer);
    saveSessionProgress(currentSession);
  }
  stopConfetti();
  $('completeModal').classList.add('hidden');
  $('repaintModal').classList.add('hidden');

  const savedLib = loadSavedLibrary();
  const nextName = getNextRepaintTitle(sourceItem.name, savedLib);
  const templateId = sourceItem.templateId || (!sourceItem.isPhoto ? sourceItem.id : null);
  const newItem = {
    id: 'repaint-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
    templateId,
    name: nextName,
    isPhoto: !!sourceItem.isPhoto,
    width: sourceItem.width,
    height: sourceItem.height,
    palette: sourceItem.palette.slice(),
    grid: Uint16Array.from(sourceItem.grid)
  };

  startPaintingSession(newItem, null, fromPaintView);
  saveSessionProgress(currentSession);
  showToast(`Started fresh copy: ${nextName} 🎨`);
}

function openRepaintConfirmModal() {
  if (!currentSession) return;
  resetPointerState();
  const nextName = getNextRepaintTitle(currentSession.name, loadSavedLibrary());
  $('repaintMsg').textContent = `Start a fresh blank "${nextName}"? Your current "${currentSession.name}" stays safely saved in My Pictures.`;
  $('repaintModal').classList.remove('hidden');
}

function toggleFreestyleMode(forceState) {
  if (!currentSession) return;
  const next = typeof forceState === 'boolean' ? forceState : !currentSession.freestyleMode;
  currentSession.freestyleMode = next;
  $('freestyleBtn').classList.toggle('active', next);
  hintCell = null;

  if (!next) {
    // Ensure Numbers mode points to an incomplete colour if the previous one was completed in Freestyle
    if ((currentSession.colorTotals[currentSession.selectedColor] || 0) <= (currentSession.colorDone[currentSession.selectedColor] || 0)) {
      for (let c = 0; c < currentSession.palette.length; c++) {
        if ((currentSession.colorTotals[c] || 0) > (currentSession.colorDone[c] || 0)) {
          currentSession.selectedColor = c;
          break;
        }
      }
    }
  }

  renderPalette();
  renderPaintCanvas();
}

function clampPaintViewOffsets(stageW, stageH) {
  if (!currentSession || stageW < 10 || stageH < 10) return;
  const artW = currentSession.width * viewState.scale;
  const artH = currentSession.height * viewState.scale;

  if (artW <= stageW) {
    const marginX = Math.min(16, (stageW - artW) / 2);
    const minX = marginX;
    const maxX = stageW - artW - marginX;
    viewState.offsetX = Math.max(minX, Math.min(maxX, viewState.offsetX));
  } else {
    const minX = stageW * 0.5 - artW;
    const maxX = stageW * 0.5;
    viewState.offsetX = Math.max(minX, Math.min(maxX, viewState.offsetX));
  }

  if (artH <= stageH) {
    const marginY = Math.min(16, (stageH - artH) / 2);
    const minY = marginY;
    const maxY = stageH - artH - marginY;
    viewState.offsetY = Math.max(minY, Math.min(maxY, viewState.offsetY));
  } else {
    const minY = stageH * 0.5 - artH;
    const maxY = stageH * 0.5;
    viewState.offsetY = Math.max(minY, Math.min(maxY, viewState.offsetY));
  }
}

function recenterPaintViewForStage(newW, newH, oldW, oldH) {
  if (!currentSession || newW < 10 || newH < 10 || oldW < 10 || oldH < 10) return;
  const pad = 20;
  const availW = Math.max(100, newW - pad * 2);
  const availH = Math.max(100, newH - pad * 2);
  const fitScale = Math.min(availW / currentSession.width, availH / currentSession.height);
  viewState.minScale = Math.max(4, fitScale * 0.55);
  viewState.maxScale = Math.max(64, fitScale * 6);

  // Keep the artwork's current viewport center smoothly re-centered on stage resize
  const prevCenterX = oldW / 2;
  const prevCenterY = oldH / 2;
  const newCenterX = newW / 2;
  const newCenterY = newH / 2;

  const clampedScale = Math.max(viewState.minScale, Math.min(viewState.maxScale, viewState.scale));
  const ratio = viewState.scale > 0 ? clampedScale / viewState.scale : 1;
  viewState.offsetX = newCenterX - (prevCenterX - viewState.offsetX) * ratio;
  viewState.offsetY = newCenterY - (prevCenterY - viewState.offsetY) * ratio;
  viewState.scale = clampedScale;

  clampPaintViewOffsets(newW, newH);
}

function syncPaintCanvasSize(recenterIfChanged = true) {
  const stage = $('canvasStage');
  if (!stage) return null;
  const rect = stage.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) return null;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.max(1, Math.round(rect.width * dpr));
  const targetH = Math.max(1, Math.round(rect.height * dpr));

  const canvas = $('paintCanvas');
  const ctx = canvas.getContext('2d');
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const conf = $('confettiCanvas');
  if (conf && (conf.width !== targetW || conf.height !== targetH)) {
    conf.width = targetW;
    conf.height = targetH;
    const confCtx = conf.getContext('2d');
    if (confCtx) confCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  if (recenterIfChanged && currentSession && rect.width >= 10 && rect.height >= 10) {
    if (viewState.stageW > 0 && viewState.stageH > 0) {
      if (Math.abs(rect.width - viewState.stageW) > 0.5 || Math.abs(rect.height - viewState.stageH) > 0.5) {
        recenterPaintViewForStage(rect.width, rect.height, viewState.stageW, viewState.stageH);
      }
    }
    viewState.stageW = rect.width;
    viewState.stageH = rect.height;
  }

  return { canvas, ctx, rect, dpr };
}

function resizePaintCanvas() {
  syncPaintCanvasSize(true);
}

function fitCanvasToScreen() {
  if (!currentSession) return;
  const stage = $('canvasStage');
  const rect = stage.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) {
    viewState.stageW = 0;
    viewState.stageH = 0;
    return;
  }
  const pad = 20;
  const availW = Math.max(100, rect.width - pad * 2);
  const availH = Math.max(100, rect.height - pad * 2);

  const scale = Math.min(availW / currentSession.width, availH / currentSession.height);
  viewState.minScale = Math.max(4, scale * 0.55);
  viewState.maxScale = Math.max(64, scale * 6);
  viewState.scale = scale;
  viewState.offsetX = (rect.width - currentSession.width * scale) / 2;
  viewState.offsetY = (rect.height - currentSession.height * scale) / 2;
  viewState.stageW = rect.width;
  viewState.stageH = rect.height;
  renderPaintCanvas();
}

function renderPaintCanvas() {
  if (!currentSession) return;
  const sync = syncPaintCanvasSize(true);
  if (!sync) return;
  const { canvas, ctx, rect, dpr } = sync;

  // Always clear and fill the full physical backing buffer in identity transform
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const { width, height, palette, grid, painted, selectedColor, peekMode, freestyleMode } = currentSession;
  const s = viewState.scale;
  const ox = viewState.offsetX;
  const oy = viewState.offsetY;

  // White board shadow backdrop
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(ox - 2, oy - 2, width * s + 4, height * s + 4);

  const viewW = Math.max(rect.width, canvas.width / dpr);
  const viewH = Math.max(rect.height, canvas.height / dpr);
  const startX = Math.max(0, Math.floor(-ox / s));
  const endX = Math.min(width - 1, Math.ceil((viewW - ox) / s));
  const startY = Math.max(0, Math.floor(-oy / s));
  const endY = Math.min(height - 1, Math.ceil((viewH - oy) / s));

  const showNumbers = !peekMode && s >= 11;
  const showGridLines = !peekMode && s >= 7;

  if (showNumbers) {
    const fontSize = Math.max(8, Math.min(20, Math.floor(s * 0.48)));
    ctx.font = `700 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
  }

  for (let y = startY; y <= endY; y++) {
    const py = oy + y * s;
    for (let x = startX; x <= endX; x++) {
      const px = ox + x * s;
      const idx = y * width + x;
      const colorIdx = grid[idx];

      if (painted[idx]) {
        ctx.fillStyle = getCellDisplayColor(currentSession, idx);
        ctx.fillRect(px, py, s + 0.5, s + 0.5);
      } else if (peekMode) {
        ctx.fillStyle = palette[colorIdx] || '#cccccc';
        ctx.fillRect(px, py, s + 0.5, s + 0.5);
      } else {
        const isSelected = !freestyleMode && colorIdx === selectedColor;
        ctx.fillStyle = isSelected ? '#dbeafe' : (((x + y) & 1) ? '#f8fafc' : '#f1f5f9');
        ctx.fillRect(px, py, s + 0.5, s + 0.5);

        if (showNumbers) {
          ctx.fillStyle = isSelected ? '#1d4ed8' : (freestyleMode ? '#94a3b8' : '#64748b');
          ctx.fillText(String(colorIdx + 1), px + s * 0.5, py + s * 0.52);
        }
      }
    }
  }

  if (showGridLines) {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = startX; x <= endX + 1; x++) {
      const px = Math.round(ox + x * s) + 0.5;
      ctx.moveTo(px, oy + startY * s);
      ctx.lineTo(px, oy + (endY + 1) * s);
    }
    for (let y = startY; y <= endY + 1; y++) {
      const py = Math.round(oy + y * s) + 0.5;
      ctx.moveTo(ox + startX * s, py);
      ctx.lineTo(ox + (endX + 1) * s, py);
    }
    ctx.stroke();
  }

  // Highlight hint cell if active
  if (hintCell !== null && !peekMode) {
    const hx = hintCell % width;
    const hy = Math.floor(hintCell / width);
    const px = ox + hx * s;
    const py = oy + hy * s;
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = Math.max(3, s * 0.12);
    ctx.strokeRect(px + 1, py + 1, s - 2, s - 2);
  }
}

function updateProgressUI() {
  if (!currentSession) return;
  const pct = currentSession.totalCells > 0
    ? Math.round((currentSession.doneCells / currentSession.totalCells) * 100)
    : 0;
  $('paintProgressFill').style.width = `${pct}%`;
  $('paintProgressText').textContent = `${pct}%`;
}

function updateFreestyleSelectionUI() {
  if (!currentSession || !currentSession.freestyleMode) return;
  const bar = $('paletteBar');
  const isErase = currentSession.freestyleTool === 'erase';
  const isCustom = !isErase && currentSession.freestyleUsingCustomPicker;
  const activeHex = (currentSession.freestyleColor || '').toLowerCase();

  const eraserBtn = bar.querySelector('.eraser-btn');
  if (eraserBtn) eraserBtn.classList.toggle('selected', isErase);

  const pickerLabel = bar.querySelector('.freestyle-picker-btn');
  if (pickerLabel) {
    pickerLabel.classList.toggle('selected', isCustom);
    const dot = pickerLabel.querySelector('.freestyle-picker-dot');
    if (dot) dot.style.background = currentSession.freestyleColor;
  }

  bar.querySelectorAll('.freestyle-swatch-btn').forEach(btn => {
    const match = !isErase && !isCustom && (btn.dataset.hex || '').toLowerCase() === activeHex;
    btn.classList.toggle('selected', match);
  });
}

function renderFreestylePalette(bar) {
  // 1. Quick button to return to Numbers mode
  const numbersBtn = document.createElement('button');
  numbersBtn.type = 'button';
  numbersBtn.className = 'freestyle-action-btn numbers-btn';
  numbersBtn.title = 'Back to Paint by Numbers';
  numbersBtn.textContent = '#️⃣ Numbers';
  numbersBtn.addEventListener('click', () => toggleFreestyleMode(false));
  bar.appendChild(numbersBtn);

  // 2. Clear / Eraser button
  const eraserBtn = document.createElement('button');
  eraserBtn.type = 'button';
  eraserBtn.className = 'freestyle-action-btn eraser-btn' + (currentSession.freestyleTool === 'erase' ? ' selected' : '');
  eraserBtn.title = 'Erase painted squares';
  eraserBtn.textContent = '🧽 Clear';
  eraserBtn.addEventListener('click', () => {
    currentSession.freestyleTool = 'erase';
    updateFreestyleSelectionUI();
  });
  bar.appendChild(eraserBtn);

  // 3. Rainbow custom <input type="color"> picker
  const pickerLabel = document.createElement('label');
  pickerLabel.className = 'freestyle-picker-btn' + (currentSession.freestyleTool === 'color' && currentSession.freestyleUsingCustomPicker ? ' selected' : '');
  pickerLabel.title = 'Pick any custom colour';
  const pickerDot = document.createElement('span');
  pickerDot.className = 'freestyle-picker-dot';
  pickerDot.style.background = currentSession.freestyleColor;
  const colorInput = document.createElement('input');
  colorInput.type = 'color';
  colorInput.id = 'freestyleColorInput';
  colorInput.className = 'freestyle-color-input';
  colorInput.setAttribute('aria-label', 'Pick custom colour');
  colorInput.value = currentSession.freestyleColor;

  const onPickCustom = (e) => {
    currentSession.freestyleColor = e.target.value.toLowerCase();
    currentSession.freestyleTool = 'color';
    currentSession.freestyleUsingCustomPicker = true;
    updateFreestyleSelectionUI();
  };
  colorInput.addEventListener('input', onPickCustom);
  colorInput.addEventListener('change', onPickCustom);

  pickerLabel.appendChild(pickerDot);
  pickerLabel.appendChild(colorInput);
  bar.appendChild(pickerLabel);

  // Subtle visual divider
  const divider = document.createElement('div');
  divider.className = 'freestyle-divider';
  bar.appendChild(divider);

  // 4. ~20 vibrant kid-friendly preset swatches
  FREESTYLE_PRESETS.forEach(hex => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isSel = currentSession.freestyleTool === 'color'
      && !currentSession.freestyleUsingCustomPicker
      && currentSession.freestyleColor.toLowerCase() === hex.toLowerCase();
    btn.className = 'freestyle-swatch-btn' + (isSel ? ' selected' : '');
    btn.dataset.hex = hex;
    btn.style.background = hex;
    btn.title = hex;
    btn.setAttribute('aria-label', `Freestyle colour ${hex}`);
    btn.addEventListener('click', () => {
      currentSession.freestyleColor = hex;
      currentSession.freestyleTool = 'color';
      currentSession.freestyleUsingCustomPicker = false;
      colorInput.value = hex;
      updateFreestyleSelectionUI();
    });
    bar.appendChild(btn);
  });
}

function renderPalette() {
  if (!currentSession) return;
  const bar = $('paletteBar');
  const dock = bar.parentElement;
  if (dock) dock.classList.toggle('freestyle-active', !!currentSession.freestyleMode);
  bar.innerHTML = '';

  if (currentSession.freestyleMode) {
    renderFreestylePalette(bar);
    return;
  }

  currentSession.palette.forEach((hex, idx) => {
    const total = currentSession.colorTotals[idx] || 0;
    if (total === 0) return;
    const rem = total - (currentSession.colorDone[idx] || 0);
    const isDone = rem <= 0;
    const isSelected = idx === currentSession.selectedColor;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn' + (isSelected ? ' selected' : '') + (isDone ? ' completed' : '');
    btn.dataset.colorIdx = String(idx);
    btn.style.background = hex;
    btn.style.color = getContrastColor(hex);
    btn.innerHTML = `
      <span>${idx + 1}</span>
      <span class="swatch-rem">${isDone ? 'Done' : rem}</span>
      ${isDone ? '<span class="swatch-check">✓</span>' : ''}
    `;

    btn.addEventListener('click', () => {
      currentSession.selectedColor = idx;
      hintCell = null;
      renderPalette();
      renderPaintCanvas();
    });

    bar.appendChild(btn);
  });

  const activeBtn = bar.querySelector('.swatch-btn.selected');
  if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
    activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }
}

function scheduleSaveProgress() {
  if (!currentSession) return;
  clearTimeout(saveDebounceTimer);
  saveDebounceTimer = setTimeout(() => {
    if (currentSession) saveSessionProgress(currentSession);
  }, 250);
}

function checkFullCompletion() {
  if (currentSession.doneCells >= currentSession.totalCells && !currentSession.completedModalShown) {
    currentSession.completedModalShown = true;
    resetPointerState();
    saveSessionProgress(currentSession);
    playChimeSound();
    launchConfetti();
    $('completeMsg').textContent = `Awesome job! You finished "${currentSession.name}"!`;
    setTimeout(() => {
      resetPointerState();
      $('completeModal').classList.remove('hidden');
    }, 450);
  }
}

function paintAtClientPos(clientX, clientY) {
  if (!currentSession || currentSession.peekMode) return false;
  const rect = $('canvasStage').getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  const gx = Math.floor((x - viewState.offsetX) / viewState.scale);
  const gy = Math.floor((y - viewState.offsetY) / viewState.scale);

  if (gx < 0 || gy < 0 || gx >= currentSession.width || gy >= currentSession.height) return false;

  const idx = gy * currentSession.width + gx;
  const c = currentSession.grid[idx];

  // Freestyle mode: paint any square with chosen colour, or erase back to unpainted
  if (currentSession.freestyleMode) {
    if (currentSession.freestyleTool === 'erase') {
      if (!currentSession.painted[idx]) return false;
      currentSession.painted[idx] = 0;
      if (currentSession.customColors) delete currentSession.customColors[idx];
      currentSession.doneCells = Math.max(0, currentSession.doneCells - 1);
      if (c < currentSession.colorDone.length) {
        currentSession.colorDone[c] = Math.max(0, currentSession.colorDone[c] - 1);
      }
      if (currentSession.doneCells < currentSession.totalCells) {
        currentSession.completedModalShown = false;
      }
      playPopSound();
      updateProgressUI();
      renderPaintCanvas();
      scheduleSaveProgress();
      return true;
    }

    const chosenHex = (currentSession.freestyleColor || FREESTYLE_PRESETS[0]).toLowerCase();
    const templateHex = (currentSession.palette[c] || '').toLowerCase();
    const wasPainted = !!currentSession.painted[idx];
    const currentHex = wasPainted ? getCellDisplayColor(currentSession, idx).toLowerCase() : null;

    if (wasPainted && currentHex === chosenHex) return false;

    if (!wasPainted) {
      currentSession.painted[idx] = 1;
      currentSession.doneCells++;
      if (c < currentSession.colorDone.length) {
        currentSession.colorDone[c]++;
      }
    }

    if (chosenHex === templateHex) {
      delete currentSession.customColors[idx];
    } else {
      currentSession.customColors[idx] = chosenHex;
    }

    if (hintCell === idx) hintCell = null;

    playPopSound();
    updateProgressUI();
    renderPaintCanvas();
    scheduleSaveProgress();
    checkFullCompletion();
    return true;
  }

  // Standard Paint by Numbers mode
  if (currentSession.painted[idx]) return false;
  if (c !== currentSession.selectedColor) return false;

  currentSession.painted[idx] = 1;
  delete currentSession.customColors[idx];
  currentSession.doneCells++;
  currentSession.colorDone[c]++;
  if (hintCell === idx) hintCell = null;

  playPopSound();
  updateProgressUI();

  // Check if this colour is now complete -> chime + toast + auto-advance
  const colorJustFinished = currentSession.colorDone[c] >= currentSession.colorTotals[c];
  if (colorJustFinished) {
    playChimeSound();
    showToast(`Colour #${c + 1} complete! ✓`);
    let nextColor = -1;
    for (let step = 1; step < currentSession.palette.length; step++) {
      const cand = (c + step) % currentSession.palette.length;
      if (currentSession.colorTotals[cand] > currentSession.colorDone[cand]) {
        nextColor = cand;
        break;
      }
    }
    if (nextColor !== -1) {
      currentSession.selectedColor = nextColor;
    }
    renderPalette();
  } else {
    // Fast DOM update: avoid rebuilding entire palette bar on every swiped pixel
    const activeBtn = $('paletteBar').querySelector(`.swatch-btn[data-color-idx="${c}"]`);
    const remEl = activeBtn ? activeBtn.querySelector('.swatch-rem') : null;
    if (remEl) {
      remEl.textContent = String(currentSession.colorTotals[c] - currentSession.colorDone[c]);
    }
  }

  renderPaintCanvas();
  scheduleSaveProgress();
  checkFullCompletion();
  return true;
}

/* ---------- Pointer & Multi-Touch Handling for Paint Canvas ---------- */
const activePointers = new Map();
let isPanningMouse = false;
let lastPanPos = null;
let lastPinchDist = null;
let lastPinchMid = null;
let isPaintingStroke = false;

function resetPointerState() {
  const canvas = $('paintCanvas');
  if (canvas && typeof canvas.releasePointerCapture === 'function') {
    for (const id of activePointers.keys()) {
      try {
        if (!canvas.hasPointerCapture || canvas.hasPointerCapture(id)) {
          canvas.releasePointerCapture(id);
        }
      } catch (_) {}
    }
  }
  activePointers.clear();
  isPanningMouse = false;
  lastPanPos = null;
  lastPinchDist = null;
  lastPinchMid = null;
  isPaintingStroke = false;
}

function setupPaintCanvasEvents() {
  const canvas = $('paintCanvas');

  canvas.addEventListener('contextmenu', e => e.preventDefault());

  canvas.addEventListener('pointerdown', (e) => {
    if (!currentSession) return;

    // A primary pointer arriving while the map still holds other pointers proves
    // those previous pointers were dropped without pointerup/pointercancel.
    if (e.isPrimary && activePointers.size > 0 && !activePointers.has(e.pointerId)) {
      resetPointerState();
    }

    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (_) {}

    activePointers.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY,
      pointerType: e.pointerType || 'mouse',
      downAt: performance.now()
    });

    if (activePointers.size >= 2) {
      isPaintingStroke = false;
      isPanningMouse = false;
      lastPanPos = null;
      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        lastPinchMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      } else {
        lastPinchDist = null;
        lastPinchMid = null;
      }
      return;
    }

    if (e.button === 1 || e.button === 2 || e.shiftKey) {
      isPanningMouse = true;
      lastPanPos = { x: e.clientX, y: e.clientY };
      return;
    }

    isPaintingStroke = true;
    paintAtClientPos(e.clientX, e.clientY);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!currentSession || !activePointers.has(e.pointerId)) return;
    const prev = activePointers.get(e.pointerId);
    activePointers.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY,
      pointerType: (prev && prev.pointerType) || e.pointerType || 'mouse',
      downAt: prev ? prev.downAt : performance.now()
    });

    if (activePointers.size >= 2) {
      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };

        if (lastPinchDist && lastPinchDist > 0 && lastPinchMid) {
          const rect = $('canvasStage').getBoundingClientRect();
          const factor = dist / lastPinchDist;
          const newScale = Math.max(viewState.minScale, Math.min(viewState.maxScale, viewState.scale * factor));
          const ratio = newScale / viewState.scale;

          const cx = mid.x - rect.left;
          const cy = mid.y - rect.top;
          viewState.offsetX = cx - (cx - viewState.offsetX) * ratio + (mid.x - lastPinchMid.x);
          viewState.offsetY = cy - (cy - viewState.offsetY) * ratio + (mid.y - lastPinchMid.y);
          viewState.scale = newScale;
          renderPaintCanvas();
        }

        lastPinchDist = dist;
        lastPinchMid = mid;
      }
      return;
    }

    if (isPanningMouse && lastPanPos) {
      viewState.offsetX += (e.clientX - lastPanPos.x);
      viewState.offsetY += (e.clientY - lastPanPos.y);
      lastPanPos = { x: e.clientX, y: e.clientY };
      renderPaintCanvas();
      return;
    }

    if (isPaintingStroke) {
      paintAtClientPos(e.clientX, e.clientY);
    }
  });

  function endPointer(e) {
    if (e && e.pointerId !== undefined) {
      activePointers.delete(e.pointerId);
    }
    if (activePointers.size < 2) {
      lastPinchDist = null;
      lastPinchMid = null;
    }
    if (activePointers.size === 0) {
      isPaintingStroke = false;
      isPanningMouse = false;
      lastPanPos = null;
    }
  }

  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('lostpointercapture', endPointer);
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);

  // Reconcile with hardware touch count on iOS/iPadOS so dropped pointer events
  // (palm rejection, multitasking/dock gestures, edge swipes) can never stick.
  function handleTouchEndReconcile(e) {
    if (e.touches && e.touches.length === 0) {
      resetPointerState();
    }
  }
  window.addEventListener('touchend', handleTouchEndReconcile, { passive: true });
  window.addEventListener('touchcancel', handleTouchEndReconcile, { passive: true });

  window.addEventListener('touchstart', (e) => {
    if (!e.touches || e.touches.length !== 1 || activePointers.size === 0) return;

    const now = performance.now();
    if (e.target !== canvas) {
      resetPointerState();
      return;
    }

    if (activePointers.size > 1) {
      const entries = Array.from(activePointers.entries());
      const [latestId, latestPtr] = entries[entries.length - 1];
      if (latestPtr && latestPtr.pointerType === 'touch' && (now - latestPtr.downAt) < 100) {
        for (const [id] of entries) {
          if (id !== latestId) {
            try {
              if (canvas.hasPointerCapture && canvas.hasPointerCapture(id)) {
                canvas.releasePointerCapture(id);
              }
            } catch (_) {}
            activePointers.delete(id);
          }
        }
        lastPinchDist = null;
        lastPinchMid = null;
        isPanningMouse = false;
        lastPanPos = null;
        if (currentSession && !isPaintingStroke) {
          isPaintingStroke = true;
          paintAtClientPos(latestPtr.x, latestPtr.y);
        }
      } else {
        resetPointerState();
      }
      return;
    }

    const onlyPtr = activePointers.values().next().value;
    if (!onlyPtr || onlyPtr.pointerType !== 'touch' || (now - onlyPtr.downAt) > 50) {
      resetPointerState();
    }
  }, { passive: true });

  window.addEventListener('blur', resetPointerState);
  window.addEventListener('pagehide', resetPointerState);
  document.addEventListener('visibilitychange', resetPointerState);

  canvas.addEventListener('wheel', (e) => {
    if (!currentSession) return;
    e.preventDefault();
    const rect = $('canvasStage').getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const zoomFactor = e.deltaY < 0 ? 1.12 : 0.89;
    const newScale = Math.max(viewState.minScale, Math.min(viewState.maxScale, viewState.scale * zoomFactor));
    const ratio = newScale / viewState.scale;
    viewState.offsetX = mx - (mx - viewState.offsetX) * ratio;
    viewState.offsetY = my - (my - viewState.offsetY) * ratio;
    viewState.scale = newScale;
    renderPaintCanvas();
  }, { passive: false });
}

function findNextHintCell() {
  if (!currentSession) return;
  const { grid, painted, selectedColor, width, freestyleMode } = currentSession;
  let target = -1;
  for (let i = 0; i < grid.length; i++) {
    if (!painted[i] && (freestyleMode || grid[i] === selectedColor)) {
      target = i;
      break;
    }
  }
  if (target === -1) {
    showToast(freestyleMode ? 'All squares are painted!' : 'All squares of this colour are done!');
    return;
  }

  hintCell = target;
  const gx = target % width;
  const gy = Math.floor(target / width);
  const rect = $('canvasStage').getBoundingClientRect();
  viewState.scale = Math.max(viewState.scale, Math.min(viewState.maxScale, 36));
  viewState.offsetX = rect.width / 2 - (gx + 0.5) * viewState.scale;
  viewState.offsetY = rect.height / 2 - (gy + 0.5) * viewState.scale;
  renderPaintCanvas();

  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => {
    hintCell = null;
    renderPaintCanvas();
  }, 2500);
}

/* ---------- Confetti & Export PNG ---------- */
let confettiRaf = null;
let confettiParticles = [];

function launchConfetti() {
  stopConfetti();
  const stage = $('canvasStage');
  const canvas = $('confettiCanvas');
  if (!stage || !canvas) return;
  const initRect = stage.getBoundingClientRect();
  const initDpr = Math.min(window.devicePixelRatio || 1, 2);
  const initTargetW = Math.max(1, Math.round(initRect.width * initDpr));
  const initTargetH = Math.max(1, Math.round(initRect.height * initDpr));
  if (canvas.width !== initTargetW || canvas.height !== initTargetH) {
    canvas.width = initTargetW;
    canvas.height = initTargetH;
  }

  const ctx = canvas.getContext('2d');
  const colors = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'];
  confettiParticles = [];
  const spawnW = Math.max(1, initRect.width);
  for (let i = 0; i < 110; i++) {
    confettiParticles.push({
      x: Math.random() * spawnW,
      y: -20 - Math.random() * 200,
      vx: (Math.random() - 0.5) * 4,
      vy: 2.5 + Math.random() * 4,
      size: 6 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.2,
      color: colors[i % colors.length]
    });
  }

  const start = performance.now();
  function tick(now) {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (rect.width >= 1 && rect.height >= 1) {
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    confettiParticles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    });
    if (now - start < 4000) {
      confettiRaf = requestAnimationFrame(tick);
    } else {
      stopConfetti();
    }
  }
  confettiRaf = requestAnimationFrame(tick);
}

function stopConfetti() {
  if (confettiRaf) cancelAnimationFrame(confettiRaf);
  confettiRaf = null;
  const conf = $('confettiCanvas');
  if (conf) {
    const ctx = conf.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, conf.width, conf.height);
  }
}

function downloadFinishedPng() {
  if (!currentSession) return;
  const scale = Math.max(8, Math.floor(800 / Math.max(currentSession.width, currentSession.height)));
  const c = document.createElement('canvas');
  c.width = currentSession.width * scale;
  c.height = currentSession.height * scale;
  const ctx = c.getContext('2d');
  for (let y = 0; y < currentSession.height; y++) {
    for (let x = 0; x < currentSession.width; x++) {
      const idx = y * currentSession.width + x;
      ctx.fillStyle = getCellDisplayColor(currentSession, idx) || '#ffffff';
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  const link = document.createElement('a');
  link.download = `${currentSession.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
  link.href = c.toDataURL('image/png');
  link.click();
}

/* =========================================================================
   7. FULL-VIEWPORT 2-STEP PHOTO CROPPER & K-MEANS++ QUANTIZER
========================================================================= */
const wizardState = {
  srcCanvas: null,
  srcW: 0,
  srcH: 0,
  fileName: 'My Photo',
  crop: { x: 0.08, y: 0.08, w: 0.84, h: 0.84 },
  aspect: 'free',
  previewMode: 'pixel',
  gridSize: 40,
  colorCount: 12,
  vibrancy: 15,
  cropCanvasRect: { x: 0, y: 0, w: 0, h: 0 },
  dragPointerId: null,
  dragMode: null,
  dragStart: null,
  croppedCanvas: null,
  result: null
};

function resetCropPointerState() {
  const canvas = $('cropCanvas');
  if (canvas && wizardState.dragPointerId !== null && typeof canvas.releasePointerCapture === 'function') {
    try {
      if (!canvas.hasPointerCapture || canvas.hasPointerCapture(wizardState.dragPointerId)) {
        canvas.releasePointerCapture(wizardState.dragPointerId);
      }
    } catch (_) {}
  }
  wizardState.dragPointerId = null;
  wizardState.dragMode = null;
  wizardState.dragStart = null;
}

async function handlePhotoSelected(file) {
  if (!file) return;
  showLoading('Loading photo…');
  try {
    let bitmap = null;
    if (typeof createImageBitmap === 'function') {
      try {
        bitmap = await createImageBitmap(file);
      } catch (e) {
        bitmap = null;
      }
    }

    let imgW = 0;
    let imgH = 0;
    let source = bitmap;

    if (!source) {
      source = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error('Could not decode image'));
          img.src = reader.result;
        };
        reader.onerror = () => reject(new Error('Could not read file'));
        reader.readAsDataURL(file);
      });
    }

    imgW = source.width || source.naturalWidth;
    imgH = source.height || source.naturalHeight;
    if (!imgW || !imgH) throw new Error('Invalid image dimensions');

    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(imgW, imgH));
    const cw = Math.max(1, Math.round(imgW * scale));
    const ch = Math.max(1, Math.round(imgH * scale));

    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = cw;
    srcCanvas.height = ch;
    const sctx = srcCanvas.getContext('2d');
    sctx.drawImage(source, 0, 0, cw, ch);
    if (bitmap && typeof bitmap.close === 'function') bitmap.close();

    wizardState.srcCanvas = srcCanvas;
    wizardState.srcW = cw;
    wizardState.srcH = ch;
    wizardState.fileName = (file.name || 'My Photo').replace(/\.[^.]+$/, '').slice(0, 28) || 'My Photo';
    wizardState.aspect = 'free';
    wizardState.crop = { x: 0.05, y: 0.05, w: 0.9, h: 0.9 };
    wizardState.previewMode = 'pixel';

    document.querySelectorAll('#cropAspectRow .dark-chip').forEach(b => {
      b.classList.toggle('active', b.dataset.aspect === 'free');
    });
    document.querySelectorAll('#previewModeRow .dark-chip').forEach(b => {
      b.classList.toggle('active', b.dataset.mode === 'pixel');
    });

    openWizardStep(1);
  } catch (err) {
    console.error(err);
    showToast('Could not open that photo. Try another image.');
  } finally {
    hideLoading();
  }
}

function openWizardStep(step) {
  resetPointerState();
  resetCropPointerState();
  document.body.classList.add('lock-scroll');
  $('photoWizard').classList.remove('hidden');
  if (step === 1) {
    $('wizardStep1').classList.remove('hidden');
    $('wizardStep2').classList.add('hidden');
    $('step1Chip').classList.add('active');
    $('step2Chip').classList.remove('active');
    requestAnimationFrame(() => renderCropCanvas());
  } else {
    $('wizardStep1').classList.add('hidden');
    $('wizardStep2').classList.remove('hidden');
    $('step1Chip').classList.remove('active');
    $('step2Chip').classList.add('active');
    runPhotoConversion();
  }
}

function closeWizard() {
  resetCropPointerState();
  $('photoWizard').classList.add('hidden');
  if ($('paintView').classList.contains('hidden') && $('sceneStudioView').classList.contains('hidden')) {
    document.body.classList.remove('lock-scroll');
  }
}

function applyCropAspect(aspectKey) {
  wizardState.aspect = aspectKey;
  if (aspectKey === 'full') {
    wizardState.crop = { x: 0, y: 0, w: 1, h: 1 };
    renderCropCanvas();
    return;
  }
  if (aspectKey === 'free') {
    renderCropCanvas();
    return;
  }
  const targetRatio = parseFloat(aspectKey);
  const imgRatio = wizardState.srcW / wizardState.srcH;
  let w = 0.85;
  let h = (w * imgRatio) / targetRatio;
  if (h > 0.85) {
    h = 0.85;
    w = (h * targetRatio) / imgRatio;
  }
  wizardState.crop = {
    x: (1 - w) / 2,
    y: (1 - h) / 2,
    w,
    h
  };
  renderCropCanvas();
}

function renderCropCanvas() {
  if (!wizardState.srcCanvas) return;
  const stage = $('cropStage');
  const rect = stage.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;

  const canvas = $('cropCanvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.max(1, Math.round(rect.width * dpr));
  const targetH = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const pad = 16;
  const availW = Math.max(1, rect.width - pad * 2);
  const availH = Math.max(1, rect.height - pad * 2);
  const scale = Math.min(availW / wizardState.srcW, availH / wizardState.srcH);
  const drawW = Math.round(wizardState.srcW * scale);
  const drawH = Math.round(wizardState.srcH * scale);

  const dx = Math.round((rect.width - drawW) / 2);
  const dy = Math.round((rect.height - drawH) / 2);
  wizardState.cropCanvasRect = { x: dx, y: dy, w: drawW, h: drawH };

  ctx.drawImage(wizardState.srcCanvas, dx, dy, drawW, drawH);

  const cx = dx + wizardState.crop.x * drawW;
  const cy = dy + wizardState.crop.y * drawH;
  const cw = wizardState.crop.w * drawW;
  const ch = wizardState.crop.h * drawH;

  // Darkened mask outside crop area
  ctx.fillStyle = 'rgba(2, 6, 23, 0.62)';
  ctx.fillRect(dx, dy, drawW, cy - dy);
  ctx.fillRect(dx, cy + ch, drawW, dy + drawH - (cy + ch));
  ctx.fillRect(dx, cy, cx - dx, ch);
  ctx.fillRect(cx + cw, cy, dx + drawW - (cx + cw), ch);

  // Rule of thirds lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx + cw / 3, cy); ctx.lineTo(cx + cw / 3, cy + ch);
  ctx.moveTo(cx + (2 * cw) / 3, cy); ctx.lineTo(cx + (2 * cw) / 3, cy + ch);
  ctx.moveTo(cx, cy + ch / 3); ctx.lineTo(cx + cw, cy + ch / 3);
  ctx.moveTo(cx, cy + (2 * ch) / 3); ctx.lineTo(cx + cw, cy + (2 * ch) / 3);
  ctx.stroke();

  // Bright crop border
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(cx, cy, cw, ch);

  // 4 Large touch handles
  const corners = [
    [cx, cy],
    [cx + cw, cy],
    [cx, cy + ch],
    [cx + cw, cy + ch]
  ];
  corners.forEach(([hx, hy]) => {
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(hx, hy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  });
}

function setupCropCanvasEvents() {
  const canvas = $('cropCanvas');

  canvas.addEventListener('pointerdown', (e) => {
    if (!wizardState.srcCanvas) return;
    if (wizardState.dragPointerId !== null) {
      if (e.isPrimary) {
        resetCropPointerState();
      } else {
        return;
      }
    }
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const r = wizardState.cropCanvasRect;
    if (r.w <= 0 || r.h <= 0) return;
    const cx = r.x + wizardState.crop.x * r.w;
    const cy = r.y + wizardState.crop.y * r.h;
    const cw = wizardState.crop.w * r.w;
    const ch = wizardState.crop.h * r.h;

    const hit = 26;
    let mode = null;
    if (Math.hypot(px - cx, py - cy) < hit) mode = 'tl';
    else if (Math.hypot(px - (cx + cw), py - cy) < hit) mode = 'tr';
    else if (Math.hypot(px - cx, py - (cy + ch)) < hit) mode = 'bl';
    else if (Math.hypot(px - (cx + cw), py - (cy + ch)) < hit) mode = 'br';
    else if (px >= cx && px <= cx + cw && py >= cy && py <= cy + ch) mode = 'move';

    if (!mode) return;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (_) {}
    wizardState.dragPointerId = e.pointerId;
    wizardState.dragMode = mode;
    wizardState.dragStart = { px, py, crop: { ...wizardState.crop } };
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!wizardState.dragMode || !wizardState.dragStart || e.pointerId !== wizardState.dragPointerId) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const r = wizardState.cropCanvasRect;
    if (r.w <= 0 || r.h <= 0) return;
    const dx = (px - wizardState.dragStart.px) / r.w;
    const dy = (py - wizardState.dragStart.py) / r.h;
    const orig = wizardState.dragStart.crop;
    const minSize = 0.12;
    let { x, y, w, h } = orig;

    if (wizardState.dragMode === 'move') {
      x = Math.max(0, Math.min(1 - w, orig.x + dx));
      y = Math.max(0, Math.min(1 - h, orig.y + dy));
    } else {
      if (wizardState.dragMode.includes('l')) {
        const nx = Math.max(0, Math.min(orig.x + orig.w - minSize, orig.x + dx));
        w = orig.x + orig.w - nx;
        x = nx;
      }
      if (wizardState.dragMode.includes('r')) {
        w = Math.max(minSize, Math.min(1 - orig.x, orig.w + dx));
      }
      if (wizardState.dragMode.includes('t')) {
        const ny = Math.max(0, Math.min(orig.y + orig.h - minSize, orig.y + dy));
        h = orig.y + orig.h - ny;
        y = ny;
      }
      if (wizardState.dragMode.includes('b')) {
        h = Math.max(minSize, Math.min(1 - orig.y, orig.h + dy));
      }

      if (wizardState.aspect !== 'free' && wizardState.aspect !== 'full') {
        const targetRatio = parseFloat(wizardState.aspect);
        const imgRatio = wizardState.srcW / wizardState.srcH;
        h = (w * imgRatio) / targetRatio;
        if (y + h > 1) {
          h = 1 - y;
          w = (h * targetRatio) / imgRatio;
        }
      }
    }

    wizardState.crop = { x, y, w, h };
    renderCropCanvas();
  });

  function endDrag(e) {
    if (!e || e.pointerId === undefined || e.pointerId === wizardState.dragPointerId) {
      resetCropPointerState();
    }
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('lostpointercapture', endDrag);
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  function handleCropTouchEnd(e) {
    if (e.touches && e.touches.length === 0) {
      resetCropPointerState();
    }
  }
  window.addEventListener('touchend', handleCropTouchEnd, { passive: true });
  window.addEventListener('touchcancel', handleCropTouchEnd, { passive: true });
  window.addEventListener('blur', resetCropPointerState);
  window.addEventListener('pagehide', resetCropPointerState);
  document.addEventListener('visibilitychange', resetCropPointerState);
}

function boostVibrancy(r, g, b, boostPct) {
  if (boostPct <= 0) return [r, g, b];
  const avg = (r + g + b) / 3;
  const factor = 1 + (boostPct / 100) * 1.4;
  return [
    Math.max(0, Math.min(255, Math.round(avg + (r - avg) * factor))),
    Math.max(0, Math.min(255, Math.round(avg + (g - avg) * factor))),
    Math.max(0, Math.min(255, Math.round(avg + (b - avg) * factor)))
  ];
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}

function quantizeKMeansPlusPlus(rgbFlat, pixelCount, targetK) {
  // Deduplicate unique colours so k never exceeds unique count
  const uniqueMap = new Map();
  for (let i = 0; i < pixelCount; i++) {
    const r = rgbFlat[i * 3];
    const g = rgbFlat[i * 3 + 1];
    const b = rgbFlat[i * 3 + 2];
    const key = (r << 16) | (g << 8) | b;
    uniqueMap.set(key, (uniqueMap.get(key) || 0) + 1);
  }

  const uniqueKeys = Array.from(uniqueMap.keys());
  const k = Math.max(1, Math.min(targetK, uniqueKeys.length));
  const centroids = new Float64Array(k * 3);

  // K-means++ initialization
  const firstKey = uniqueKeys[Math.floor(uniqueKeys.length / 2)];
  centroids[0] = (firstKey >> 16) & 255;
  centroids[1] = (firstKey >> 8) & 255;
  centroids[2] = firstKey & 255;

  const minDistSq = new Float64Array(uniqueKeys.length);
  minDistSq.fill(Infinity);

  for (let c = 1; c < k; c++) {
    const prevR = centroids[(c - 1) * 3];
    const prevG = centroids[(c - 1) * 3 + 1];
    const prevB = centroids[(c - 1) * 3 + 2];
    let totalDist = 0;

    for (let i = 0; i < uniqueKeys.length; i++) {
      const key = uniqueKeys[i];
      const dr = ((key >> 16) & 255) - prevR;
      const dg = ((key >> 8) & 255) - prevG;
      const db = (key & 255) - prevB;
      const d2 = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
      if (d2 < minDistSq[i]) minDistSq[i] = d2;
      totalDist += minDistSq[i];
    }

    let chosenIdx = c % uniqueKeys.length;
    if (totalDist > 0 && Number.isFinite(totalDist)) {
      let threshold = Math.random() * totalDist;
      for (let i = 0; i < uniqueKeys.length; i++) {
        threshold -= minDistSq[i];
        if (threshold <= 0) {
          chosenIdx = i;
          break;
        }
      }
    }
    const ck = uniqueKeys[chosenIdx];
    centroids[c * 3] = (ck >> 16) & 255;
    centroids[c * 3 + 1] = (ck >> 8) & 255;
    centroids[c * 3 + 2] = ck & 255;
  }

  const assignments = new Uint16Array(pixelCount);
  const sumR = new Float64Array(k);
  const sumG = new Float64Array(k);
  const sumB = new Float64Array(k);
  const counts = new Uint32Array(k);

  for (let iter = 0; iter < 10; iter++) {
    sumR.fill(0);
    sumG.fill(0);
    sumB.fill(0);
    counts.fill(0);
    let changed = false;

    for (let i = 0; i < pixelCount; i++) {
      const r = rgbFlat[i * 3];
      const g = rgbFlat[i * 3 + 1];
      const b = rgbFlat[i * 3 + 2];
      let bestC = 0;
      let bestDist = Infinity;

      for (let c = 0; c < k; c++) {
        const dr = r - centroids[c * 3];
        const dg = g - centroids[c * 3 + 1];
        const db = b - centroids[c * 3 + 2];
        const d = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
        if (d < bestDist) {
          bestDist = d;
          bestC = c;
        }
      }

      if (assignments[i] !== bestC) {
        assignments[i] = bestC;
        changed = true;
      }
      sumR[bestC] += r;
      sumG[bestC] += g;
      sumB[bestC] += b;
      counts[bestC]++;
    }

    for (let c = 0; c < k; c++) {
      if (counts[c] > 0) {
        centroids[c * 3] = sumR[c] / counts[c];
        centroids[c * 3 + 1] = sumG[c] / counts[c];
        centroids[c * 3 + 2] = sumB[c] / counts[c];
      }
    }
    if (!changed) break;
  }

  // Compact out any empty clusters and build final palette
  const remap = new Int32Array(k).fill(-1);
  const palette = [];
  for (let i = 0; i < pixelCount; i++) {
    const c = assignments[i];
    if (remap[c] === -1) {
      remap[c] = palette.length;
      palette.push(rgbToHex(centroids[c * 3], centroids[c * 3 + 1], centroids[c * 3 + 2]));
    }
    assignments[i] = remap[c];
  }

  return { palette, grid: assignments };
}

function runPhotoConversion() {
  if (!wizardState.srcCanvas) return;
  showLoading('Converting pixels…');

  setTimeout(() => {
    try {
      const sx = Math.round(wizardState.crop.x * wizardState.srcW);
      const sy = Math.round(wizardState.crop.y * wizardState.srcH);
      const sw = Math.max(8, Math.round(wizardState.crop.w * wizardState.srcW));
      const sh = Math.max(8, Math.round(wizardState.crop.h * wizardState.srcH));

      // Progressive halving down to <= 512px for crisp anti-aliased scaling
      let work = document.createElement('canvas');
      work.width = sw;
      work.height = sh;
      work.getContext('2d').drawImage(wizardState.srcCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
      wizardState.croppedCanvas = work;

      while (work.width > 512 || work.height > 512) {
        const next = document.createElement('canvas');
        next.width = Math.max(1, Math.round(work.width / 2));
        next.height = Math.max(1, Math.round(work.height / 2));
        next.getContext('2d').drawImage(work, 0, 0, next.width, next.height);
        work = next;
      }

      const maxGrid = wizardState.gridSize;
      const aspect = sw / sh;
      let gridW = maxGrid;
      let gridH = maxGrid;
      if (aspect >= 1) {
        gridW = maxGrid;
        gridH = Math.max(12, Math.round(maxGrid / aspect));
      } else {
        gridH = maxGrid;
        gridW = Math.max(12, Math.round(maxGrid * aspect));
      }

      // Exact per-cell area-averaging box filter
      const wctx = work.getContext('2d');
      const imgData = wctx.getImageData(0, 0, work.width, work.height).data;
      const cellCount = gridW * gridH;
      const rgbFlat = new Uint8Array(cellCount * 3);

      for (let gy = 0; gy < gridH; gy++) {
        const y0 = Math.floor((gy * work.height) / gridH);
        const y1 = Math.max(y0 + 1, Math.floor(((gy + 1) * work.height) / gridH));
        for (let gx = 0; gx < gridW; gx++) {
          const x0 = Math.floor((gx * work.width) / gridW);
          const x1 = Math.max(x0 + 1, Math.floor(((gx + 1) * work.width) / gridW));
          let sr = 0, sg = 0, sb = 0, n = 0;
          for (let py = y0; py < y1; py++) {
            for (let px = x0; px < x1; px++) {
              const p = (py * work.width + px) * 4;
              sr += imgData[p];
              sg += imgData[p + 1];
              sb += imgData[p + 2];
              n++;
            }
          }
          const [r, g, b] = boostVibrancy(sr / n, sg / n, sb / n, wizardState.vibrancy);
          const idx = (gy * gridW + gx) * 3;
          rgbFlat[idx] = r;
          rgbFlat[idx + 1] = g;
          rgbFlat[idx + 2] = b;
        }
      }

      const quant = quantizeKMeansPlusPlus(rgbFlat, cellCount, wizardState.colorCount);
      wizardState.result = {
        width: gridW,
        height: gridH,
        palette: quant.palette,
        grid: quant.grid
      };

      $('previewDimsInfo').textContent = `Grid: ${gridW} × ${gridH} (${quant.palette.length} colours)`;
      renderStep2Preview();
    } catch (err) {
      console.error('Conversion failed:', err);
      showToast('Something went wrong converting that photo.');
    } finally {
      hideLoading();
    }
  }, 30);
}

function renderStep2Preview() {
  if (!wizardState.result) return;
  const stage = $('previewStage');
  const rect = stage.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;

  const canvas = $('previewCanvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.max(1, Math.round(rect.width * dpr));
  const targetH = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const { width, height, palette, grid } = wizardState.result;
  const pad = 14;
  const availW = Math.max(1, rect.width - pad * 2);
  const availH = Math.max(1, rect.height - pad * 2);
  const scale = Math.min(availW / width, availH / height);
  const drawW = width * scale;
  const drawH = height * scale;
  const ox = (rect.width - drawW) / 2;
  const oy = (rect.height - drawH) / 2;

  if (wizardState.previewMode === 'original' && wizardState.croppedCanvas) {
    ctx.drawImage(wizardState.croppedCanvas, ox, oy, drawW, drawH);
    return;
  }

  const showNumbers = wizardState.previewMode === 'numbers';
  const fontSize = Math.max(7, Math.min(15, Math.floor(scale * 0.46)));
  if (showNumbers) {
    ctx.font = `700 ${fontSize}px -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const c = grid[idx];
      const px = ox + x * scale;
      const py = oy + y * scale;
      if (showNumbers) {
        ctx.fillStyle = ((x + y) & 1) ? '#f8fafc' : '#e2e8f0';
        ctx.fillRect(px, py, scale + 0.5, scale + 0.5);
        if (scale >= 9) {
          ctx.fillStyle = '#334155';
          ctx.fillText(String(c + 1), px + scale * 0.5, py + scale * 0.52);
        }
      } else {
        ctx.fillStyle = palette[c] || '#cccccc';
        ctx.fillRect(px, py, scale + 0.5, scale + 0.5);
      }
    }
  }
}


/* =========================================================================
   9. EVENT WIRING & INITIALIZATION
========================================================================= */
let viewportSyncRaf = null;
let viewportSyncTimer = null;

function syncActiveCanvases() {
  if (!$('paintView').classList.contains('hidden')) {
    resizePaintCanvas();
    renderPaintCanvas();
  }
  if (!$('sceneStudioView').classList.contains('hidden')) {
    resizeSceneCanvas();
    renderSceneCanvas();
  }
  if (!$('cutoutModal').classList.contains('hidden')) {
    renderCutoutCanvas();
  }
  if (!$('photoWizard').classList.contains('hidden')) {
    if (!$('wizardStep1').classList.contains('hidden')) renderCropCanvas();
    else renderStep2Preview();
  }
}

function scheduleCanvasResizeSync(includeSettledCheck = false) {
  if (viewportSyncRaf) cancelAnimationFrame(viewportSyncRaf);
  viewportSyncRaf = requestAnimationFrame(() => {
    viewportSyncRaf = null;
    syncActiveCanvases();
  });
  if (includeSettledCheck) {
    clearTimeout(viewportSyncTimer);
    viewportSyncTimer = setTimeout(() => {
      viewportSyncTimer = null;
      requestAnimationFrame(() => syncActiveCanvases());
    }, 250);
  }
}

function initApp() {
  // Home actions
  $('choosePhotoBtn').addEventListener('click', () => {
    $('photoFileInput').value = '';
    $('photoFileInput').click();
  });
  $('takePhotoBtn').addEventListener('click', () => {
    $('cameraFileInput').value = '';
    $('cameraFileInput').click();
  });
  $('photoFileInput').addEventListener('change', e => handlePhotoSelected(e.target.files[0]));
  $('cameraFileInput').addEventListener('change', e => handlePhotoSelected(e.target.files[0]));

  $('openLibraryBtn').addEventListener('click', showLibraryView);
  $('seeAllInlineBtn').addEventListener('click', showLibraryView);
  $('libBackBtn').addEventListener('click', showHomeView);

  // Scene Picker & Scene Studio navigation
  $('openScenesBtn').addEventListener('click', showScenePickerView);
  $('scenePickerBackBtn').addEventListener('click', showHomeView);
  $('sceneStudioBackBtn').addEventListener('click', () => {
    if (activeScene && activeScene.stickers.length > 0) saveActiveSceneNow();
    showScenePickerView();
  });
  $('addCreationToSceneBtn').addEventListener('click', openCreationPickerModal);
  $('exportScenePngBtn').addEventListener('click', exportActiveScenePng);

  // Selected sticker controls
  $('stickerSmallerBtn').addEventListener('click', () => {
    const st = getSelectedSticker();
    if (!st) return;
    const minScale = Math.max(0.18, 6 / Math.max(st.width, st.height));
    st.scale = Math.max(minScale, st.scale * 0.85);
    scheduleSceneRender();
    scheduleSaveActiveScene();
  });
  $('stickerLargerBtn').addEventListener('click', () => {
    const st = getSelectedSticker();
    if (!st) return;
    const maxScale = Math.min(4.5, 54 / Math.max(st.width, st.height));
    st.scale = Math.min(maxScale, st.scale * 1.18);
    scheduleSceneRender();
    scheduleSaveActiveScene();
  });
  $('stickerFlipBtn').addEventListener('click', () => {
    const st = getSelectedSticker();
    if (!st) return;
    st.flipX = !st.flipX;
    playPopSound();
    scheduleSceneRender();
    scheduleSaveActiveScene();
  });
  $('stickerFrontBtn').addEventListener('click', () => {
    const st = getSelectedSticker();
    if (!st || !activeScene) return;
    const idx = activeScene.stickers.indexOf(st);
    if (idx >= 0 && idx < activeScene.stickers.length - 1) {
      activeScene.stickers.splice(idx, 1);
      activeScene.stickers.splice(idx + 1, 0, st);
      scheduleSceneRender();
      scheduleSaveActiveScene();
    }
  });
  $('stickerBackBtn').addEventListener('click', () => {
    const st = getSelectedSticker();
    if (!st || !activeScene) return;
    const idx = activeScene.stickers.indexOf(st);
    if (idx > 0) {
      activeScene.stickers.splice(idx, 1);
      activeScene.stickers.splice(idx - 1, 0, st);
      scheduleSceneRender();
      scheduleSaveActiveScene();
    }
  });
  $('stickerCutoutBtn').addEventListener('click', () => {
    const st = getSelectedSticker();
    if (!st) return;
    openCutoutEditor({ item: st, existingSticker: st });
  });
  $('stickerDeleteBtn').addEventListener('click', () => {
    const st = getSelectedSticker();
    if (!st || !activeScene) return;
    activeScene.stickers = activeScene.stickers.filter(s => s.uid !== st.uid);
    selectedStickerUid = null;
    updateSceneDockUI();
    scheduleSceneRender();
    saveActiveSceneNow();
    showToast('Removed from scene');
  });

  // Creation Picker modal events
  $('creationPickerCloseBtn').addEventListener('click', closeCreationPickerModal);
  $('creationPickerTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.cat-pill');
    if (!btn) return;
    creationPickerTab = btn.dataset.tab;
    document.querySelectorAll('#creationPickerTabs .cat-pill').forEach(b => {
      b.classList.toggle('active', b === btn);
    });
    renderCreationPickerGrid();
  });

  // Cutout Sub-Editor events
  $('cutoutCancelBtn').addEventListener('click', closeCutoutEditor);
  $('cutoutConfirmBtn').addEventListener('click', confirmCutoutToScene);
  $('cutoutToolRow').addEventListener('click', (e) => {
    const btn = e.target.closest('.dark-chip');
    if (!btn) return;
    cutoutState.tool = btn.dataset.tool;
    document.querySelectorAll('#cutoutToolRow .dark-chip').forEach(b => {
      b.classList.toggle('active', b === btn);
    });
  });
  $('cutoutAutoBgBtn').addEventListener('click', autoRemoveBackground);
  $('cutoutUndoBtn').addEventListener('click', () => {
    if (!cutoutState.undoStack.length) { showToast('Nothing to undo'); return; }
    cutoutState.mask = cutoutState.undoStack.pop();
    updateCutoutStats();
    renderCutoutCanvas();
  });
  $('cutoutResetBtn').addEventListener('click', () => {
    if (!cutoutState.mask) return;
    pushCutoutUndo();
    cutoutState.mask.fill(0);
    updateCutoutStats();
    renderCutoutCanvas();
    showToast('All pixels restored');
  });

  // Category filter tabs
  $('categoryTabs').addEventListener('click', (e) => {
    const pill = e.target.closest('.cat-pill');
    if (!pill) return;
    activeCategory = pill.dataset.cat;
    document.querySelectorAll('#categoryTabs .cat-pill').forEach(p => {
      p.classList.toggle('active', p === pill);
    });
    renderLibraryView();
  });

  // Painting top bar tools
  $('paintBackBtn').addEventListener('click', () => {
    if (currentSession) saveSessionProgress(currentSession);
    if (returnView === 'library') showLibraryView();
    else showHomeView();
  });
  $('freestyleBtn').addEventListener('click', () => toggleFreestyleMode());
  $('repaintTopBtn').addEventListener('click', openRepaintConfirmModal);
  $('findHintBtn').addEventListener('click', findNextHintCell);
  $('peekBtn').addEventListener('click', () => {
    if (!currentSession) return;
    currentSession.peekMode = !currentSession.peekMode;
    $('peekBtn').classList.toggle('active', currentSession.peekMode);
    renderPaintCanvas();
  });
  $('soundBtn').addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    $('soundBtn').textContent = soundEnabled ? '🔊' : '🔇';
    $('soundBtn').classList.toggle('active', soundEnabled);
    if (soundEnabled) playPopSound();
  });
  $('resetZoomBtn').addEventListener('click', fitCanvasToScreen);

  // Completion, Repaint & Delete modals
  $('downloadPngBtn').addEventListener('click', downloadFinishedPng);
  $('completeRepaintBtn').addEventListener('click', () => {
    if (currentSession) startRepaintCopy(currentSession, true);
  });
  $('completeHomeBtn').addEventListener('click', showHomeView);
  $('repaintCancelBtn').addEventListener('click', () => {
    $('repaintModal').classList.add('hidden');
  });
  $('repaintConfirmBtn').addEventListener('click', () => {
    if (currentSession) startRepaintCopy(currentSession, true);
  });
  $('deleteCancelBtn').addEventListener('click', () => {
    pendingDeleteId = null;
    $('deleteModal').classList.add('hidden');
  });
  $('deleteConfirmBtn').addEventListener('click', () => {
    if (pendingDeleteId) {
      if (pendingDeleteType === 'scene') {
        deleteSavedScene(pendingDeleteId);
        pendingDeleteId = null;
        if (!$('scenePickerView').classList.contains('hidden')) renderScenePickerView();
        showToast('Scene deleted');
      } else {
        deleteSavedPicture(pendingDeleteId);
        pendingDeleteId = null;
        renderHomeView();
        if (!$('libraryView').classList.contains('hidden')) renderLibraryView();
        showToast('Picture deleted');
      }
    }
    $('deleteModal').classList.add('hidden');
  });

  // Photo Wizard controls
  $('wizardCancelBtn').addEventListener('click', closeWizard);
  $('cropNextBtn').addEventListener('click', () => openWizardStep(2));
  $('step2BackBtn').addEventListener('click', () => openWizardStep(1));

  $('cropAspectRow').addEventListener('click', (e) => {
    const btn = e.target.closest('.dark-chip');
    if (!btn) return;
    document.querySelectorAll('#cropAspectRow .dark-chip').forEach(b => b.classList.toggle('active', b === btn));
    applyCropAspect(btn.dataset.aspect);
  });

  $('previewModeRow').addEventListener('click', (e) => {
    const btn = e.target.closest('.dark-chip');
    if (!btn) return;
    wizardState.previewMode = btn.dataset.mode;
    document.querySelectorAll('#previewModeRow .dark-chip').forEach(b => b.classList.toggle('active', b === btn));
    renderStep2Preview();
  });

  let convertDebounce = null;
  function queueReconvert() {
    clearTimeout(convertDebounce);
    convertDebounce = setTimeout(runPhotoConversion, 140);
  }

  $('gridSizeSlider').addEventListener('input', (e) => {
    wizardState.gridSize = parseInt(e.target.value, 10);
    $('gridSizeVal').textContent = `${wizardState.gridSize} px`;
    document.querySelectorAll('#gridPresetRow .dark-chip').forEach(b => {
      b.classList.toggle('active', parseInt(b.dataset.size, 10) === wizardState.gridSize);
    });
    queueReconvert();
  });

  $('gridPresetRow').addEventListener('click', (e) => {
    const btn = e.target.closest('.dark-chip');
    if (!btn) return;
    const size = parseInt(btn.dataset.size, 10);
    wizardState.gridSize = size;
    $('gridSizeSlider').value = String(size);
    $('gridSizeVal').textContent = `${size} px`;
    document.querySelectorAll('#gridPresetRow .dark-chip').forEach(b => b.classList.toggle('active', b === btn));
    runPhotoConversion();
  });

  $('colorCountSlider').addEventListener('input', (e) => {
    wizardState.colorCount = parseInt(e.target.value, 10);
    $('colorCountVal').textContent = String(wizardState.colorCount);
    queueReconvert();
  });

  $('vibrancySlider').addEventListener('input', (e) => {
    wizardState.vibrancy = parseInt(e.target.value, 10);
    $('vibrancyVal').textContent = `+${wizardState.vibrancy}%`;
    queueReconvert();
  });

  $('startPhotoPaintBtn').addEventListener('click', () => {
    if (!wizardState.result) return;
    const item = {
      id: 'photo-' + Date.now(),
      name: wizardState.fileName,
      isPhoto: true,
      width: wizardState.result.width,
      height: wizardState.result.height,
      palette: wizardState.result.palette.slice(),
      grid: Uint16Array.from(wizardState.result.grid)
    };
    closeWizard();
    startPaintingSession(item, null);
    saveSessionProgress(currentSession);
  });

  setupPaintCanvasEvents();
  setupCropCanvasEvents();
  setupSceneCanvasEvents();
  setupCutoutCanvasEvents();

  // Keep all canvases responsive on resize, orientation change, and iPadOS viewport settling
  window.addEventListener('resize', () => {
    syncActiveCanvases();
    scheduleCanvasResizeSync(true);
  });

  const handleOrientationChange = () => {
    resetAllInteractivePointerStates();
    syncActiveCanvases();
    scheduleCanvasResizeSync(true);
  };
  window.addEventListener('orientationchange', handleOrientationChange);
  if (window.screen && window.screen.orientation && typeof window.screen.orientation.addEventListener === 'function') {
    window.screen.orientation.addEventListener('change', handleOrientationChange);
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => {
      scheduleCanvasResizeSync(true);
    });
  }

  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(() => {
      scheduleCanvasResizeSync(true);
    });
    [$('canvasStage'), $('cropStage'), $('previewStage'), $('sceneStage'), $('cutoutStage')].forEach(el => {
      if (el) ro.observe(el);
    });
  }

  // Register offline Service Worker on http/https origins
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  renderHomeView();
}

initApp();

