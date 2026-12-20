# Someone Always Blinks on film

The director is a local entry point. Run it from the repository root. The script bundles the stage, opens an isolated Chrome page and serves the bundle and local assets through Playwright request interception. The visitor app has no director route, query parameter, capture hook or trailer download.

Use Node 26, `npm ci`, Chrome with WebGL 2, and FFmpeg with libx264, AAC, the ebur128 filter and ffprobe. Allow about 22 GB outside the repository for both cuts. Keep the same browser, graphics driver and fonts when comparing individual pixels. The title uses the site's Fraunces and Manrope alongside Georgia. The three questions use Fraunces. Their timing lives in [cards.ts](../src/toys/multiverse/director/cards.ts).

## Rehearse a shot

```sh
out="$(mktemp -d)"
node scripts/direct-multiverse.mjs review "$out" kick bell --frames '0%,55%,100%' --width 960
```

The JPEGs and a list of visible scene objects with their world bounds land in `review/<id>/`. Frame numbers are local to that shot and start at zero. Use `--png` to compare pixels. Review defaults to one shutter sample. Production averages three, or five inside the loom.

The shot names, chapter numbers, edit boundaries and square pickups live in [edit.ts](../src/toys/multiverse/director/edit.ts). [sets.tsx](../src/toys/multiverse/director/sets.tsx) connects each shot to the set and its camera. Each take gets a fresh game state and a fixed-step clock. The studio renders frame zero to initialize the materials, then advances every intervening step even when you request a sparse list of frames. A single frame can be checked against a sequence with `cmp` on the two PNGs. Use the same width and number of shutter samples for both runs. Camera time, game time and event time are separate.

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
node scripts/direct-multiverse.mjs art "$out"
for cut in main x; do
  for step in picture score master stills; do
    node scripts/finish-multiverse.mjs "$step" "$out" "$cut" || exit 1
  done
done
```

Only `prepare` needs a network connection. It caches individual CC0 instrument samples from [Versilian Studios Chamber Orchestra 2 Community Edition](https://versilian-studios.com/vsco-community/) at a pinned [source revision](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e). The score, synthesis, sound effects and spatial mix are in [scripts/director](../scripts/director). The score borrows the game's bell partials, rustle filter, trill and detuning. It generates stereo at 48 kHz, exactly 800 samples per picture frame. The cue list and floating-point mix are in `work/`. The mastering pass measures the decoded AAC and rejects incorrect durations, format, loudness, peak or nonzero samples in a silent interval.

The deliverables are `main.mp4`, `x.mp4`, 24-bit stereo WAVs, contact sheets, measurement reports and full-resolution PNGs under `stills/`. Each still comes from the encoded film. Its manifest records the film frame, source plate and time in minutes, seconds and frames.

## Keep the approved ending

The revised edit gives the first 64 seconds one continuous score. The opening harp leaves out F. The first percussion waits until Dawnhold. The snuff at 64 seconds is the only break before the footsteps and the F on the bell. The mix keeps a fixed trim so that changing the introduction leaves the ending at the same level. `finale()` restores the random seed and instrument variations of the approved take. The mastering report measures each movement separately, checks that loudness rises to the bell and rejects an extra silence.

A fresh encode can still change the compressed sound and picture. For a revision where the ending has to match an existing film exactly, give the mastering command a fourth argument pointing to a separate copy of that approved film.

```sh
node scripts/finish-multiverse.mjs master "$out" main "$previous/main.mp4"
node scripts/finish-multiverse.mjs master "$out" x "$previous/x.mp4"
```

Both sources need matching H.264 settings and a keyframe on the same shot. The landscape cut copies the original picture from the keyframe at 62.5 s, while Pip is on the rim. The sound joins at 64 s. The square cut copies picture from 14 s and audio from a complete AAC packet inside the pause at 14.08 s. The command checks the decoded audio against the reference from the start of the snuff. Run `stills` again after mastering.

## Revise a take

Rerender the named shots without `--resume` after changing their set, lens or effects. Resume fills missing plates. Some takes continue a few frames past the cut. These extra frames, called handles, keep the outgoing subject moving through each optical transition. [joins.ts](../src/toys/multiverse/director/joins.ts) sets their lengths and the type of transition. Re-render the outgoing take as well if you extend the overlap. Rerun `art` after changing type or eyelids. Use `node scripts/finish-multiverse.mjs proof "$out" main 1101 1144` to check specific finished frames before encoding. Rerun `picture` after visual changes, `score` after music changes, then `master` and `stills` for each affected cut.
