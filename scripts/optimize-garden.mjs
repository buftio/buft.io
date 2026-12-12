import { execFileSync } from 'node:child_process'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import {
  dequantize,
  meshopt,
  compactPrimitive,
  resample,
  weld,
} from '@gltf-transform/functions'
import {
  MeshoptDecoder,
  MeshoptEncoder,
  MeshoptSimplifier,
} from 'meshoptimizer'
import sharp from 'sharp'

await Promise.all([
  MeshoptDecoder.ready,
  MeshoptEncoder.ready,
  MeshoptSimplifier.ready,
])
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    'meshopt.decoder': MeshoptDecoder,
    'meshopt.encoder': MeshoptEncoder,
  })

for (const [name, ratio, error, size] of [
  ['sitting', 0.46, 0.01, 608],
  ['rock', 0.15, 0.02, 256],
]) {
  const path = 'public/' + name + '.glb'
  const source = execFileSync('git', ['show', 'a89b938:' + path])
  const doc = await io.readBinary(source)
  for (const extension of doc.getRoot().listExtensionsUsed()) {
    if (
      ['KHR_materials_ior', 'KHR_materials_specular'].includes(
        extension.extensionName,
      )
    )
      extension.dispose()
  }
  await doc.transform(dequantize(), weld())
  const prim = doc.getRoot().listMeshes()[0].listPrimitives()[0]
  const indices = prim.getIndices()
  const [simplified] = MeshoptSimplifier.simplifyWithAttributes(
    new Uint32Array(indices.getArray()),
    prim.getAttribute('POSITION').getArray(),
    3,
    prim.getAttribute('TEXCOORD_0').getArray(),
    2,
    [1, 1],
    null,
    3 * Math.floor((indices.getCount() * ratio) / 3),
    error,
  )
  indices.setArray(new Uint16Array(simplified))
  compactPrimitive(prim)
  for (const animation of doc.getRoot().listAnimations()) {
    for (const channel of animation.listChannels()) {
      const sampler = channel.getSampler()
      const output = sampler.getOutput()
      const values = output.getArray()
      const width = output.getElementSize()
      if (values.some((v, i) => Math.abs(v - values[i % width]) > 1e-6))
        continue
      const node = channel.getTargetNode()
      const pose = output.getElement(0, [])
      switch (channel.getTargetPath()) {
        case 'rotation':
          node.setRotation(pose)
          break
        case 'translation':
          node.setTranslation(pose)
          break
        case 'scale':
          node.setScale(pose)
          break
        default:
          continue
      }
      channel.dispose()
    }
    const used = new Set(animation.listChannels().map((c) => c.getSampler()))
    for (const sampler of animation.listSamplers())
      if (!used.has(sampler)) sampler.dispose()
  }
  await doc.transform(
    resample({ tolerance: 0.001 }),
    meshopt({
      encoder: MeshoptEncoder,
      quantizePosition: name === 'sitting' ? 13 : 14,
    }),
  )
  for (const texture of doc.getRoot().listTextures()) {
    texture.setImage(
      await sharp(texture.getImage())
        .resize(size)
        .webp({ quality: 82, effort: 6 })
        .toBuffer(),
    )
  }
  await io.write(path, doc)
  console.log(
    name,
    doc.getRoot().listMeshes()[0].listPrimitives()[0].getIndices().getCount() /
      3,
  )
}
