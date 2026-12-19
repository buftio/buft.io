import { MathUtils } from 'three'

const duration = 3.4

export function advanceSky(progress: number, night: boolean, delta: number) {
  const step = Math.min(0.05, delta) / duration
  return MathUtils.clamp(Number(night), progress - step, progress + step)
}

export function skyPosition(progress: number) {
  const dusk = MathUtils.smoothstep(progress, 0.16, 0.73)
  const height =
    progress < 0.5
      ? MathUtils.lerp(0, -0.25, MathUtils.smoothstep(progress, 0, 0.5))
      : 0.46 * (1 - MathUtils.smoothstep(progress, 0.5, 1))
  const light =
    1 - MathUtils.smoothstep(Math.abs(height), 0.015, height < 0 ? 0.21 : 0.43)
  return { dusk, height, light }
}

// The painting is 2:1. Measure both axes in units of its height.
export const skyMotion = `
  uniform float discHeight;
  uniform float daylight;
  vec3 movingSky(vec2 uv, vec3 color) {
    vec2 p = (uv - vec2(.6574, .6825)) * vec2(2.,1.);
    float gap = abs(discHeight);
    if (uv.y < .46) {
      float reflection = 1. - smoothstep(.01,.31,abs(p.x));
      return color * (1. - .55 * reflection * (1.-daylight));
    }
    if (abs(p.x) > .26 || uv.y < .54) return color;
    vec2 fromDisc = p - vec2(0.,discHeight);
    float radius = length(fromDisc);
    float edge = max(.0012,fwidth(radius));
    float disc = 1.-smoothstep(.128-edge,.128+edge,radius);
    float ridge = smoothstep(.58,.605,uv.y) * smoothstep(.875,.99,color.r);
    float branches = smoothstep(.26,.48,color.r) * smoothstep(.11,.17,color.g);
    float sky = mix(ridge,branches,smoothstep(.64,.73,uv.y));
    // Rebuild the sky under the painted sun from clouds on either side.
    float paintedDisc = (1.-smoothstep(.132,.164,length(p))) * sky;
    float band = smoothstep(.601,.64,uv.y)*(1.-smoothstep(.727,.74,uv.y));
    float cloud = band * (1.-smoothstep(.38,.635,color.g));
    vec3 base = color;
    if (paintedDisc > 0.) {
      vec3 left = texture2D(painting,vec2(.575+p.x*.127, uv.y + .004*sin(34.*p.x))).rgb;
      vec3 right = texture2D(painting,vec2(.744+p.x*.126, uv.y - .003*sin(30.*p.x))).rgb;
      vec3 clear = mix(left,right,smoothstep(-.12,.12,p.x));
      clear += vec3(.066,.043,.002)*(1.-smoothstep(.02,.16,abs(p.x)));
      clear = mix(clear,color,cloud*.76);
      base = mix(color,clear,paintedDisc);
    }
    float cover = mix(1.,1.-cloud,1.-smoothstep(.096,.132,abs(p.x)));
    // Sample the brushwork above the cloud band for the moving disc.
    vec2 grainUV = vec2(.6574,.757)+fromDisc*vec2(.245,.27);
    float grain = texture2D(painting,grainUV).g - .69;
    vec3 fire = vec3(1.,.66,.306) + fromDisc.y * vec3(0.,.31,.6) + grain*.74;
    vec3 restored = mix(base,fire,sky*cover*disc);
    restored += vec3(.12,.075,.026) * smoothstep(.13,.19,radius) * (1.-smoothstep(.19,.26,radius)) * sky * daylight * .36;
    float movingEdge = 1. - disc*(1.-smoothstep(.118,.126,length(p)));
    return mix(color,restored,smoothstep(0.,.004,gap) * max(movingEdge,smoothstep(.0,.042,gap)));
  }
`
