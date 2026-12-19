import * as THREE from 'three'
import { parts } from '../../../components/paths/joints.ts'

// Painted pieces keep the same soft shadows as the harbour. Two live glints
// catch the sky and the wick as the camera goes around the flower.
export function glaze(color: string, split = 0, actor = new THREE.Matrix4()) {
  return new THREE.ShaderMaterial({
    vertexColors: true,
    blending: THREE.NoBlending,
    defines: split ? { LOTUS: 1 } : {},
    toneMapped: false,
    uniforms: {
      joints: { value: split ? parts.map(() => new THREE.Matrix4()) : [] },
      actor: { value: actor },
      actorNormal: { value: new THREE.Matrix3() },
      split: { value: split },
      wick: { value: new THREE.Color(color) },
      moon: { value: 0 },
      attention: { value: 0 },
    },
    vertexShader: `
      #ifdef LOTUS
      attribute float joint;
      uniform mat4 joints[${parts.length}];
      #endif
      uniform mat4 actor;
      uniform mat3 actorNormal;
      uniform int split;
      varying vec3 paint;
      varying vec3 axis;
      varying vec3 eye;
      void main() {
        bool moving=split>0 && gl_VertexID>=split;
        vec4 p=vec4(position,1.);
        vec3 n=normal;
        if(moving){
          p=actor*p;
          n=actorNormal*n;
        }
        #ifdef LOTUS
        mat4 hinge=joints[int(joint)];
        p=hinge*p;
        n=mat3(hinge)*n;
        #endif
        vec4 v = modelViewMatrix*p;
        eye=-v.xyz;
        axis=normalMatrix*n;
        paint=color;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader: `
      varying vec3 paint;
      varying vec3 axis;
      varying vec3 eye;
      uniform vec3 wick;
      uniform float moon;
      uniform float attention;
      void main() {
        vec3 n=normalize(axis);
        vec3 v=normalize(eye);
        vec3 sky=mix(vec3(1.,.56,.19),vec3(.44,.74,1.),moon);
        float edge=1.-max(0.,dot(v,n));
        float rim=edge*edge*(.42+.37*n.y-.18*n.x);
        float gleam=pow(max(0.,dot(n,normalize(vec3(-.57,.72,.48)+v))),44.);
        float base=max(0.,-n.y);
        vec3 tint=mix(vec3(1.06,.87,.75),vec3(.66,.83,1.16),moon);
        vec3 diffuse=paint*(tint+.11*attention);
        vec3 lamp=(.58*wick+vec3(.36,.09,.012))*base;
        vec3 light=diffuse+(sky*rim*1.37+lamp*.19+gleam*.31)*(1.+.35*attention);
        gl_FragColor=vec4(light,1.);
        #include <colorspace_fragment>
      }`,
  })
}
