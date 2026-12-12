const key = 'buft.harbor.v1'

export function launchBoat() {
  try {
    localStorage.setItem(key, '1')
  } catch {}
}

export function hasBoat() {
  try {
    return localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

export function Skiff({ offset }: { offset?: number }) {
  const harbor = offset !== undefined
  return (
    <group position={[offset ?? 0, harbor ? -0.3 : 0, 0]}>
      <mesh scale={[0.41, 1, 0.155]}>
        <cylinderGeometry args={[1, 0.68, 0.175, 8]} />
        <meshLambertMaterial color={harbor ? '#ec6958' : '#892e23'} />
      </mesh>
      <mesh position={[-0.1, 0.144, 0]}>
        <boxGeometry args={[0.24, 0.17, 0.24]} />
        <meshLambertMaterial color={harbor ? '#fff2c9' : '#c6814e'} />
      </mesh>
      <mesh position={[-0.1, 0.18, 0]}>
        <boxGeometry args={[0.25, 0.064, 0.25]} />
        <meshBasicMaterial color={harbor ? '#fff3b0' : '#ffca74'} />
      </mesh>
      {!harbor && (
        <>
          <mesh position={[-0.1, 0.242, 0]}>
            <boxGeometry args={[0.31, 0.043, 0.27]} />
            <meshLambertMaterial color="#452335" />
          </mesh>
          <mesh position={[-0.16, 0.31, 0]}>
            <cylinderGeometry args={[0.023, 0.029, 0.135, 6]} />
            <meshLambertMaterial color="#542830" />
          </mesh>
        </>
      )}
      {harbor && (
        <mesh position={[-0.58, -0.016, 0]}>
          <boxGeometry args={[0.46, 0.01, 0.08]} />
          <meshBasicMaterial color="#91fff8" transparent opacity={0.54} />
        </mesh>
      )}
    </group>
  )
}
