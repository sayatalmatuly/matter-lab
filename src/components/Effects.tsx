import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as T from "three";
import { solids, type Mixture } from "@/lib/reactions";
function Plume({ steam }: { steam: boolean }) {
  const ref = useRef<T.Group>(null);
  const age = useRef(0);
  useFrame((_, dt) => {
    age.current += dt;
    if (!ref.current) return;
    ref.current.visible = steam || age.current < 3;
    ref.current.children.forEach((p, i) => {
      const t = (age.current * 0.65 + i * 0.381) % 1;
      p.position.set(
        0.35 * Math.sin(i * 9 + t),
        steam ? 1 + t * 1.2 : t * 1.5 - 0.3,
        0.44 * Math.cos(i * 7),
      );
      p.scale.setScalar(Math.sin(t * Math.PI) * (steam ? 0.165 : 0.054));
    });
  });
  return (
    <group ref={ref}>
      {Array.from({ length: 18 }, (_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshBasicMaterial
            color="white"
            transparent
            opacity={steam ? 0.13 : 0.82}
          />
        </mesh>
      ))}
    </group>
  );
}
export default function Effects({ m }: { m: Mixture }) {
  const sediment = useRef<T.Mesh>(null);
  const solid = Object.keys(m.amount).find(
    (k) =>
      solids[k] ||
      ["Zn", "Mg", "Cu", "Ag", "Fe"].includes(k) ||
      (!m.ml && k === "NaCl"),
  );
  useFrame((_, dt) => {
    if (sediment.current)
      sediment.current.position.y = T.MathUtils.damp(
        sediment.current.position.y,
        -0.89,
        2,
        dt,
      );
  });
  return (
    <>
      {solid && (
        <mesh ref={sediment} position-y={m.ml ? -0.5 : -0.89}>
          <cylinderGeometry args={[0.64, 0.67, 0.14, 36]} />
          <meshBasicMaterial
            color={solids[solid] ?? (solid === "Cu" ? "#ce6635" : "#dadddf")}
          />
        </mesh>
      )}
      {m.last?.gas && <Plume steam={false} />}
      {m.temp >= 60 && <Plume steam />}
    </>
  );
}
