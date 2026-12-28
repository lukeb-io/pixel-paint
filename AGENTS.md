# AGENTS.md

Guidelines for making changes to **Pixel Paint by Numbers**.

## Project Layout

This is a zero-build static web app / offline PWA. Keep classic `<script>` load order in `index.html` (`templates.js` → `scenes.js` → `app.js`):

- `index.html` — Markup for all views and modals; links `styles.css` and loads the scripts below.
- `styles.css` — All application styles.
- `templates.js` — Built-in pixel art templates (`RAW_SAMPLE_LIBRARY`, `normalizeTemplate`, `SAMPLE_LIBRARY`, `FEATURED_IDS`).
- `scenes.js` — Starter scene backgrounds, scene persistence, Scene Studio canvas/stickers, creation picker, and non-destructive cutout sub-editor.
- `app.js` — Library storage, Web Audio sound effects, thumbnails, Home/Library views, painting engine, photo import wizard, and `initApp()`.
- `sw.js` — Offline Service Worker cache.
- `manifest.json` & `icon.jpg` — PWA manifest and icon.

## Non-Negotiable Preservation Rules

1. **Template IDs and Art:** Do not rename, remove, or alter existing template IDs (`tpl-*`), dimensions, palettes, or pixel art rows in `templates.js` (or existing starter scene IDs in `scenes.js`). Existing user saves reference templates by ID and grid dimensions. New templates may be added with new unique IDs.
2. **LocalStorage Save Formats:** Never break or rename the existing `localStorage` keys or serialization formats:
   - `pixel_paint_library_v4` — Saved picture library and base64 bitset progress (`encodeBitset` / `decodeBitset`).
   - `pixel_paint_scenes_v1` — Saved scenes, sticker placement/transforms, base36 grids, and base64 cutout masks.
   Any future additions must be strictly backwards-compatible with existing stored data.
3. **Offline Caching (`sw.js`):** Whenever runtime files are added, renamed, or removed (or when shipping updates that must bust cached assets), update `ASSETS` in `sw.js` and increment the `CACHE` version name (`pixel-paint-vN`).
4. **No Breaking Behaviour Changes:** Keep zero-dependency offline execution intact (no external CDN scripts/audio/fonts required at runtime).

## Git Workflow

- Always work on a new feature branch and open a Pull Request against `main`.
- Never push directly to `main`.
