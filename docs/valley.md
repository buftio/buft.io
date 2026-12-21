# Lake at sunset

The built-in image generation tool edited the original lake painting. The live lake uses `public/valley.avif` at quality 56. If the browser cannot decode it, the loader retries with `public/valley.webp` at WebP quality 83. Three.js draws the original seated traveler and rock, the reeds, the drifting leaves and each glowing flower.

The water shader in `src/lake/valley.tsx` intersects the camera's sightline with the lake at the same height as the flower and rock reflections. Taps intersect that plane too, so a ripple stays where it started as the camera circles the rock. Each ripple reflects from the visible faces of a 16-edge approximation of the rock at water level. If the rock model, its placement or the water height changes, update the X/Z outline in `src/lake/ripples.ts`.

The home page opens on a point of light and its reflection drawn with CSS and inline SVG. Hydration expands it into a red sun. The shader picks up the disc at its current size and turns it gold as the cloak catches the light. The first draw of the valley adds `.has-water` to the canvas wrapper. Three ridge lines traced on the painting rise from the shore, with the same motion in the reflection. The camera lifts above the water before the stone breaches and eases forward as the traveler descends. Three petals lead each bloom, from the far bank to Glite. The traveler's first draw marks `.garden-canvas.is-live` and enables travel immediately, even while the scene is assembling.

The first lake landing in a tab plays for 2.54 seconds from the first water draw. If the models are late, only the island waits for them. Its 1.41-second entrance starts on readiness. The `data-assembling` attribute clears at the end of dawn so names appear even while the traveler is downloading. Each flower’s hit area grows with its petals. A click, touch, wheel or ordinary key skips to the settled pose. Reduced motion, project views and later visits in the tab skip the assembly. On skipped visits a late island fades in over 220 ms. The tab records the first draw in `sessionStorage` under `buft.lake.assembled.v1`.

When the visitor stays on the home view for 6.2 seconds after assembly, the reflection under one lit lotus fades to ink. Footprints cross the water and a second traveler appears. The trace returns every 17 seconds. Reduced motion shows the same clue at rest. The camera projects a flower on the far bank for the reflection and the clickable trail. The existing instanced reflection material darkens just that flower. The traveler is a small WebP cast from the standing pose of the seated model. No extra WebGL object or draw call is needed.

The trail is one ordinary link to `/play/multiverse`. Its figure and pool each have a touch target. On activation the lake closes into the eye in `src/cameos/eye/`. The game and the eye image first load here. The game keeps the eye open until the player begins the watch. A trip back to the lake in the same document restores night, the paper boat and the visitor's choice of ambient sound.

The phone, portrait, desktop and wide stills are for visitors without JavaScript or a working scene. If the application scripts fail to start, CSS requests the matching still after 2.8 seconds. The night fallback uses the credits panorama. Direct project links start with a 1.2 KiB backdrop and load the live lake on return. The 1200 × 630 home share card keeps the name and lake in frame and hides navigation and live labels.

The lake, six project scenes and both carving views use the finishing pass in `src/three/canvas/film.ts`. The view renders into one antialiased target instead of the canvas, so the pass reads its resolved image directly with no copy. It gathers highlights at quarter width and height, then applies a scene-specific glow and contrast curve to the canvas. Its targets and shaders are prepared in a separate task while the scene assembles, so the first visible frame only draws. The lake shares the position of the sun or moon with the sky shader. Reflections and magnifiers keep their original colors. DOM text and controls sit above the effect. Frames beyond 4K keep the antialiasing and skip the grade.

Each lotus has its own flame. The flowers share three draw calls across the garden, one each for petals, fire and reflections. The fire shader varies the sway by flower and stops advancing when reduced motion is enabled. The leaves move in a vertex shader. The traveler uses the original animation with 49 constant channels baked into the skeleton's resting pose. The models were rebuilt from `a89b938` without the physical material extensions, with the remaining keyframes resampled.

The sky, rock, traveler, lilies and lanterns use the same time of day. The lanterns and their reflections share one draw call, and disappear together as the sun returns. Each pad and floating leaf samples the wave at its center. Use the same world coordinates when adding a new source of waves. A tap starts at full strength and a bloom starts at 29%. The fish and its two sprays share a takeoff point, range and flight time.

## Revisiting the lake

When a miniature rises, sparks carry its color toward the seated traveler. They share the lake’s ember draw call. Opening a world leaves gold edges on its petals and its color in the water, using the same saved visits as the project index. Reduced motion keeps the colors and skips the flight.

Signal the tug in MarketData and return home. A boat carrying the mill’s pattern crosses from behind the rock. With reduced motion it stays at anchor. A fish breaks the surface twice per jump, sending waves from its takeoff and landing points through the same system as taps. A gust moves through the reeds and the grass at the seat, and a window on the far bank casts a little light on the water.

In Quantori, turn each molecule and release it with the shadow inside the gold outline. Passing through a match during a drag leaves it loose. The agent previews the matching angle. All three fitted fragments appear on the Lumiprobe clipboard in the order you solved them.

The carving bench saves the altered parts of the solid block and its rotation. The lake reads a small impression of the carving from the same angle. Reset removes the saved cube and its impression. Water garden has a separate save. The lake still shows a carving saved by the retired 2D relief until a newer one replaces it. These details use local browser storage and fall back to the original scenes when it's unavailable.

## Following the river

The order here follows the work. The project index and CV stay chronological. You can enter at any point. Each place has something to borrow even on a first visit.

1. Order a rug at AKTS and take the cake cart to Glite. A sample leaves with the order while the full rug goes through the factory.
2. Take the ferry below the café to Sperasoft, or follow the ball from the mill party. Look at the grass and the fringe behind the goals. Back at the mill the children have left their bags. Score for blue to bring them home.
3. Follow the fruit stall into Kontur. Open a shop, then take the train to MarketData and look at the cargo.
4. Signal the tug at the harbor and watch the crane unload. Follow the cat to the Yandex office. When you return, look for a paw print.
5. Look out of the office window. The lighthouse and observatory each lead across the bay. Hire Samuel to staff the port or Aiko to join the lab.
6. From Quantori follow the moth to Lumiprobe. Finish Night Watch before you go and see how the pig is doing.
7. Look through the loupe for a villager from the EPAM slide. Follow the yarn back to the mill. There is a second way out through the Weavers’ Quarter on the kingdom tour.

The two riverbanks and the ferry are ordinary links, available without JavaScript. The same destinations have named links over the 3D props for keyboard and touch. Following a path adds a history entry. Switching from the project index replaces the current stop. Reduced motion keeps the destination and skips the flight.

The waterfront uses one Three.js scene with a separate reflection pass. The banks, cargo and time of day come from `src/travel/river/`. A direct visit includes a still from the same camera. A trip through the index can skip the picture download until you scroll down. Only a visible waterfront draws. The lamp moth and the microscope props use frames rendered from the same models so their movements can leave the room’s main canvas idle.

Follow a building or its ferry and that same canvas fills the screen. The next project starts loading once the water covers the page. On arrival, the building splits along the seams marked in its model. The roof lifts and the walls open as the room behind them takes shape. Both sets share a clock until the waterfront releases its renderer. If the canvas is unavailable, the links still take you to the same rooms.

Tap a lotus or follow the link beside its story and the camera skims across the water as the room loads. The petals spread and the little model on the flower opens along seams in the clay. The lighthouse lifts its roof to sweep a beam over the harbor. The loom opens sideways and its woven sample grows into the rug on the workbench. The sleeping cat rides its papers onto the office desk. The lake keeps its own canvas until the room takes over. The project index goes straight to the finished room. With reduced motion the same link skips the flight.

Inside a room, choosing an object follows it into the next scene. The cat jumps through the office window. On the next trip a paw-stamped letter takes its place. The kids kick their ball onto the pitch and leave their kit bags behind. The trip from the workbench follows the bead juggler through a lens. The yarn cart leaves from the microscope rim. In the Weavers’ Quarter the apprentice takes the patterned rug off the mill roof and rides it home.

The objects in `src/travel/flight/` use a transparent Three.js canvas above both rooms. Their code loads once the room has drawn, then visible links prepare their models in idle time and share a spare renderer with the waterfront. The object holds its pose in midair while the destination loads. A moving mesh or a control in the new room guides the landing. The kids’ kick uses the stadium’s own ball. If the extra canvas is unavailable, the camera handles the trip on its own.

Run `node scripts/cast-valley.cjs` to regenerate the distant traveler, the two sets of waterfront stills and both animation sheets in `public/valley/`. Run `node scripts/capture-stills.cjs "$site" glite lumiprobe` to refresh the café and workbench pictures used in project previews. Use `cafe-frames` alone for the two transparent café previews that share framing with the live camera.

The rug comes from the existing workshop orders. A handful of local flags record outcomes such as a goal or a lit lighthouse. The children's trip and the cat's move last for the current document. If storage is blocked, the current visit can still carry an order sample and the outcomes between scenes.

## Measuring the home page

With desktop Chrome installed and the production Worker running on port 8771, run the following from the repository root. Playwright is only needed for local measurement and captures.

```sh
node scripts/bench-garden.cjs
```

After changing the lake or camera, run `node scripts/capture-garden.cjs` against the updated build. This also captures the home share image and the night panorama on the credits page. Run `node scripts/capture-stills.cjs` after changing a project. One high-density capture produces a 432 × 288 preview for the CV and a 945 × 630 image for the share card. The latter stays under `src/app/p/card-art` for use at build time. The scripts accept a local site URL as the first argument. Rebuild after capturing so the share cards include the new images.

The benchmark runs three cold loads at 1440 × 900 with a 1.5 device pixel ratio, 10 Mbit/s download, 60 ms latency and 4× CPU throttling. It records the largest contentful paint and the moment the traveler first renders. Then it measures six project jumps over 3.2 seconds. Resource size excludes the HTML document. Draw calls and triangles measure geometry submitted to WebGL. GPU time varies by device.

In the first pass (`1f41ff4`) on the local production Worker, median heading paint fell from 656 ms to 256 ms and the first rendered traveler from 1,950 ms to 1,412 ms compared with `a89b938`. Home resources fell from 1,402 KiB to 1,016 KiB. Draw calls fell from 44 to 11 per frame. Camera motion stayed at 60 fps at the same canvas size.

The second pass took the median first traveler render from 1,412 ms to 1,247 ms and cut resources from 1,016 KiB to 922 KiB. The heading painted in 252 ms. The six camera jumps held 60 fps at a canvas width of 2,160 pixels.

The last table measures the lake separately at 1440 × 900, with no throttling and one device pixel per CSS pixel. On a 60 Hz display, a ripple and the shift to moonlight each went from 30 to 60 fps. Between interactions the lake ran at about 30 fps. Rings from the fish, the boat and the blooms advance at up to 60 fps, while a tapped ripple follows every display frame. Reduced motion produced no idle frames.

## Project scenes

Every story remains a separate import. A direct project visit now requests that story's 3D dependencies with the HTML. In one cold visit per project using the same network and CPU settings as the homepage, the median resource transfer across nine projects fell from 594 KiB to 522 KiB by the first WebGL draw. Glite's first draw went from 1,362 ms to 1,083 ms. The median across all nine moved only slightly, from 1,033 ms to 1,014 ms.

`pnpm run build` ends with `scripts/compile-hints.mjs`, which marks every JavaScript chunk with Chrome's `allFunctionsCalledOnLoad` hint. Chrome then compiles the code on a background thread as it downloads instead of pausing the page the first time each function runs. The traveler, rock and café models are requested with a content hash in the query string, so `public/_headers` can cache them for a year. The EPAM kingdom reads its fat deposits from `src/worlds/epam/war/fat-deposits.json` instead of downloading the zoom-level-3 tiles to count fat cells. Run `node scripts/bake-deposits.mjs` if the slide changes.

In the initial animated scenes at 1440 × 900, Glite's desert went from 124 to 61 draw calls per frame and the AKTS workshop from 280 to 222. Kontur pauses its factory simulation while the inspector is open. The inspector keeps its own animation loop. Both run their ambient motion at up to 60 fps; the town follows every display frame while its camera moves, a pointer is down, the stamp lands or a prop flies.

The miniature sets share ivory highlights, warm brass and plum shadows from `src/three/clay/finishes.ts`. Batch small props with the same finish and keep moving parts separate. Each procedural model is built once per document. Pointing at a project builds its miniatures in idle time, one model at a time. Leaving a room frees only their GPU buffers, so a return visit reuses the same vertices. The EPAM capital is assembled one district per idle slice. The incoming scene signals readiness after its first draw. Glite, Quantori and MarketData follow display frames while their cameras travel, then switch back to their ambient timers. The other six project views zoom with a CSS transform.

Run `node scripts/bench-crossings.cjs` to travel from the lake through all nine worlds and back at 1440 × 900, with a 1.5 device pixel ratio and no throttling. Pass a local production URL as the first argument to change the target. Compare browser frame rate during the whole trip with WebGL submissions per second during the moving camera segments. A static scene can have no draws after arrival. The table also reports the time covered by the transition while the next scene loads, frame gaps, and Chrome's time recalculating styles.

### Checking each transition

Use a local production URL. Run one browser at a time for timing. The lake route visits every project from home and returns after each one. The tour moves through adjacent projects, and reverse retraces it. The direct test opens each project in a new document before returning to the lake. The paths check follows the objects from the mill all the way around and back to the lake. The river check takes the same route by ferry. The voyages check tracks the actual canvas, café hinges and seats. It also exercises keyboard and touch input, Escape, Back and Forward, reduced motion and WebGL context loss. The flights check follows each in-scene object, including the second trip after the cat and the kids have left. It checks touch, keyboard, reduced motion and browsers without View Transitions or a spare WebGL context. The benchmark times the whole trip, including both camera moves. Its swap column only covers the interval between them.

```sh
export NODE_PATH="$tools_dir/node_modules"
site=http://localhost:8771
node scripts/check-voyages.cjs "$site"
node scripts/check-flights.cjs "$site"
for route in lake tour reverse paths river; do
  node scripts/bench-crossings.cjs "$site" "$route" desktop || break
  node scripts/bench-crossings.cjs "$site" "$route" phone || break
  node scripts/check-transitions.cjs "$site" desktop "$route" || break
done
node scripts/check-transitions.cjs "$site" desktop direct
for route in lake tour reverse direct paths river; do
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
| Lake       | The flower stays visible while the new room loads. Check both directions, Escape, direct links and the project arrows.                                                  |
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

In a local Chrome comparison against `a6b4e31`, each build made 49 trips at 1440 × 900 and 49 with touch emulation at 390 × 844. Both used a device pixel ratio of 1.5. The median trip fell from 1,128 to 657 ms. Trips with a frame gap longer than 50 ms fell from 18 to 2. Both remaining gaps were on entry to the mill. The median browser callback rate was 59 Hz in both runs. Treat these numbers as a local comparison. Phone emulation uses the desktop GPU.

Inside each story compare browser callbacks with frames containing WebGL draws. A stationary scene or CSS scroll may need zero draws. A moving 3D camera should follow the display until it settles. Idle loops, partial animations and audio startup can have different timings. The three story benchmarks accept a final file path for raw measurements.

## Playing through the scenes

Start a local production build and use a separate terminal for the checks. Each script starts Chrome in a fresh browser context. Use the Playwright installation above. The scripts share their setup in `scripts/lib/browser.cjs`: the site URL from the first argument (default `http://localhost:8771`), headless system Chrome (set `HEADED=1` to watch), the desktop and 390 × 844 phone contexts, and a list of every three.js scene on the page.

```sh
export NODE_PATH="$tools_dir/node_modules"
site=http://localhost:8771
node --test tests/*.test.mjs
node scripts/check-search.mjs
for scene in controls lake worlds paths waterfront workshop miniatures port-town epam sets carving water-garden; do
  node "scripts/check-$scene.cjs" "$site" || break
done
for scene in flowers revisits readers prints recovery conveyors kickoff; do
  node "scripts/check-$scene.cjs" "$site" || break
done
```

The controls check swipes across the water and slides along the project marks with mouse and touch. A quick phone swipe moves one stop. The strip lets you cross multiple projects and lift your finger to stay on a preview. The check also follows focus into and out of full screen.

The lake check reads the ripple uniforms sent to WebGL and checks the separate saves for the cube and Water garden with mouse and touch. The worlds check covers direct links before JavaScript, keyboard navigation, browser history and the trip home. The paths check orders a new rug, follows it through the worlds, retraces the route, checks the shortcuts across the bay, and goes by river with JavaScript disabled. The other checks in the first loop play through the individual stories. Run the performance scripts separately so the other Chrome instances do not compete for frames.

The second loop covers the edges between the stories:

| Check     | What it guards                                                                                                                                    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| flowers   | The project marks and lotus flowers on the lake: entering every project from its flower, the launch and reveal steps, and the waterline bob.      |
| revisits  | Visiting each project twice from the lake releases its room, measured with forced garbage collection, on desktop and phone.                       |
| readers   | The CV, its print layout and save button, returning from the CV and credits to the same scroll position, the 404 page, at 1440, 390 and 320 wide. |
| prints    | With WebGL unavailable, every project falls back to its illustration, navigation still works, and the scenes come back once the GPU does.         |
| recovery  | Retry after a failed model download, slow or failed visits, WebGL context loss in idle scenes, progressive EPAM lens tiles and return focus.      |
| conveyors | Kontur from registration through all six conveyors, the orbit and replay, by keyboard with reduced motion and by touch.                           |
| kickoff   | Sperasoft from the art and captain through the ramp, catch, chute, kickoff and goal, then the pause and the physics settling at rest.             |

In Quantori, assemble the paper after binding all three fragments. Selecting a piece leaves the frame blank. A wrong drag should return the piece to the tray. Try a tap on a piece followed by a tap in the frame. With a keyboard, pick up a piece with Enter or Space, use the arrows to choose a position, then confirm with Enter or Space. Escape cancels the choice. Only a matching piece should stay in the frame.

## Small discoveries

Let each page sit for a moment, then try these actions with a mouse and a finger. Repeat with reduced motion. Watch for an answer in the scene and check the game state afterwards.

| Scene        | Where to look                                              | What should happen                                                                                                                                                             |
| ------------ | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Lake         | Tap open water near the front of the rock.                 | A koi jumps toward the middle and makes two splashes. A passing wave lights the carving on the exposed bank. A landing cannot start another jump.                              |
| Glite        | Greet either friend. Change desert to dessert.             | The other friend responds a beat later. The tutor picks up a strawberry and both follow it until the learner catches it. Tapping the cake still takes you back.                |
| Quantori     | Wait at the dial, then tap the pig.                        | The pig comes around the instrument and sniffs, leaving your dial unchanged. It returns to the researchers after the third round.                                              |
| Yandex       | Watch the books, pet the cat twice, then call a candidate. | The cat breathes, looks up and stretches. Purring only follows a deliberate touch. Check the remaining interview budget. The office stops redrawing in 3D once the file opens. |
| AKTS         | Choose different yarn. Tap the mill.                       | A shuttle crosses the new pattern. The worker tugs the cord and two steam rings rise. No carpet gets ordered until you submit.                                                 |
| MarketData   | Tap the lighthouse, then a passing tug.                    | The other end answers twice. A tug can answer without changing chapters. Dragging still orbits.                                                                                |
| EPAM         | Enter the kingdom and visit the villages.                  | This is the reference for the other scenes. The townspeople, animals and signals have their own rhythms.                                                                       |
| Sperasoft    | At the pitch, tap a spectator in either stand.             | A wave reaches the opposite stand and one fan is late. Play can still start from blue.                                                                                         |
| Kontur       | Watch the rabbit's ears. Tap the rabbit or the tomato.     | The rabbit hops out to fetch the tomato and takes it back to the orchard. The business stays unregistered.                                                                     |
| Lumiprobe    | Disturb the moth on the shade, then tap again.             | The moth flutters through the light and changes perches. No puzzle move is spent.                                                                                              |
| Water garden | Make one cut. Watch the top of the slab and the gold sill. | The redstart changes perches and a few flakes bounce and settle. Tap the bird again without carving.                                                                           |
| Thanks       | Hover or focus a link in each section.                     | The engraved birds, die, lens and pen each move once.                                                                                                                          |

## Idle motion

Leave the controls alone for a few seconds, then play. Compare the same view on a phone and with reduced motion enabled.

| Scene        | What to watch                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------------- |
| Lake         | Tap near a lotus. The petals tip as the wave reaches them. The flame rises with the flower and stays upright. |
| Glite        | Steam curls from the red teapot’s spout and the cup below. Follow both through the café reveal.               |
| Quantori     | Watch the mug and the lab lights while the dial waits for input.                                              |
| Yandex       | Coffee cools through the interviews. By the fourth candidate, only dust moves in the lamplight.               |
| AKTS         | The needle draws the loose thread, the hem lifts and steam rises past the lamp.                               |
| MarketData   | A dockhand signals before the crane takes the weight. Advance the story while the load settles.               |
| EPAM         | Watch the focus knob and dial marks. The slide should stay put.                                               |
| Sperasoft    | The little moon passes behind its planet. The football waits for kickoff.                                     |
| Kontur       | A gust catches the letter. Stamping takes it inside and lowers the flag. The train’s rods follow the wheels.  |
| Lumiprobe    | The electron traces the laptop’s oval. Watch the bubbles and dust once the puzzle opens.                      |
| Water garden | The bird breathes and blinks between cuts. Light catches the chisel.                                          |

In Kontur, open the inspector while the train is moving. The model keeps turning while the factory rests. Close the inspector and check that the train continues where it stopped. Compare `drawHz` with `rafHz` in the port benchmark during the opening, stamp and inspection. A steady browser callback rate can hide gaps in the actual animation.

Run these checks after the ordinary playthroughs. An optional second argument to each script selects a folder for captures. Run timing checks separately.

```sh
for scene in life life-miniatures life-port life-sets idle-miniatures idle-port idle-sets idle-kontur; do
  node "scripts/check-$scene.cjs" "$site" || break
done
```

## Image edit prompt

Edit this existing panoramic sunset lake painting with a very light touch. Preserve the composition and colors almost exactly. Keep the huge low golden sun to the right of center, deep plum shadows across the left, the warm orange light, the painterly brushwork, the layered misty mountains, the waterline and long sunset reflections, and the same amount of open dark water in the foreground. Only soften the specific cultural cues. Remove all architecture including the pagoda on the right shore, replace it with a beautiful natural forested headland of dark evergreen firs, a few scattered tiny golden lights deep in the foliage and delicate corresponding glints on the lake. No buildings. Change the red Japanese maple leaves on the top right overhanging branch to smaller oval golden amber and russet autumn leaves, fewer and more delicate, slightly sparser but keep the tree canopy as framing. Replace the three cranes with tiny distant silhouettes of ordinary birds in flight. Keep the original painting's intimate atmosphere and fine detail, avoid changing anything else. Same 2:1 wide format. No text or new subjects.
