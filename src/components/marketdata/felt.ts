import type { MeshStandardMaterial } from 'three'

// A continuous embroidered hem around each island. Use the cylinder cap
// for the running stitches and its skirt for the twisted piping.
export const embroidery: MeshStandardMaterial['onBeforeCompile'] = (shader) => {
  shader.vertexShader =
    'varying vec3 cloth;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\ncloth=vec3(uv,normal.y);',
    )
  shader.fragmentShader =
    'varying vec3 cloth;\n' +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
    vec2 p=cloth.xy*2.-1.;
    vec3 dye=diffuseColor.rgb;
    if (cloth.z>.5) {
      float d=length(p);
      float edge=max(.002,fwidth(d)*.64);
      float welt=smoothstep(.89-edge,.89+edge,d)-smoothstep(.974-edge,.974+edge,d);
      float line=1.-smoothstep(.002,.005+edge,abs(d-.86));
      float theta=atan(p.y,p.x);
      float stitch=1.-smoothstep(.008,.014+edge,abs(d-.932));
      float dash=smoothstep(-.45,.2,cos(theta*56.));
      vec2 yarn=p*135.;
      float twill=sin(yarn.x-yarn.y)*sin(yarn.x+yarn.y);
      dye*=1.-.14*smoothstep(.18,.98,d)+twill*.13*(1.-smoothstep(1.,3.7,length(fwidth(yarn))));
      dye=mix(dye,vec3(.32,.063,.044),.77*welt+.57*line);
      dye=mix(dye,vec3(1.,.79,.39),stitch*dash);
    } else {
      float thread=cloth.x*540.+8.*cloth.y;
      float cord=cos(thread)*(1.-smoothstep(1.,3.5,fwidth(thread)));
      float band=smoothstep(.2,.35,cloth.y)-smoothstep(.68,.8,cloth.y);
      dye=mix(dye*.42,vec3(.72,.32,.093),band)*(.96+.23*cord);
    }
    diffuseColor.rgb=dye;`,
    )
}
