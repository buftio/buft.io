import { waterLevel } from '../lib/projects.ts'
import { Vector4, type MeshStandardMaterial, type Texture } from 'three'

export const lakeSky = () => ({
  painting: { value: null as Texture | null },
  dawn: { value: 0 },
  discScale: { value: 1 },
  arrival: { value: 0 },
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
    shader.vertexShader =
      'uniform float arrival; uniform vec4 sun; varying float elevation; varying vec3 plate;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
        #include <project_vertex>
        elevation = (modelMatrix * vec4(transformed,1.)).y;
        ${
          stone
            ? ''
            : `
        if (arrival < .73) {
          float seat = smoothstep(.395,.73,arrival);
          vec2 source = (vec2(sun.x,min(.794,sun.y))*2.-1.)/vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
          vec3 center = (viewMatrix * vec4(.52,1.22,-.07,1.)).xyz;
          mvPosition.xy += (-source*center.z-center.xy)*(1.-seat);
          gl_Position = projectionMatrix*mvPosition;
          plate = gl_Position.xyw;
        }
        `
        }
      `,
      )
    shader.fragmentShader = `
      varying float elevation;
      ${stone ? 'varying vec3 mineral;' : 'varying vec3 plate;'}
      uniform float arrival;
      uniform float dawn;
      uniform float daylight;
      uniform float moon;
      ${
        stone
          ? ''
          : `
      uniform float time;
      uniform float shore;
      uniform float discHeight;
      uniform vec4 crop;
      uniform sampler2D painting;
      ${sunlight}
      `
      }
      ${shader.fragmentShader}
    `.replace(
      '#include <opaque_fragment>',
      `
      ${
        stone
          ? `if (arrival < .45 && elevation < ${waterLevel}) discard;`
          : 'if (arrival < .37) discard;'
      }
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
      if (arrival < 1. || dawn < 1.) {
        float lit = smoothstep(.49,.85,dawn)*smoothstep(.52,1.,arrival);
        outgoingLight *= mix(${stone ? '.24' : '.1'},1.,lit);
        outgoingLight += light * pow(grazing, 5.) * (1.-lit) * up * (.41 + .52*smoothstep(.57,.9,arrival));
      }
      #include <opaque_fragment>
      `,
    )
    // Start with the light behind the figure, including cloud
    // detail. As the glare recedes, the silhouette catches a bright rim.
    if (!stone)
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        #include <dithering_fragment>
        if (arrival < .53) {
          vec2 skyUV = (.5+.5*plate.xy/plate.z)*crop.xy+crop.zw;
          skyUV.y -= min(shore,skyUV.y*.36);
          vec2 offset = (skyUV-vec2(.6574,.6825))*vec2(2.,1.);
          vec3 sunlit = veil(textureLod(painting,skyUV,0.).rgb,skyUV);
          if (dawn < 1.) sunlit = firstLight(sunlit,offset);
          float shadow = smoothstep(.37,.418+.112*grazing*grazing,arrival);
          gl_FragColor.rgb = max(sunlit*(1.-shadow),gl_FragColor.rgb*shadow);
        }
      `,
      )
  }
}

// In the painting's coordinate system, the tree line is at .457.
const sunlight = `
  vec3 firstLight(vec3 color, vec2 d) {
    float radius = length(d);
    float focus = 1.-smoothstep(.117,.212,radius);
    float morning = smoothstep(.04,.38,dawn);
    float lit = smoothstep(.49,.8,dawn - .16*min(1., radius*1.74));
    vec3 shade = mix(vec3(.62,.50,.65),vec3(.625,.47,.51),morning);
    float transmission = smoothstep(.28,.79,dawn);
    color *= mix(shade, vec3(1.), max(focus,lit));
    color *= mix(vec3(1.,.67,.65),vec3(1.),transmission);
    return color + vec3(.055,.029,.008) * sin(lit*3.14159) * (1.-focus);
  }

  vec3 veil(vec3 color, vec2 uv) {
    vec2 sun = (uv - vec2(.6574,.6825)) * vec2(2.,1.);
    vec3 tint = mix(vec3(1.,.58,.205),vec3(.33,.61,1.),moon);
    if (uv.y > .426) {
      float radius = length(sun - vec2(0.,discHeight));
      float sky = smoothstep(.46,.68,uv.y);
      float halo = 1. - smoothstep(.066,.373,radius);
      color += tint * halo * daylight * (.028+.143*sky)*smoothstep(.15,.5,dawn);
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

`

export const atmosphere = `
  ${sunlight}
  // Approximate the rock tiers and seated figure with soft ellipsoids.
  float reflectionMask(vec3 ray, vec3 center, vec3 radii, float blur) {
    vec3 v = ray / radii;
    vec3 c = center / radii;
    vec3 miss = c - v * max(0.,dot(c,v)/dot(v,v));
    return 1.-smoothstep(.85-blur,1.+blur,length(miss));
  }

  vec3 reflectedLight(vec3 color, vec2 uv, vec3 surface, float wave, vec2 tilt, vec2 wind) {
    vec2 eye = normalize(cameraPosition.xz - vec2(.1,-1.9));
    vec2 fromRock = surface.xz - vec2(.1,-1.9);
    vec2 across = vec2(eye.y,-eye.x);
    float depth = dot(eye,fromRock);
    float side = dot(across,fromRock);
    float swell = .17*wave + wind.y + tilt.y;
    float fine = capillary(surface.xz,wind,time);
    float spread = mix(.125, .028 + .29 * max(0.,.457-uv.y), .34);
    float path = 1.-smoothstep(.0,spread,abs(uv.x-.657+.019*wind.x+.004*wave));
    float crest = smoothstep(.28,1.15,swell+.52*fine);
    float flash = crest*path;
    vec3 sky = mix(vec3(1.,.68,.34),vec3(.49,.74,1.), moon);
    float sparkle = smoothstep(.91,1.31,swell+fine*1.58)*(.13+.87*path)*(.32+.68*daylight);
    color += sky * (flash*(.1+.37*daylight)+sparkle);
    color *= 1.+.085*clamp(swell,-1.,1.);

    if (island > 0. && depth > -3. && depth < 8.5 && abs(side) < 4.) {
      vec3 ray = normalize((surface-cameraPosition)*vec3(1.,-1.,1.));
      ray.xz += across*(.022*wave+.109*wind.x+.12*tilt.x);
      ray.y += .122*swell+.04*tilt.y;
      float fade = smoothstep(2.4,8.5,depth);
      float blur = .08+.32*fade;
      vec3 base = vec3(-fromRock.x,.46,-fromRock.y);
      float lower = reflectionMask(ray,base,vec3(1.96,1.12,1.99),blur);
      float upper = reflectionMask(ray,base+vec3(.28,1.04,.88),vec3(1.58,.9,1.36),blur);
      float cloak = reflectionMask(ray,base+vec3(-.12,2.86,1.94),vec3(.72,1.39,.83),blur+.13);
      float ink = max(max(lower,upper*.94),cloak*.78*smoothstep(.53,.8,arrival))*(1.-fade)*smoothstep(.03,.36,arrival);
      color = mix(color, vec3(.063,.035,.078),ink*clamp(.86-.11*swell,.47,.96));
      color += (flash*.11+sparkle*.29) * sky * ink;
    }
    return color;
  }
`
