# Lake at sunset

The built-in image generation tool edited the original lake painting. The result is stored as `public/valley.webp` at WebP quality 83. Three.js draws the original seated traveler and rock, the reeds, the drifting leaves and each glowing flower.

The water shader in `src/components/three/valley.tsx` intersects the camera's sightline with the lake at the same height as the flower and rock reflections. Taps intersect that plane too, so a ripple stays where it started as the camera circles the rock.

The two garden posters are captures of the live homepage scene with reduced motion on, the text and controls hidden and the shading layer off. The desktop capture is 1840 × 920 and the portrait capture is 720 × 1050. The home share card is the full page at 1200 × 630.

## Image edit prompt

Edit this existing panoramic sunset lake painting with a very light touch. Preserve the composition and colors almost exactly. Keep the huge low golden sun to the right of center, deep plum shadows across the left, the warm orange light, the painterly brushwork, the layered misty mountains, the waterline and long sunset reflections, and the same amount of open dark water in the foreground. Only soften the specific cultural cues. Remove all architecture including the pagoda on the right shore, replace it with a beautiful natural forested headland of dark evergreen firs, a few scattered tiny golden lights deep in the foliage and delicate corresponding glints on the lake. No buildings. Change the red Japanese maple leaves on the top right overhanging branch to smaller oval golden amber and russet autumn leaves, fewer and more delicate, slightly sparser but keep the tree canopy as framing. Replace the three cranes with tiny distant silhouettes of ordinary birds in flight. Keep the original painting's intimate atmosphere and fine detail, avoid changing anything else. Same 2:1 wide format. No text or new subjects.
