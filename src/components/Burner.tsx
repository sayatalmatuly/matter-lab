import { useLab } from "@/lib/store";
export default function Burner() {
  const { selected, heat } = useLab();
  return (
    <group
      position={[(selected - 1) * 2.1, -0.99, heat ? 0 : 1.64]}
      onClick={(e) => {
        e.stopPropagation();
        useLab.setState({ heat: !heat });
      }}
    >
      {[
        [0.38, 0.1, 0.05],
        [0.115, 0.49, 0.32],
        [0.15, 0.08, 0.54],
        [0.2, 0.15, 0.17],
      ].map(([r, h, y]) => (
        <mesh key={y} position-y={y} castShadow>
          <cylinderGeometry args={[r, r, h, 32]} />
          <meshStandardMaterial
            color={y === 0.17 ? "#bb874b" : "#a1a1ad"}
            metalness={0.48}
          />
        </mesh>
      ))}
      {heat && (
        <>
          <mesh position-y={0.8}>
            <coneGeometry args={[0.15, 0.52, 24]} />
            <meshBasicMaterial color="#249fff" />
          </mesh>
          <mesh position-y={0.69}>
            <coneGeometry args={[0.16, 0.27, 24]} />
            <meshBasicMaterial color="white" />
          </mesh>
          <pointLight
            position-y={1}
            color="#ff7422"
            intensity={4}
            distance={3}
          />
        </>
      )}
    </group>
  );
}
export function Rack() {
  return (
    <group position={[0, -1, -1.8]}>
      {[0, 0.83].map((y) => (
        <mesh key={y} position-y={y}>
          <boxGeometry args={[2.6, 0.09, 0.56]} />
          <meshStandardMaterial color="#9589ab" />
        </mesh>
      ))}
      {[-1.2, 1.2].map((x) => (
        <mesh key={x} position={[x, 0.44, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.9]} />
          <meshStandardMaterial />
        </mesh>
      ))}
      {[-0.9, -0.45, 0, 0.45, 0.9].map((x) => (
        <group key={x} position={[x, 0.86, 0]}>
          <mesh>
            <capsuleGeometry args={[0.14, 1.42, 8, 20]} />
            <meshPhongMaterial transparent opacity={0.33} depthWrite={false} />
          </mesh>
          <mesh position-y={0.8}>
            <cylinderGeometry args={[0.16, 0.16, 0.06, 20]} />
            <meshStandardMaterial color="#bdb9df" />
          </mesh>
        </group>
      ))}
      <group position={[-3.48, 0, 0]}>
        <mesh>
          <boxGeometry args={[0.94, 0.12, 0.76]} />
          <meshStandardMaterial />
        </mesh>
        <mesh position-y={1.35}>
          <cylinderGeometry args={[0.045, 0.045, 2.7]} />
          <meshStandardMaterial />
        </mesh>
        <mesh position={[0.32, 1.85, 0]} rotation-z={1.57}>
          <cylinderGeometry args={[0.05, 0.05, 0.74]} />
          <meshStandardMaterial />
        </mesh>
        <mesh position={[0.64, 2.28, 0]}>
          <capsuleGeometry args={[0.11, 0.32]} />
          <meshStandardMaterial color="#8d54ff" />
        </mesh>
        <mesh position={[0.64, 1.38, 0]}>
          <cylinderGeometry args={[0.085, 0.018, 1.36, 20]} />
          <meshPhongMaterial transparent opacity={0.7} />
        </mesh>
      </group>
    </group>
  );
}
