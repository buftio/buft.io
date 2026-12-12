# Lake at sunset

The built-in image generation tool edited the original lake painting. The result is stored as `public/valley.webp` at WebP quality 83. Three.js draws the original seated traveler and rock, the reeds, the drifting leaves and each glowing flower.

The water shader in `src/components/three/valley.tsx` intersects the camera's sightline with the lake at the same height as the flower and rock reflections. Taps intersect that plane too, so a ripple stays where it started as the camera circles the rock.

The two garden posters are captures of the live homepage scene with reduced motion on, the text and controls hidden and the shading layer off. The desktop capture is resized from 1840 × 920 to 1560 × 780 and the portrait capture is 720 × 1050. The home share card is the full page at 1200 × 630.

Each lotus has its own flame. The flowers share three draw calls across the garden, one each for petals, fire and reflections. The fire shader varies the sway by flower and stops advancing when reduced motion is enabled. The leaves move in a vertex shader. The traveler retains the original movement, with 49 constant animation channels baked into the skeleton's resting pose.

## Measuring the home page

With desktop Chrome installed and the production Worker running on port 8771, run the following from the repository root. Playwright is only needed for this measurement.

```sh
tools_dir=$(mktemp -d)
npm install --prefix "$tools_dir" playwright@1.64.1
NODE_PATH="$tools_dir/node_modules" node scripts/bench-garden.cjs
```

The benchmark runs three cold loads at 1440 × 900 with a 1.5 device pixel ratio, 10 Mbit/s download, 60 ms latency and 4× CPU throttling. It records the largest contentful paint and the moment the traveler first renders. Then it measures six project jumps over 3.2 seconds. Resource size excludes the HTML document. Draw calls and triangles measure geometry submitted to WebGL. GPU time varies by device.

On the local production Worker, median heading paint fell from 656 ms to 256 ms and the first rendered traveler from 1,950 ms to 1,412 ms compared with `a89b938`. Home resources fell from 1,402 KiB to 1,016 KiB. Draw calls fell from 44 to 11 per frame. Camera motion stayed at 60 fps at the same canvas size.

## Image edit prompt

Edit this existing panoramic sunset lake painting with a very light touch. Preserve the composition and colors almost exactly. Keep the huge low golden sun to the right of center, deep plum shadows across the left, the warm orange light, the painterly brushwork, the layered misty mountains, the waterline and long sunset reflections, and the same amount of open dark water in the foreground. Only soften the specific cultural cues. Remove all architecture including the pagoda on the right shore, replace it with a beautiful natural forested headland of dark evergreen firs, a few scattered tiny golden lights deep in the foliage and delicate corresponding glints on the lake. No buildings. Change the red Japanese maple leaves on the top right overhanging branch to smaller oval golden amber and russet autumn leaves, fewer and more delicate, slightly sparser but keep the tree canopy as framing. Replace the three cranes with tiny distant silhouettes of ordinary birds in flight. Keep the original painting's intimate atmosphere and fine detail, avoid changing anything else. Same 2:1 wide format. No text or new subjects.
