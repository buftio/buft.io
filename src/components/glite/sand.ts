import type { MeshStandardMaterial } from 'three'

export const sandstone: MeshStandardMaterial['onBeforeCompile'] = (program) => {
  program.vertexShader =
    `varying vec3 shore;\n` +
    program.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nshore=position;',
    )
  program.fragmentShader =
    `varying vec3 shore;\n` +
    program.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
    vec2 sand=shore.xz;
    float ripple=dot(sand,vec2(-18.,58.))+5.*sin(5.2*sand.x+2.8*sand.y)
      +1.42*sin(dot(sand,vec2(9.6,5.8)));
    float ridges=.5+.5*sin(ripple+.67*sin(2.*ripple));
    float clear=1.-smoothstep(.47,2.8,fwidth(ripple));
    float slope=smoothstep(.55,2.25,length(sand*vec2(1.,1.2)))*smoothstep(-.14,.24,shore.y);
    vec2 seed=fract(floor(sand*89.)*vec2(.1031,.0973));
    seed+=dot(seed,seed.yx+33.33);
    float grain=fract((seed.x+seed.y)*seed.x);
    float grit=1.-smoothstep(.65,2.22,length(fwidth(sand*89.)));
    diffuseColor.rgb*=1.+slope*clear*(ridges-.55)*vec3(.098,.18,.27);
    diffuseColor.rgb*=1.+(grain-.5)*.28*grit;
    diffuseColor.rgb+=vec3(.51,.36,.085)*smoothstep(.98,1.,grain)*grit*slope;`,
    )
}
