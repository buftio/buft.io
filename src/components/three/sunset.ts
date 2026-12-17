import { Vector4, type MeshStandardMaterial } from 'three'

export const lakeSky = () => ({
  moon: { value: 0 },
  sun: { value: new Vector4(0, 0, 0, 0) },
  crop: { value: new Vector4() },
  shore: { value: 0 },
  discHeight: { value: 0 },
  daylight: { value: 1 },
  time: { value: 0 },
})

export type LakeSky = ReturnType<typeof lakeSky>

// The sky painting, lanterns and lens share one crop. xy is its size in
// painting coordinates and zw is the lower left corner before shore lift.
export function frameSky(sky: LakeSky, aspect: number, drift: number) {
  const width = Math.min(0.992, Math.max(0.17, aspect * 0.5))
  const height = Math.min(1, 2 / aspect)
  const shore = sky.shore.value
  const x =
    0.657 - (shore ? 0.54 : 0.66) * width + drift * Math.min(0.42, 1 - width)
  const y = 0.69 * (1 - height)
  sky.crop.value.set(width, height, x, y)
  const center = 0.6825 + sky.discHeight.value
  const rise = Math.min(shore, (center * 0.36) / 0.64)
  sky.sun.value.set(
    (0.6574 - x) / width,
    (center + rise - y) / height,
    0.128 / height,
    sky.daylight.value,
  )
}

export function backlight(
  material: MeshStandardMaterial,
  sky: LakeSky,
  stone = false,
) {
  material.customProgramCacheKey = () => (stone ? 'granite' : 'mantle')
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sky)
    if (stone)
      shader.vertexShader =
        'varying vec3 mineral;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n mineral = position;',
        )
    shader.fragmentShader = `
      ${stone ? 'varying vec3 mineral;' : ''}
      uniform float daylight;
      uniform float moon;
      ${shader.fragmentShader}
    `.replace(
      '#include <opaque_fragment>',
      `
      vec3 view = normalize(vViewPosition);
      float grazing = 1. - clamp(dot(view,normal), 0., 1.);
      float up = .55 + .45*normal.y;
      vec3 light = mix(vec3(1.,.41,.094),vec3(.27,.51,1.),moon);
      float edge = grazing*grazing * (.3 + .7*daylight);
      ${
        stone
          ? `
        vec2 slab = vec2(mineral.x+.65*mineral.z,mineral.y+.13*mineral.x);
        vec3 fleck = texture2D(map, fract(slab*vec2(1.6,2.9))).rgb;
        float vein = sin(174.*slab.y+4.*sin(21.*slab.x+7.*slab.y)+fleck.g*11.);
        float quartz = smoothstep(.77,1.,vein);
        float grain = fract(52.982*fract(dot(floor(slab*450.),vec2(.06711,.00584))));
        outgoingLight *= .70+.25*grain+fleck.g*1.5;
        outgoingLight += vec3(.008,.007,.009)*quartz*grain;
        float stoneLight = dot(diffuseColor.rgb,vec3(.3,.5,.2));
        outgoingLight += stoneLight * (vec3(.15,.18,.32) + .31*up*light);
        outgoingLight += light * edge * (.042 + .37*stoneLight) * up;
      `
          : `
        float thread = smoothstep(.012,.32,diffuseColor.r);
        outgoingLight *= vec3(.85,.89,1.);
        outgoingLight += light*edge*(.58+thread*1.37)*up;
        outgoingLight += light*.084*pow(grazing,5.)*daylight;
        outgoingLight += vec3(.02,.025,.044)*thread*(1.-up);
      `
      }
      #include <opaque_fragment>
      `,
    )
  }
}

// In the painting's coordinate system, the tree line is at .457.
export const atmosphere = `
  vec3 veil(vec3 color, vec2 uv) {
    vec2 sun = (uv - vec2(.6574,.6825)) * vec2(2.,1.);
    vec3 tint = mix(vec3(1.,.58,.205),vec3(.33,.61,1.),moon);
    if (uv.y > .426) {
      float radius = length(sun - vec2(0.,discHeight));
      float sky = smoothstep(.46,.68,uv.y);
      float halo = 1. - smoothstep(.066,.373,radius);
      color += tint * halo * daylight * (.028+.143*sky);
      if (uv.y < .54) {
        float wind = time*.005;
        float x = sun.x;
        float y = uv.y - .462;
        float vapor = .62+.19*sin(x*27.+wind*6.)+.14*sin(53.*x-112.*y+wind*12.);
        float fold = .009*sin(18.*x+wind*7.)+.005*sin(37.*x-wind*11.);
        float mist = 1.-smoothstep(.0,.044,abs(y-fold));
        color = mix(color, tint, .24*mist*vapor);
      }
    }
    return color;
  }

  // Project the two tiers of rock.glb into the water as soft ellipsoids.
  float stoneMask(vec3 ray, vec3 center, vec3 radii, float blur) {
    vec3 v = ray / radii;
    vec3 c = center / radii;
    vec3 miss = c - v * max(0.,dot(c,v)/dot(v,v));
    return 1.-smoothstep(.85-blur,1.+blur,length(miss));
  }

  vec3 reflectedLight(vec3 color, vec2 uv, vec3 surface, float wave, vec2 tilt) {
    vec2 eye = normalize(cameraPosition.xz - vec2(.1,-1.9));
    vec2 fromRock = surface.xz - vec2(.1,-1.9);
    vec2 across = vec2(eye.y,-eye.x);
    float depth = dot(eye,fromRock);
    float side = dot(across,fromRock);
    float swell = sin(depth*28.+time*1.94+wave+side);
    float chop = .12*wave + .09*swell;
    float path = 1.-smoothstep(.0,.128,abs(uv.x-.657+chop*.025));
    float flash = smoothstep(1.46,2.23,wave+swell);
    vec3 sky = mix(vec3(1.,.68,.34),vec3(.49,.74,1.), moon);
    color += flash * sky * path * (.14+.54*daylight);
    float cut=sin(depth*54.-time*1.71+sin(side*4.+swell)+wave);
    float facets=smoothstep(.55,1.,swell)*smoothstep(.18,.86,wave)*smoothstep(.63,.99,cut);
    float sparkle=facets*path*(.24+.71*daylight);
    color+=sky*sparkle;
    if (depth > -3. && depth < 8.5 && abs(side) < 4.) {
      vec3 ray = normalize((surface-cameraPosition)*vec3(1.,-1.,1.));
      ray.xz += across*(.045*wave+.036*swell+.12*tilt.x);
      ray.y += .32*chop+.045*cut+.15*tilt.y;
      float fade = smoothstep(1.2,8.5,depth);
      float blur = .08+.32*fade;
      vec3 base = vec3(-fromRock.x,.46,-fromRock.y);
      float lower = stoneMask(ray,base,vec3(1.96,1.12,1.99),blur);
      float upper = stoneMask(ray,base+vec3(.28,1.04,.88),vec3(1.58,.9,1.36),blur);
      float ink = max(lower,upper*.86)*(1.-fade);
      color = mix(color, vec3(.063,.035,.078),ink*(.83-.074*swell-.036*wave));
      color += (flash*.21+sparkle*.45) * sky * ink;
    }
    return color;
  }
`
