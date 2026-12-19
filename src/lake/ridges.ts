import { DataTexture, LinearFilter } from 'three'

// Three skylines traced on a 1450 × 725 proof of the painting. One texel per
// column keeps the masks in painting space for every crop and its reflection.
const profiles = [
  [
    0, 76, 90, 29, 167, 68, 243, 106, 305, 76, 416, 31, 455, 101, 517, 89, 550,
    157, 578, 177, 625, 161, 692, 209, 744, 218, 807, 279, 870, 264, 953, 301,
    1032, 274, 1101, 281, 1168, 240, 1218, 221, 1261, 201, 1304, 227, 1450, 183,
  ],
  [
    0, 112, 136, 99, 210, 177, 298, 200, 380, 218, 460, 181, 518, 198, 613, 277,
    676, 254, 739, 292, 796, 283, 853, 324, 926, 338, 1016, 304, 1111, 294,
    1174, 265, 1269, 250, 1450, 210,
  ],
  [
    0, 163, 120, 134, 280, 222, 405, 288, 573, 345, 659, 303, 710, 303, 781,
    365, 866, 370, 910, 394, 944, 378, 1026, 329, 1040, 309, 1092, 332, 1188,
    288, 1256, 250, 1345, 292, 1389, 277, 1450, 337,
  ],
]

function trace() {
  const pixels = new Uint8Array(1450 * 4)
  profiles.forEach((line, channel) => {
    for (let i = 2; i < line.length; i += 2) {
      const left = line[i - 2],
        right = line[i]
      for (let x = left; x < right; x++) {
        const y =
          line[i - 1] +
          ((line[i + 1] - line[i - 1]) * (x - left)) / (right - left)
        pixels[4 * x + channel] = Math.round((1 - y / 725) * 255)
      }
    }
  })
  const texture = new DataTexture(pixels, 1450, 1)
  texture.magFilter = texture.minFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}

export const ridges = trace()

export const landscapeLayers = `
  uniform sampler2D ridges;
  vec3 rise(vec2 uv, vec3 painted) {
    vec3 crest = texture2D(ridges,vec2(uv.x,.5)).rgb;
    vec2 d = (uv-vec2(.6574,.6825))*vec2(2.,1.);
    float r = length(d);
    float radius = .128 * mix(seed,1.,1.-pow(max(0.,1.-dawn*3.1),2.));
    float disc = 1.-smoothstep(radius-.0015,radius+.0015,r);
    float distance = min(1.,abs(d.x));
    vec3 air = mix(vec3(.171,.144,.244),vec3(.777,.307,.191),exp(-r*5.7));
    air += vec3(.33,.124,.076)*exp(-abs(uv.y-.457)*16.-distance*3.);
    air = mix(air,vec3(1.,.76,.42)+d.y*vec3(0.,1.45,1.16),disc);
    float sky = smoothstep(crest.x-.035,crest.x+.065,uv.y);
    // Continue the cloud colours down into the space behind the peaks.
    vec3 cloud = textureLod(painting,vec2(uv.x,uv.y+.065),6.).rgb;
    air = mix(air,cloud,smoothstep(.03,.24,dawn)*.72*(1.-disc));
    vec3 scene = mix(air,painted,sky*smoothstep(.14,.33,dawn));
    // The ridges rise out of the mist, each hiding the foot of the last.
    for(int i=0;i<3;i++){
      float start = float(i)*.076 - .084 + .024*distance;
      float lift = 1.-smoothstep(start,start+.33,dawn);
      float y = uv.y + vec3(.53,.43,.34)[i]*lift;
      if(y > crest[i]+.034) continue;
      vec3 rock = textureLod(painting,vec2(uv.x,y),0.).rgb;
      float edge = crest[i] + .004*(.5-rock.g);
      float face = 1.-smoothstep(edge-.008,edge+.012,y);
      scene = mix(scene,mix(rock,air,lift*.51),face);
    }
    return mix(scene,painted,smoothstep(.39,.52,dawn));
  }

  float breakingWave(vec2 p, vec2 wind, float t) {
    float r = length((p-vec2(.15,-1.91))*vec2(1.,1.07));
    float ring = r-1.45-5.6*t+.085*wind.x;
    float lip = exp(-abs(ring)*8.)+.56*exp(-abs(ring+.45)*13.);
    return lip * (1.+.69*wind.y) * smoothstep(.0,.1,t)*(1.-smoothstep(.31,.79,t));
  }
`
