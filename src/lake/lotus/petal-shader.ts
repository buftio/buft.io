import type { WebGLProgramParametersWithUniforms } from 'three'
import { petalCount, petalTilt } from '../../three/props/lotus-geometry'
import { bloomsUniform, poseUniform } from './state'

export function etchPetal(
  shader: WebGLProgramParametersWithUniforms,
  motion: { value: Float32Array },
  blooms: { value: Float32Array },
  dawn: { value: number },
) {
  shader.uniforms.dawn = dawn
  shader.uniforms.floatPose = motion
  shader.uniforms.blooms = blooms
  shader.vertexShader =
    `${bloomsUniform} ${poseUniform} uniform float dawn; varying float occupancy; varying vec2 petal;\n` +
    shader.vertexShader
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
      int flower = gl_InstanceID / ${petalCount};
      vec3 tilt = floatPose[flower];
      vec4 bloom = blooms[flower];
      bool outer = gl_InstanceID % ${petalCount} < 9;
      float pitch = outer
        ? mix(${petalTilt(true, 0)}, ${petalTilt(true, 1)}, bloom.y)
        : mix(${petalTilt(false, 0)}, ${petalTilt(false, 1)}, bloom.y);
      // Open from the stem to the tip as the seed head rises.
      float spread = smoothstep(0., .004 + .635*uv.y*uv.y, bloom.z);
      pitch = mix(pitch, max(pitch, bloom.w), spread);
      float s=sin(pitch), c=cos(pitch);
      mat2 unfurl = mat2(c,s,-s,c);
      objectNormal.yz = unfurl * objectNormal.yz;
      mat3 axes = mat3(instanceMatrix);
      float scale = length(axes[0]);
      mat3 local = transpose(axes) / scale;
      vec2 cs = cos(tilt.xz), sn = sin(tilt.xz);
      // Rotate with the seed head, first pitch then roll in lake coordinates.
      mat3 ride = local * mat3(
        cs.y, sn.y, 0.,
        -sn.y*cs.x, cs.y*cs.x, sn.x,
        sn.y*sn.x, -cs.y*sn.x, cs.x
      ) * transpose(local);
      objectNormal = ride * objectNormal;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      occupancy=bloom.z;
      petal=uv;
      transformed.yz = unfurl * transformed.yz;
      transformed = ride * transformed;
      vec3 drift = vec3(0.);
      float size = bloom.x;
      if (dawn < 1.) {
        float id = float(gl_InstanceID);
        float seed = fract(id*.61803);
        float delay = float(flower%4)*.023;
        float t = smoothstep(.568,.792,dawn-delay-.057*seed);
        float angle = id*2.39996 + 3.8*t;
        vec3 center = instanceMatrix[3].xyz;
        vec3 eddy = vec3(cos(angle),0.,sin(angle));
        drift = (vec3(3.6+3.*seed,1.4+.8*seed,-.5)-center*.54)*(1.-t);
        drift += eddy * (1.1+seed)*sin(3.14159*t);
        drift.y += (.4+.9*fract(id*.331))*sin(3.14159*t);
        float flutter = (1.-t)*(8.+8.*seed);
        mat2 roll = mat2(cos(flutter),sin(flutter),-sin(flutter),cos(flutter));
        transformed.xy = roll*transformed.xy;
        float fly = smoothstep(.0,.17,t)*(1.-smoothstep(.815,.896,dawn-delay));
        size=max(size,fly*(.16+.13*seed));
      }
      transformed = transformed * size + local*(drift + vec3(0.,tilt.y,0.))/scale;`,
      )
  shader.fragmentShader =
    'uniform float dawn; varying float occupancy; varying vec2 petal;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float t=petal.y;
      float s=abs(petal.x);
      float vein=.5+.5*cos((s-.04*sin(t*6.))*25.);
      float wax=smoothstep(.81,.99,max(s,t));
      vec3 copper=vec3(.91,.31,.15);
      outgoingLight *= mix(copper,vec3(1.2,1.,.89),smoothstep(.27,.97,t));
      outgoingLight *= .96+.10*vein;
      outgoingLight += vec3(1.,.53,.14)*(.32*wax+.051*vein)*t;
      outgoingLight*=1.-.64*occupancy*(1.-smoothstep(.26,.91,t));
      outgoingLight += vec3(.28,.107,.025)*(1.-smoothstep(.74,.925,dawn));
      #include <opaque_fragment>
    `,
    )
}
