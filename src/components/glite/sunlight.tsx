// The disc and its corona travel together as the sun sets behind the café.
export function Sunlight() {
  return (
    <>
      <mesh scale={[0.4, 0.4, 0.15]}>
        <sphereGeometry args={[1, 36, 22]} />
        <meshStandardMaterial
          color="#ffbd38"
          emissive="#ff9e10"
          emissiveIntensity={0.7}
          roughness={0.72}
        />
      </mesh>
      <mesh position-z={-0.1} raycast={() => {}}>
        <planeGeometry args={[5.4, 5.4]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          vertexShader={`
            varying vec2 point;
            void main(){
              point=position.xy;
              gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
            }`}
          fragmentShader={`
            varying vec2 point;
            void main(){
              float d=length(point);
              float a=atan(point.x,point.y);
              float ray=max(0.,.52+.24*sin(a*9.+.7)+.16*sin(a*17.)+.17*sin(a*31.));
              float shaft=ray*ray*(1.-smoothstep(.38,2.65,d));
              float haze=.44*exp(-1.97*d)+.15*shaft;
              float rim=1.-smoothstep(.29,.68,d);
              vec3 light=mix(vec3(1.,.78,.36),vec3(1.,.98,.70),rim);
              gl_FragColor=vec4(light,haze+.48*rim);
            }`}
        />
      </mesh>
    </>
  )
}
