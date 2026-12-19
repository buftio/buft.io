# buft.io

Igor Ostanin's portfolio. Scroll, drag or use the arrow keys to move between nine glowing lotuses. Each opens a full-screen world you can play with. View CV lists the same work with links to each story and to a stone carving bench.

## Run locally

```sh
npm ci
npm run dev -- --port 3007
```

Use Node 26. The dependency refresh is a separate commit from the portfolio redesign. Direct dependencies were checked against npm's latest stable releases on September 5, 2026. ESLint was replaced with Oxlint because Next's current ESLint plugins fail with ESLint 10; TypeScript 7 remains the compiler.

```sh
npm run lint
npm run typecheck
node --test tests/*.test.mjs
npm run build:worker
npm run dev:worker
```

The last command fills the local page cache and serves the production Worker at http://localhost:8771. The `deploy:worker` command fills the remote page cache and publishes to buft.io.

## Content and assets

Project summaries live in `src/lib/projects.ts`. The [content notes](docs/content-sources.md) record the résumé and brand sources. Each project has a custom illustration and controls. Glite uses example dialogue.

`src/components/three` contains the [lake scene](docs/valley.md). The sound button starts a local Web Audio soundscape. Use the moon button to switch to moonlight. On direct visits to project pages, the garden waits until the story closes. `src/components/marketdata` contains the AKTS carpet factory. The MarketData port lives in `src/components/harbor`. `scripts/generate-glite-room.mjs` recreates `public/glite-room.glb`.

The seated traveler and rock use simplified meshes and WebP textures. Together they weigh 293,776 bytes, down from 617,256 bytes. Run `node scripts/optimize-garden.mjs` with commit `a89b938` available locally to regenerate them. The original scene was inspired by The Year of Greta. See the [lake notes](docs/valley.md) for the repeatable Chrome benchmark.

Take the cake cart from the AKTS mill to Glite and look under the café table for your rug. The ferry below the café goes to the football pitch. You can also follow the children from the mill party. Look for your pattern in the grass. Each world has a way into the next one, and both banks of the river at the foot of each project are ordinary links. The [lake notes](docs/valley.md#following-the-river) trace the full route.

The project logos stay in CV order. On narrow screens the compass opens the same index. Back retraces a trip, including where you were on the page. Select the lotus in the header or press Escape to return to the lake. The worlds share one native dialog for keyboard focus. Direct links and reduced motion skip the camera transitions. The stories remain usable if WebGL is unavailable.

With Playwright and Chrome available, run `node scripts/check-worlds.cjs http://localhost:8771` against the local build. It walks all nine worlds on desktop and two phone layouts, checks keyboard and history navigation, and exercises the café, lab, port and microscope. The portrait run uses reduced motion.

## Stone carving

At `/play/carving`, drag the mat to turn the block. Select Turn and tap a face to square it up. Cut makes a narrow groove. Draw straight across two edges to split off a piece. Shape takes out a larger scoop each time you retrace a hollow. After carving, choose Turn to download a 3D model as a GLB file.

The Water garden is at `/play/carving#water`. The [original relief](docs/stone-relief.md) is still playable. All three keep their own progress in the browser. With Playwright and Chrome available, run `node scripts/check-carving.cjs http://localhost:8771` to exercise carving, recovery and the exported geometry.

## Traffic

[PostHog events and SQL queries](docs/posthog.md) cover visits, project opens, CV views, contact links and stone carving.

View CV opens the [CV page](https://buft.io/cv), which also works without JavaScript and in print. After a production build, run `node scripts/check-search.mjs` to check headings, author data, links and canonical URLs in the generated HTML.
