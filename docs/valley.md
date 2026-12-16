# Lake at sunset

The built-in image generation tool edited the original lake painting. The live lake uses `public/valley.avif` at quality 56. If the browser cannot decode it, the loader retries with `public/valley.webp` at WebP quality 83. Three.js draws the original seated traveler and rock, the reeds, the drifting leaves and each glowing flower.

The water shader in `src/components/three/valley.tsx` intersects the camera's sightline with the lake at the same height as the flower and rock reflections. Taps intersect that plane too, so a ripple stays where it started as the camera circles the rock. Each ripple reflects from the visible faces of a 16-edge approximation of the rock at water level. If the rock model, its placement or the water height changes, update the X/Z outline in `src/components/three/ripples.ts`.

The loading images are still frames from the live scene with reduced motion enabled and page overlays hidden. Each viewport loads one AVIF or WebP. The phone, portrait, desktop and wide captures match the camera framing at different aspect ratios. Direct project links start with a 1.2 KiB backdrop. Closing the project loads the full poster and the live lake. The home share card is the full page at 1200 × 630.

Each lotus has its own flame. The flowers share three draw calls across the garden, one each for petals, fire and reflections. The fire shader varies the sway by flower and stops advancing when reduced motion is enabled. The leaves move in a vertex shader. The traveler uses the original animation with 49 constant channels baked into the skeleton's resting pose. `scripts/optimize-garden.mjs` rebuilds the models from `a89b938`, removes the physical material extensions and resamples the remaining keyframes.

The sky, rock, traveler, lilies and lanterns use the same time of day. The lanterns and their reflections share one draw call, and disappear together as the sun returns. Each pad and floating leaf samples the wave at its center. Use the same world coordinates when adding a new source of waves. A tap starts at full strength and a bloom starts at 29%. The fish and its two sprays share a takeoff point, range and flight time.

## Revisiting the lake

Visit MarketData and return home. A boat crosses from behind the rock. With reduced motion it stays at anchor. A fish breaks the surface twice per jump, sending waves from its takeoff and landing points through the same system as taps. A gust moves through the reeds and the grass at the seat, and a window on the far bank casts a little light on the water.

A finished AKTS carpet appears under the café table after the spelling correction. In Quantori, turn each molecule to fit its shadow into the gold outline. The agent previews the matching angle. All three fitted fragments appear on the Lumiprobe clipboard in the order you solved them. The stone keeps the chisel depth at each pixel so you can resume carving. The lake reads a smaller relief for the engraving. Reset stone clears both. These details use local browser storage and fall back to the original scenes when it's unavailable.

## Measuring the home page

With desktop Chrome installed and the production Worker running on port 8771, run the following from the repository root. Playwright is only needed for local measurement and captures.

```sh
tools_dir=$(mktemp -d)
npm install --prefix "$tools_dir" playwright@1.64.1
NODE_PATH="$tools_dir/node_modules" node scripts/bench-garden.cjs
```

After changing the lake or camera, run `NODE_PATH="$tools_dir/node_modules" node scripts/capture-garden.cjs` against the updated build. This also captures the home share image and the night panorama on the credits page. Run `NODE_PATH="$tools_dir/node_modules" node scripts/capture-stills.cjs` after changing a project. The CV and per-project share cards use those 432 × 288 crops. The scripts accept a local site URL as the first argument. Rebuild after capturing so the share cards include the new images.

The benchmark runs three cold loads at 1440 × 900 with a 1.5 device pixel ratio, 10 Mbit/s download, 60 ms latency and 4× CPU throttling. It records the largest contentful paint and the moment the traveler first renders. Then it measures six project jumps over 3.2 seconds. Resource size excludes the HTML document. Draw calls and triangles measure geometry submitted to WebGL. GPU time varies by device.

In the first pass (`1f41ff4`) on the local production Worker, median heading paint fell from 656 ms to 256 ms and the first rendered traveler from 1,950 ms to 1,412 ms compared with `a89b938`. Home resources fell from 1,402 KiB to 1,016 KiB. Draw calls fell from 44 to 11 per frame. Camera motion stayed at 60 fps at the same canvas size.

The second pass took the median first traveler render from 1,412 ms to 1,247 ms and cut resources from 1,016 KiB to 922 KiB. The heading painted in 252 ms. The six camera jumps held 60 fps at a canvas width of 2,160 pixels.

The last table measures the lake separately at 1440 × 900, with no throttling and one device pixel per CSS pixel. On a 60 Hz display, a ripple and the shift to moonlight each went from 30 to 60 fps. Between interactions the lake ran at about 30 fps. Reduced motion produced no idle frames.

## Project scenes

Every story remains a separate import. A direct project visit now requests that story's 3D dependencies with the HTML. In one cold visit per project using the same network and CPU settings as the homepage, the median resource transfer across nine projects fell from 594 KiB to 522 KiB by the first WebGL draw. Glite's first draw went from 1,362 ms to 1,083 ms. The median across all nine moved only slightly, from 1,033 ms to 1,014 ms.

In the initial animated scenes at 1440 × 900, Glite's desert went from 124 to 61 draw calls per frame and the AKTS workshop from 280 to 222. Kontur pauses its factory simulation while the inspector is open. The inspector keeps its own animation loop.

The miniature sets share ivory highlights, warm brass and plum shadows from `src/components/three/finishes.ts`. Batch small props with the same finish and keep moving parts separate. The incoming scene signals readiness after its first draw. Glite, Quantori and MarketData follow display frames while their cameras travel, then switch back to their ambient timers. The other six project views zoom with a CSS transform.

Run `NODE_PATH="$tools_dir/node_modules" node scripts/bench-crossings.cjs` to travel from the lake through all nine worlds and back at 1440 × 900, with a 1.5 device pixel ratio and no throttling. Pass a local production URL as the first argument to change the target. Compare browser frame rate during the whole trip with WebGL submissions per second during the moving camera segments. A static scene can have no draws after arrival. The table also reports the time covered by the transition while the next scene loads, frame gaps, and Chrome's time recalculating styles.

### Checking each transition

Use a local production URL. Run one browser at a time for timing. The lake route visits every project from home and returns after each one. The tour moves through adjacent projects, and reverse retraces it. The direct test opens each project in a new document before returning to the lake.

```sh
export NODE_PATH="$tools_dir/node_modules"
site=http://localhost:8771
for route in lake tour reverse; do
  node scripts/bench-crossings.cjs "$site" "$route" || break
  node scripts/check-transitions.cjs "$site" desktop "$route" || break
done
node scripts/check-transitions.cjs "$site" desktop direct
for route in lake tour reverse direct; do
  node scripts/check-transitions.cjs "$site" phone "$route" || break
done
for story in glite quantori akts; do
  node scripts/bench-miniatures.cjs "$site" "$story" 1 || break
done
node scripts/bench-port-town.cjs "$site"
node scripts/bench-sets.cjs "$site" 1440 1
node scripts/bench-sets.cjs "$site" 390 2
```

| Scene      | What to watch during the run                                                                                                                                            |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lake       | The light must cover the old scene until the new camera has rendered. Check both directions, Escape, direct links and the project arrows.                               |
| Glite      | Watch both changes between desert and café, lamp pull, sun and plate taps, camera pan, dictionary and quiz. The lamp should stay under the finger when the reply wraps. |
| Quantori   | Compare hint, turn, bind and drag with the first sight of the researchers. Follow the jigsaw, game and return to the dock.                                              |
| Yandex     | The desk should stay in frame as the brief folds. Check the first arrival, next candidate, skip, interview, rejection and hire.                                         |
| AKTS       | Follow a rug from design through each handoff to the party. Compare takeoff and landing with the quiet terrace.                                                         |
| MarketData | Watch crane lift, transfer, return, orbit, reset, expand and shrink.                                                                                                    |
| EPAM       | The opening lens should keep the slide centered. Check the scan, zoom, pan, fit, atlas comparison, return and rescan.                                                   |
| Sperasoft  | Check the stadium reveal, fan, direct drag to start, kickoff, pause and resume. Set `FULL_MATCH=1` for goal and replay timings.                                         |
| Kontur     | Compare the first stamp, camera motion, inspection, sale, payment, workshop and customs.                                                                                |
| Lumiprobe  | Watch the board, stopper, return, next recipe and first bead. Check the pause before the clipboard moves.                                                               |

The crossing benchmark separates gaps during departure and arrival from the full trip, which includes waiting under the opaque cover. Set `JSON_OUTPUT=1` for machine-readable results. The visual check samples Chrome's composited frames and flags a sudden change that reverses within 220 ms. Capture and timing are separate because recording can slow a scene down.

Inside each story compare browser callbacks with frames containing WebGL draws. A stationary scene or CSS scroll may need zero draws. A moving 3D camera should follow the display until it settles. Idle loops, partial animations and audio startup can have different timings. The three story benchmarks accept a final file path for raw measurements.

## Playing through the scenes

Start a local production build and use a separate terminal for the checks. Each script starts Chrome in a fresh browser context. Use the Playwright installation above.

```sh
export NODE_PATH="$tools_dir/node_modules"
site=http://localhost:8771
node --test tests/*.test.mjs
node scripts/check-search.mjs
for scene in controls lake worlds miniatures port-town epam sets; do
  node "scripts/check-$scene.cjs" "$site" || break
done
```

The controls check swipes across the water and slides along the project marks with mouse and touch. A quick phone swipe moves one stop. The strip lets you cross multiple projects and lift your finger to stay on a preview. The check also follows focus into and out of full screen, carves with the keyboard and verifies that undo restores the exact stone pixels.

The lake check reads the ripple uniforms sent to WebGL and carves the shrine with mouse and touch. The worlds check covers direct links before JavaScript, keyboard navigation, browser history and the trip home. The other checks play through the individual stories. Run the performance scripts separately so the other Chrome instances do not compete for frames.

## Image edit prompt

Edit this existing panoramic sunset lake painting with a very light touch. Preserve the composition and colors almost exactly. Keep the huge low golden sun to the right of center, deep plum shadows across the left, the warm orange light, the painterly brushwork, the layered misty mountains, the waterline and long sunset reflections, and the same amount of open dark water in the foreground. Only soften the specific cultural cues. Remove all architecture including the pagoda on the right shore, replace it with a beautiful natural forested headland of dark evergreen firs, a few scattered tiny golden lights deep in the foliage and delicate corresponding glints on the lake. No buildings. Change the red Japanese maple leaves on the top right overhanging branch to smaller oval golden amber and russet autumn leaves, fewer and more delicate, slightly sparser but keep the tree canopy as framing. Replace the three cranes with tiny distant silhouettes of ordinary birds in flight. Keep the original painting's intimate atmosphere and fine detail, avoid changing anything else. Same 2:1 wide format. No text or new subjects.
