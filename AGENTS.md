# buft.io

A portfolio: a home lake with nine lotuses, each opening a 3D world for one CV job, plus a carving toy at `/play/carving`. Next + react-three-fiber, deployed as an OpenNext Cloudflare Worker. `docs/valley.md` is the runbook: how the lake, travel and bakes work and how to measure them.

## The folder rule

A folder is named after **who uses it**, not after the world it was first written for. Code one world uses lives in `src/worlds/<id>/` (ids from `src/lib/projects.ts`), with its CSS beside it. When a second place needs it, it moves to the shared home for its kind: the 3D engine `three/`, the DOM/React helpers in `kit/`, plain logic and saved state in `lib/` (the Quantori fragments Lumiprobe sketches live in `lib/fragments.ts`), a recurring motif in `cameos/`, the rug domain in `carpet/`. Worlds never import worlds. `three/` never imports a scene (lake, worlds, shell, travel, toys); what it reads of a journey is the `TravelView` interface in `three/travel-view.ts`, which `WorldTravel` implements. `lib/` is framework-free (no React, no three) because `node --test` imports it directly. Each world's `travel.ts` is plain data that `travel/worlds.ts` gathers for the shell, so lint keeps it import-free. `.oxlintrc.json` enforces these arrows with no exceptions. Fix a boundary error by moving the shared piece, not by allow-listing the import.

## I want to… → go to

| I want to…                                                                                | Go to                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| change a world's scene, copy or game                                                      | `src/worlds/<id>/story.tsx` and its siblings; its CSS sits in the same folder                                                                                                                                                                                                                                                                           |
| add a world or edit a project's title, slug or summary                                    | `src/lib/projects.ts`, then follow `tsc`: it names every per-world table and switch missing the new id (story import, `worlds/<id>/travel.ts`, lotus miniature, river). Then its place in `src/travel/banks.ts` (`tests/world-tables.test.mjs` checks it), its boundary block in `.oxlintrc.json` (copy a sibling's), and its stills (`docs/valley.md`) |
| retune how the camera finds one world in travel: aim, zoom, landmark, arrival, lake light | `src/worlds/<id>/travel.ts`, plain data shaped by `src/travel/tuning.ts`; it may import nothing else                                                                                                                                                                                                                                                    |
| change how you fly from the lake into a world, or back                                    | `src/travel/world-travel.tsx`, `journey.ts`, `framing.ts` (crossing pairs); the crossing cover is `crossing.tsx` + `src/styles/crossing.css`                                                                                                                                                                                                            |
| hide a HUD element during travel                                                          | the `:is(…)` list in `src/styles/crossing.css`                                                                                                                                                                                                                                                                                                          |
| change the objects that fly between rooms                                                 | `src/travel/flight/`                                                                                                                                                                                                                                                                                                                                    |
| change the river strip at the foot of a world                                             | `src/travel/river/`                                                                                                                                                                                                                                                                                                                                     |
| change the lake: water, valley, start screen, camera                                      | `src/lake/` (`scene.tsx` wires it, `order.ts` names the frame order and the crossing layer); lotuses and their miniatures are `src/lake/lotus/`, the per-lotus shader state `lotus/state.ts`                                                                                                                                                            |
| change how clay looks across worlds                                                       | `src/three/clay/`: `primitives.tsx` (the `clay()` material and `Clay` mesh), `bake.tsx` (`Bake`; with `tint` it folds only materials `clay()` tagged `userData.clay`), `painted.ts` (`painted()`, light baked into vertex colours), `sculpture.tsx` (`Sculpture`, merged vertex-coloured models), `finishes.ts`                                         |
| change canvas setup, frame pacing or the film grade                                       | `src/three/canvas/`                                                                                                                                                                                                                                                                                                                                     |
| change the moth, microscope, football, boat or shortcake that recur across worlds         | `src/cameos/<name>/`                                                                                                                                                                                                                                                                                                                                    |
| change the rug model or the workshop save                                                 | `src/carpet/`                                                                                                                                                                                                                                                                                                                                           |
| change the carving or water toys                                                          | `src/toys/carving/`, `src/toys/water/`; the route and its CSS are `src/app/play/carving/`                                                                                                                                                                                                                                                               |
| change the header, caption, trail or page-wide CSS                                        | `src/shell/`; `src/styles/` is loaded by `src/app/layout.tsx` in cascade order                                                                                                                                                                                                                                                                          |

## Class prefixes

Each world's CSS owns one prefix. `rg <prefix>` lands mostly in that world's folder; the exceptions are the travel and dialog rules in `src/styles/{project,crossing,traveller}.css`, which style every world's chrome, and the shared cameos, which keep the prefix of the world they started in: the microscope eyepiece's `.e-lens` and `.e-focus-*` look is `cameos/microscope/eyepiece.css` (Lumiprobe's loupe restyles it in `worlds/lumiprobe/loupe.css`), and the moth's `.lumi-wing` sprite is `cameos/moth/silkmoth.css`, with each world's own wing animation in that world's CSS.

| Prefix    | Owner                                                                            |
| --------- | -------------------------------------------------------------------------------- |
| `hiring-` | Yandex                                                                           |
| `harbor-` | MarketData (the world really is a harbor)                                        |
| `akts-`   | AKTS (incl. the `akts-dialog` skin)                                              |
| `e-`      | EPAM                                                                             |
| `k-`      | Kontur                                                                           |
| `q-`      | Quantori                                                                         |
| `lumi-`   | Lumiprobe                                                                        |
| `spera-`  | Sperasoft                                                                        |
| `glite-`  | Glite                                                                            |
| `toy`     | the water and carving toys (`.toy`, `.toy.carving`, `.toy-return`, `#toy-sound`) |

## Contracts

These look like names you could tidy, but something outside the file reads them. Change one only together with every reader.

- **DOM attributes the checks read**: `data-loading`, `data-crossing`, `data-ready`, `data-live`, `data-project`, `data-path` and the rest of the `data-*` and class selectors in `scripts/check-*.cjs` and `scripts/capture-*.cjs`. Rename a class or attribute, then `rg` it in `scripts/`.
- **Storage keys** (visitors' saved state): `buft.marketdata.workshop.v1` (the AKTS workshop, kept as `workshopKey`), `buft.harbor.v1`, `buft.spring.v1`, `buft.carving.v1`, `buft.stone.v1`, `buft.docking.v1`, `buft.lake.visited.v1`, `buft.valley.v1.*`.
- **Object names** that checks look up with `getObjectByName` (e.g. `Learner`, `TutorHead`, `loom-roller`, `freight`). Checks also count renders through three's `window.__THREE_DEVTOOLS__` hook, so keep scenes on stock renderers.
- **URLs**: `/`, `/p/<slug>`, `#cafe`, `#pitch`, `/play/carving`, `#water`, and every asset under `/stills`, `/valley`, `/garden-*` and the card art in `src/app/p/card-art/`.
- **Analytics ids**: the page ids passed to `track`/`measurePage` in `src/lib/visit.ts` (`home`, world ids, `cv`, `thanks`, `carving`) and their event names; see `docs/posthog.md`.
- **node --test reach**: every `src` file a test or script imports (directly or through its imports) uses relative imports with an explicit `.ts` and no `@/`, because Node cannot resolve the alias. `scripts/bake-deposits.mjs` builds EPAM's `war/` code from a string and writes `fat-deposits.json` beside it.

## Gates

`npm run check` is the floor (lint with the boundary rules, format, types, node tests), and `npx knip --no-progress` must stay clean. For anything visible, also build, serve with `npx next start`, and run:

- **Parity**: `node scripts/capture-parity.cjs <url> <dir>`, then `--diff <before> <after>`. Fixed clock and viewports, lake + nine worlds + cv on desk and phone. Noise is ≤0.6% per shot; Quantori's puzzle reaches ~3.3%, Kontur ~0.8% (its 60 Hz game clock moves the conveyors), EPAM can spike to ~1.3%. Above that, open both images before calling it noise; a sharper or blurrier lake usually means a resolution step landed differently, so recapture once.
- **Browser checks** (`node scripts/check-<name>.cjs <url>`, all share `scripts/lib/browser.cjs`), by folder:
  - every change: `check-worlds`, `check-transitions`
  - `lake/`, `shell/`: `check-lake`, `check-flowers`, `check-life`, `check-revisits`, `check-readers`, `check-recovery`
  - `travel/`: `check-paths`, `check-voyages`, `check-flights`, `check-waterfront`, `check-kickoff`
  - `three/`, `lake/lotus/miniatures/`: `check-miniatures`, `check-idle-miniatures`, `check-life-miniatures`, `check-sets`, `check-idle-sets`, `check-life-sets`
  - worlds: EPAM `check-epam`; EPAM + MarketData `check-idle-port`; Kontur `check-conveyors`, `check-idle-kontur`; Kontur + MarketData `check-port-town`, `check-life-port`; Lumiprobe `check-prints`; Quantori `check-controls`; AKTS and `carpet/` `check-workshop`
  - `toys/`: `check-carving`, `check-spring`
  - `check-life-port` has a timing flake: rerun it once alone before believing a failure.

`scripts/tidy/` holds the move table and the script that replays it (`node scripts/tidy/move.mjs scripts/tidy/moves.tsv`); `node scripts/tidy/move.mjs --check` fails if any relative or `@/` path in the repo points at nothing.
