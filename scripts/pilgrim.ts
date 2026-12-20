import {
  Box3,
  Mesh,
  MeshNormalMaterial,
  OrthographicCamera,
  Vector3,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { joints } from '../src/toys/multiverse/stage/pose'

export async function pilgrim(data: string) {
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
  const { scene } = await new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(bytes.buffer, '')
  joints(scene).move(0.78, 0.24, 1, false, 0)
  scene.updateMatrixWorld(true)
  const coat = new MeshNormalMaterial()
  coat.onBeforeCompile = (shader) => {
    shader.fragmentShader = `
      varying vec3 vNormal;
      void main(){
        vec3 n=normalize(vNormal);
        float edge=pow(1.-abs(n.z),2.);
        float lit=max(0.,dot(n,normalize(vec3(-.59,.5,-.31))));
        float sky=.5+.5*n.y;
        vec3 ink=mix(vec3(.019,.022,.071),vec3(.061,.113,.206),sky*.48);
        ink+=vec3(.31,.64,.81)*edge*(.57+.43*sky);
        ink+=vec3(.08,.32,.49)*pow(lit,2.);
        ink+=vec3(.45,.68,.7)*pow(lit,6.);
        gl_FragColor=vec4(ink,1.);
      }`
  }
  scene.traverse((o) => {
    if (o instanceof Mesh) o.material = coat
  })
  const bounds = new Box3().setFromObject(scene, true)
  const center = bounds.getCenter(new Vector3())
  const x = (bounds.max.y - bounds.min.y) * 0.35
  const camera = new OrthographicCamera(-x, x, x * 1.5, -x * 1.5, 0.01, 50)
  camera.position.set(-2.08, center.y + 0.14, -5.63)
  camera.lookAt(center)
  const gl = new WebGLRenderer({ antialias: true, alpha: true })
  gl.setSize(600, 900)
  gl.render(scene, camera)
  const src = gl.domElement.toDataURL()
  gl.dispose()
  return src
}
