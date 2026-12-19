import type { WebGLProgramParametersWithUniforms } from 'three'
import { petalCount, petalTilt } from '../../three/props/lotus-geometry'
import { bloomsUniform, poseUniform } from './state'

export function etchPetal(
  shader: WebGLProgramParametersWithUniforms,
  motion: { value: Float32Array },
  blooms: { value: Float32Array },
) {
  shader.uniforms.floatPose = motion
  shader.uniforms.blooms = blooms
  shader.vertexShader =
    `${bloomsUniform} ${poseUniform} varying float occupancy; varying vec2 petal;\n` +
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
      transformed = ride * transformed * bloom.x + local[1] * tilt.y / scale;`,
      )
  shader.fragmentShader =
    'varying float occupancy; varying vec2 petal;\n' +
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
      #include <opaque_fragment>
    `,
    )
}
