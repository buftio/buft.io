import type { WebGLProgramParametersWithUniforms } from 'three'
import { petalCount, petalTilt } from '../../three/props/lotus-geometry'
import {
  ignition,
  projectLightUniform,
  bloomsUniform,
  poseUniform,
} from './state'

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
    `${bloomsUniform} ${poseUniform} uniform float dawn; varying float kindle; varying float occupancy; varying vec2 petal;\n` +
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
      kindle=0.;
      occupancy=bloom.z;
      petal=uv;
      transformed.yz = unfurl * transformed.yz;
      transformed = ride * transformed;
      vec3 drift = vec3(0.);
      float size = bloom.x;
      if (dawn < 1.) {
        float id = float(gl_InstanceID);
        float seed = fract(id*.61803);
        const float start[${ignition.length}] = float[](${ignition.map((t) => t.toFixed(3)).join(',')});
        float beat = dawn-start[flower];
        kindle = 1.-smoothstep(.0,.059,abs(beat-.813));
        // Three leading petals catch the light. The rest unfold on the pad.
        if (gl_InstanceID % ${petalCount} < 3) {
          float t = smoothstep(.57,.737,beat-.025*seed);
          float angle = id*2.39996 + 2.1*t;
          vec3 center = instanceMatrix[3].xyz;
          drift = vec3(center.x*.34,1.6+.6*seed,center.z*.19)*(1.-t);
          drift.xz += vec2(cos(angle),sin(angle)) * (.5+seed*.6)*sin(3.14159*t);
          float flutter = (1.-t)*(5.+5.*seed);
          mat2 roll = mat2(cos(flutter),sin(flutter),-sin(flutter),cos(flutter));
          transformed.xy = roll*transformed.xy;
          float fly = smoothstep(.0,.2,t)*(1.-smoothstep(.74,.83,beat));
          size=max(size,fly*(.145+.072*seed));
        }
      }
      transformed = transformed * size + local*(drift + vec3(0.,tilt.y,0.))/scale;`,
      )
  shader.fragmentShader =
    'uniform float dawn; varying float kindle; varying float occupancy; varying vec2 petal;\n' +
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
      outgoingLight += vec3(1.,.72,.28)*kindle*wax*t;
      #include <opaque_fragment>
    `,
    )
}

export function lightPetal(
  shader: WebGLProgramParametersWithUniforms,
  projectLight: { value: Float32Array },
) {
  shader.uniforms.projectLight = projectLight
  shader.vertexShader =
    projectLightUniform +
    '\nvarying vec4 lamp;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n lamp=projectLight[flower];',
    )
  shader.fragmentShader =
    'varying vec4 lamp;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float lit = max(.67*occupancy,lamp.a);
      vec3 bounce = lamp.rgb * lit;
      float rim = smoothstep(.72,.98,s)*smoothstep(.08,.55,t);
      float rib = 1.-smoothstep(.025,.12,abs(s-.05*sin(t*6.)));
      outgoingLight *= mix(vec3(1.),.46+.47*lamp.rgb,lit);
      outgoingLight += bounce*(.15+.18*vein)*t*t;
      outgoingLight += lamp.a * vec3(1.,.71,.25)*(.93*rim+.28*rib*t);
      #include <opaque_fragment>
    `,
    )
}
