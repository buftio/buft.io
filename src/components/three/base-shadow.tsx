// The sets end in a raised plinth. Its shadow lives below the plinth so
// it follows the same camera, scale and handoff as the model above it.
export function BaseShadow({
  width,
  depth,
  height,
}: {
  width: number
  depth: number
  height: number
}) {
  return (
    <mesh
      position={[0, height, 0]}
      rotation-x={-Math.PI / 2}
      renderOrder={-2}
      raycast={() => {}}
    >
      <planeGeometry args={[width, depth]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        vertexShader={`
          varying vec2 p;
          void main(){
            p=uv*2.-1.;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          }`}
        fragmentShader={`
          varying vec2 p;
          void main(){
            float d=dot(p,p);
            float contact=1.-smoothstep(.18,.53,d);
            float falloff=1.-smoothstep(.24,.97,d);
            gl_FragColor=vec4(.075,.017,.112,.37*contact+.32*falloff*falloff);
          }`}
      />
    </mesh>
  )
}
