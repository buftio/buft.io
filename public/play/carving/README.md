# Stone Shrine

Hold and drag across the outline to uncover the shrine. Try sweeping from the top of the arch to the bottom. Reset stone gives you a fresh block. The toy is silent.

From the `buft.io` repository, run the build-free preview with:

```sh
uv run --no-project python -m http.server 4173 --bind 127.0.0.1 --directory public
```

Open <http://127.0.0.1:4173/play/carving/>. The site's Next.js dev server also serves it at `/play/carving`.

Run the carving and pacing checks with `node --test tests/carving-pace.test.mjs`.
