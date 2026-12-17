# Stone Shrine relief

Drag inside the arch to uncover the shrine. A gold glint marks stone that still needs a pass when you pause near the end or carve outside the arch. With the stone focused, the arrow keys carve a path and holding Space deepens a spot.

Undo restores up to six strokes, including a reset. Use the curved back arrow or ⌘/Ctrl Z. Leaving the page preserves the current carving. Undo history lasts until you leave. The toy is silent.

From the `buft.io` repository, run the build-free preview with:

```sh
uv run --no-project python -m http.server 4173 --bind 127.0.0.1 --directory public
```

Open <http://127.0.0.1:4173/play/carving/relief.html>. The Next.js dev server serves the same file at `/play/carving/relief.html` and the 3D carving bench at `/play/carving`.

Run the carving and pacing checks with `node --test tests/carving-pace.test.mjs`.
