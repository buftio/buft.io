import { AdditiveBlending, DoubleSide, ShaderMaterial } from 'three'

// Colours are authored in display space. Both targets use the same palette,
// including the second view of the harbour from underneath the water.
export function lighting() {
  const mirror = { value: 1 }
  const morning = { value: 0 }
  const clay = new ShaderMaterial({
    uniforms: { mirror, morning },
    side: DoubleSide,
    vertexShader: `
      attribute vec4 pigment;
      uniform float mirror;
      varying vec4 tint;
      varying vec3 face;
      varying vec3 world;
      void main(){
        tint=pigment;
        face=normalize(normalMatrix*normal);
        world=(modelMatrix*vec4(position,1.)).xyz;
        world.y*=mirror;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      uniform float morning;
      uniform float mirror;
      varying vec4 tint;
      varying vec3 face;
      varying vec3 world;
      void main(){
        vec3 n=normalize(face);
        vec3 key=normalize(vec3(-.55,.78*mirror,.61));
        vec3 back=normalize(vec3(.52,.7*mirror,-.5));
        vec3 soft=normalize(vec3(-.27,.95*mirror,-.24));
        vec3 v=vec3(0.,0.,1.);
        float k=clamp(dot(key,n),0.,1.);
        float r=clamp(dot(back,n),0.,1.);
        float rim=1.-max(0.,n.z);
        float gloss=clamp(tint.w,0.,1.);
        float spec=pow(max(0.,dot(normalize(v+key),n)),mix(18.,44.,gloss));
        float wet=smoothstep(-.06,.24,world.y);
        vec3 light=mix(vec3(.46,.46,.64),vec3(.67,.59,.68),morning)
          +vec3(.69,.52,.34)*k+vec3(.14,.27,.43)*r;
        vec3 c=tint.rgb*light;
        c+=vec3(.21,.32,.44)*rim*rim*(.1+.69*r)+vec3(.09,.06,.12)*rim;
        c+=vec3(1.,.82,.61)*(.083+.59*gloss)*spec;
        c+=vec3(1.,.65,.32)*(.14+.25*gloss)*pow(max(0.,dot(n,soft)),6.);
        c+=vec3(.116,.054,.02)*max(0.,dot(n,vec3(.34,-.82*mirror,.35)));
        c=mix(c,tint.rgb,step(1.5,tint.a));
        c=mix(vec3(.067,.075,.147),c,.58+.42*wet);
        gl_FragColor=vec4(c,1.);
      }
    `,
  })
  const lights = new ShaderMaterial({
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      attribute vec3 lamp, tint;
      varying vec2 corner;
      varying vec3 color;
      void main(){
        color=tint;
        corner=lamp.xy;
        vec4 point=modelViewMatrix*vec4(position,1.);
        point.xy+=corner*lamp.z*length(modelMatrix[0].xyz);
        point.z+=.23*lamp.z;
        gl_Position=projectionMatrix*point;
      }
    `,
    fragmentShader: `
      varying vec2 corner;
      varying vec3 color;
      void main(){
        float d=dot(corner,corner);
        float intensity=(.55*exp(-34.*d)+.33*exp(-5.3*d))*max(1.-d,0.);
        gl_FragColor=vec4(color,intensity);
      }
    `,
  })
  return { clay, lights, mirror, morning }
}
