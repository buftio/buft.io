# Someone Always Blinks on film

The director is a local entry point. Run it from the repository root. The script bundles the stage, opens an isolated Chrome page and serves the bundle and local assets through Playwright request interception. The visitor app has no director route, query parameter, capture hook or trailer download.

Use Node 26, `pnpm install --frozen-lockfile`, Chrome with WebGL 2, and FFmpeg with libx264, AAC, the ebur128 filter and ffprobe. Allow about 25 GB outside the repository for both cuts. Keep the same browser, graphics driver and fonts when comparing individual pixels. The title uses the site's Fraunces and Manrope alongside Georgia. The three questions use Fraunces. Their timing lives in [cards.ts](../src/toys/multiverse/director/cards.ts).

## The eye on the start screen

The title uses the same shader as the `eye` and `nine` takes. It lives in `src/toys/multiverse/stage/iris.tsx`. The live version applies the exposure curve in a single pass. The director still does its own compositing.

Frame 36 of `eye` supplies the first paint while the game loads. `src/cameos/eye/plate.css` embeds a small WebP. `public/stills/multiverse/wake.avif` supplies the detail. To refresh them, render `eye` with the production settings and `--frames 36`, then use Sharp on `plates/eye/0036.png`. For the AVIF, resize to 1440 pixels wide and encode at quality 59, effort 6. For the CSS background, resize the original frame to 112 pixels wide, encode as WebP at quality 55 and base64 encode the result. If the camera changes, match the upper and lower arcs in `src/cameos/eye/lid.ts` to the new frame.

The eye opens in stages as the game hydrates, the renderer starts and the first frame draws. The player can start on that frame. The lid closes over the flame when the player starts, just before the first point of light in the film. With WebGL unavailable, the same eye leads into the illustrated game. Set `SHORE_SHOTS` to a directory when running `node scripts/check-other-shore.cjs "$site"` to keep the screenshots.

## Rehearse a shot

```sh
out="$(mktemp -d)"
node scripts/direct-multiverse.mjs review "$out" kick bell --frames '0%,55%,100%' --width 960
node scripts/direct-multiverse.mjs review "$out" tracks --square --frames '0,9,74,141,226' --width 720
```

The JPEGs and a list of visible scene objects with their world bounds land in `review/<id>/`. Frame numbers are local to that shot and start at zero. Use `--png` to compare pixels. Review defaults to one shutter sample. Production averages three, or five inside the loom.

The shot names, chapter numbers and edit boundaries live in [edit.ts](../src/toys/multiverse/director/edit.ts). [sets.tsx](../src/toys/multiverse/director/sets.tsx) connects each shot to the set and its camera. Each take gets a fresh game state and a fixed-step clock. The studio renders frame zero to initialize the materials, then advances every intervening step even when you request a sparse list of frames. A single frame can be checked against a sequence with `cmp` on the two PNGs. Use the same width and number of shutter samples for both runs. Camera time, game time and event time are separate.

Pass `--notes path/to/notes.json` to override a shot. For example, save this as a JSON file to shoot the ordinary harbour with the traveller and a guest, and run `review "$out" beacon --notes path/to/notes.json` with the same script.

```json
{
  "beacon": {
    "game": true,
    "state": {
      "save": { "chapter": 4, "flame": true },
      "view": { "mode": "play" },
      "offset": 7,
      "speed": 0.4,
      "preRoll": 4
    },
    "hero": { "at": [1, 0, 0], "facing": 1.87, "stride": 0.712 },
    "guest": { "at": [-1, 0, 0], "facing": -1.84 },
    "keys": [
      {
        "frame": 0,
        "from": [-3.9, 2, 7],
        "to": [0, 1.051, 0],
        "fov": 36,
        "focus": 8,
        "iris": 19,
        "roll": 0.03
      },
      {
        "frame": 33,
        "from": [2.5, 1.23, 5.7],
        "to": [0, 1.15, 0],
        "fov": 29,
        "focus": 6,
        "iris": 12,
        "roll": -0.08
      }
    ]
  }
}
```

Use `game` for the playable set. Omit it for the staged shot. Supply `camera` with one lens instead of `keys` for a lock. Positions and focus distance use scene units, field of view uses vertical degrees and roll and facing use radians. A larger iris blurs more. Set `dark` for the low blue lighting rig, or `state.time` to hold the game beat. The full note shape is in [take.ts](../src/toys/multiverse/director/take.ts). Each staged shot places its own practical lights, poses and effects against that clock.

## Render both cuts

```sh
node scripts/finish-multiverse.mjs prepare "$out"
node scripts/direct-multiverse.mjs render "$out" --resume
node scripts/direct-multiverse.mjs render "$out" --square --resume
node scripts/direct-multiverse.mjs art "$out"
for cut in main x; do
  for step in picture score master stills; do
    node scripts/finish-multiverse.mjs "$step" "$out" "$cut" || exit 1
  done
done
```

The main film runs 90 seconds at 1920 × 1080. The 1080 × 1080 edit starts nine frames before the first footstep, then follows the same 60 fps cuts for 24.15 seconds. The director shoots the square view with its own camera. Its images live in `review-square/` and `plates-square/`. The tracks start in motion, the camera follows the shuttle and the moth, and the lake shot pulls back far enough to show all nine lights.

Only `prepare` needs a network connection. It caches individual CC0 instrument samples from [Versilian Studios Chamber Orchestra 2 Community Edition](https://versilian-studios.com/vsco-community/) at a pinned [source revision](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e). The score, synthesis, sound effects and spatial mix are in [scripts/director](../scripts/director). The score borrows the game's bell partials, rustle filter, trill and detuning. It generates stereo at 48 kHz, exactly 800 samples per picture frame. The cue list and floating-point mix are in `work/`. Both edits use the same performance. The square mix takes the last 1,159,200 samples per channel from the full rendering and offsets the cue numbers by the same amount. The mastering pass measures the decoded AAC and rejects incorrect durations, format, loudness, peak or nonzero samples in a silent interval.

The deliverables are `main.mp4`, `x.mp4`, 24-bit stereo WAVs, contact sheets, measurement reports and full-resolution PNGs under `stills/`. Each still comes from the encoded film. Its manifest records the film frame, source plate and time in minutes, seconds and frames.

## Replace the last blink and title

In the opening the harp leaves out F. The drums wait for Dawnhold. The snuff at 64 seconds is the only full stop before the footsteps and the first F on the stadium bell. The orchestra releases as the camera reaches the eye. A horn and violin ring into the room while an inhale builds over 40 black frames. The D major chord lands at frame 5,092. The title stays clear for 188 frames before the final blink. The timings live in `mainTitle` in [edit.ts](../src/toys/multiverse/director/edit.ts). The noise seeds in [resolution.mjs](../scripts/director/resolution.mjs) keep the drum, fire and ember sounds repeatable across edits.

A full encode can change frames or audio outside the edit. To retain the approved landscape master on both sides of the new insert, keep it in a separate folder. Start with a copy of its source plates, artwork and instrument cache. Rebuild the eye, artwork and score, then replace only the affected sections.

```sh
node scripts/direct-multiverse.mjs render "$out" nine
node scripts/direct-multiverse.mjs art "$out"
node scripts/finish-multiverse.mjs score "$out" main
node scripts/finish-multiverse.mjs retitle "$out" main "$previous/main.mp4"
node scripts/finish-multiverse.mjs stills "$out" main
```

The reference needs matching H.264 settings and keyframes on both sides of the edit. [splice.mjs](../scripts/director/splice.mjs) finds the last keyframe before or on the eye and the next one from the play invitation onward. It joins the new AAC at complete packets at 82.240 and 87.936 seconds, leaving time for the decoder overlap. The mastering pass checks that decoded audio before 82 s and from 88 s matches the reference exactly. For the square edit, use the full render commands above.

## Revise a take

Rerender the named shots without `--resume` after changing their set, lens or effects. Resume fills missing plates. Some takes continue a few frames past the cut. These extra frames, called handles, keep the outgoing subject moving through each optical transition. [joins.ts](../src/toys/multiverse/director/joins.ts) sets their lengths and the type of transition. Re-render the outgoing take as well if you extend the overlap. Rerun `art` after changing type or eyelids. Use `node scripts/finish-multiverse.mjs proof "$out" main 1101 1144` to check specific finished frames before encoding. Rerun `picture` after visual changes, `score` after music changes, then `master` and `stills` for each affected cut.
