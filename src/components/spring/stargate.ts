import * as THREE from 'three'

export function mountainPass(parent: THREE.Group) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, night: { value: 0 } },
    vertexShader: /*glsl*/ `
      varying vec2 landscape;
      void main(){
        landscape=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: /*glsl*/ `
      varying vec2 landscape;
      uniform float time;
      uniform float night;
      void main(){
        vec2 p=landscape;
        float r=length(p);
        vec2 q=p-vec2(.16,.26);
        float disc=1.-smoothstep(.358,.399,length(q));
        float shine=exp(-length(q));
        float peaks=.89*abs(.27-p.x)-.46+.093*cos(17.*p.x)+.047*sin(27.*p.x);
        float far=-.097-.163*sin(p.x*7.+.7)+.034*sin(p.x*24.)+.019*sin(p.x*24.);
        float ridge=1.-smoothstep(peaks-.02,peaks+.015,p.y);
        float cloud=1.-smoothstep(far-.021,far+.02,p.y);
        vec3 sky=mix(vec3(.85,.12,.018),vec3(.12,.026,.081),.66*night+.13);
        vec3 gold=vec3(1.,.49,.078);
        vec3 col=sky+gold*(.17+.72*shine);
        col=mix(col,vec3(1.43,1.19,.54),disc);
        col=mix(col,vec3(.84,.178,.026),cloud*.74);
        col=mix(col,vec3(.112,.019,.061)+.26*gold*shine,ridge);
        if(p.y<-.43){
          float glare=exp(-abs(p.x-.16+.086*sin(34.*p.y+time)) *4.);
          col=vec3(.18,.048,.048)+glare*gold*(.58+.38*sin(51.*p.y+time*1.74));
        }
        col+=gold*.62*smoothstep(.88,.99,r);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  })
  const window = new THREE.Mesh(new THREE.CircleGeometry(0.454, 48), mat)
  window.position.set(0, 0.762, 0.102)
  parent.add(window)
  return (t: number, night: number) => {
    mat.uniforms.time.value = t
    mat.uniforms.night.value = night
  }
}
