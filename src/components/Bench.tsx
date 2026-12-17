import { OrbitControls, Grid } from "@react-three/drei";
import { useThree, useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as T from "three";
import { useLab, pour, add } from "@/lib/store";
import { color, reagents } from "@/lib/reactions";
import Burner, { Rack } from "./Burner";
import Effects from "./Effects";
const plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
import Vessel from "./Vessel";

function Container({ index }: { index: number }) {
  const { items, selected, drag, heat } = useLab();
  const lift = heat && selected === index ? 1.09 : 0;
  const ref = useRef<T.Group>(null);
  const m = items[index],
    x = (index - 1) * 2.1;
  useFrame(({ raycaster, pointer, camera }) => {
    const g = ref.current;
    if (!g) return;
    if (index === drag) {
      raycaster.setFromCamera(pointer, camera);
      raycaster.ray.intersectPlane(plane, g.position);
      g.position.y = 0.65;
    } else g.position.set(x, lift, 0);
  });
  return (
    <>
      <mesh position={[x, -0.98, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.88, 0.91, 64]} />
        <meshBasicMaterial color={selected === index ? "#8d54ff" : "#72688a"} />
      </mesh>
      <mesh
        userData={{ index }}
        position={[x, lift, 0]}
        onPointerDown={(e) => {
          e.stopPropagation();
          useLab.setState({
            selected: index,
            drag: Object.keys(m.amount).length ? index : -1,
          });
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          pour(index);
        }}
      >
        <cylinderGeometry args={[0.88, 0.88, 2, 24]} />
        <meshBasicMaterial visible={false} />
      </mesh>
      <group ref={ref}>
        <Effects m={m} />
        <group
          scale={index === 1 ? 0.58 : 0.64}
          rotation-z={drag === index ? -0.25 : 0}
        >
          <Vessel
            shape={index === 1 ? 0 : 2}
            level={m.ml ? 0.12 + (0.78 * m.ml) / 120 : 0}
            color={color(m)}
          />
        </group>
      </group>
    </>
  );
}
export default function Bench() {
  const drag = useLab((s) => s.drag);
  const aspect = useThree((s) => s.size.width / s.size.height);
  const { gl, scene } = useThree();
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    camera.position.set(0, 4, Math.max(8, 10 / aspect));
    camera.lookAt(0, 0, 0);
    const canvas = gl.domElement;
    function over(e: DragEvent) {
      e.preventDefault();
    }
    function drop(e: DragEvent) {
      e.preventDefault();
      const name = e.dataTransfer?.getData("text/plain");
      if (!name || !reagents.includes(name)) return;
      const rect = canvas.getBoundingClientRect(),
        ray = new T.Raycaster();
      ray.setFromCamera(
        new T.Vector2(
          (2 * (e.clientX - rect.left)) / rect.width - 1,
          1 - (2 * (e.clientY - rect.top)) / rect.height,
        ),
        camera,
      );
      const hit = ray
        .intersectObjects(scene.children)
        .find((h) => typeof h.object.userData.index === "number");
      if (hit) add(name, hit.object.userData.index);
    }
    canvas.addEventListener("dragover", over);
    canvas.addEventListener("drop", drop);
    function end() {
      useLab.setState({ drag: -1 });
    }
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => {
      canvas.removeEventListener("dragover", over);
      canvas.removeEventListener("drop", drop);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
  }, [camera, aspect, gl, scene]);
  return (
    <>
      <OrbitControls
        enabled={drag < 0}
        enablePan={false}
        minDistance={5}
        maxDistance={20}
        maxPolarAngle={1.48}
        minPolarAngle={0.45}
        maxAzimuthAngle={0.8}
        minAzimuthAngle={-0.8}
      />
      <mesh receiveShadow position={[0, -1.16, 0]}>
        <boxGeometry args={[10, 0.32, 5]} />
        <meshStandardMaterial color="#403c55" />
      </mesh>
      <Grid
        args={[10, 5]}
        position={[0, -0.995, 0]}
        cellColor="#62597b"
        sectionColor="#847c99"
      />
      <Rack />
      <Burner />
      {[0, 1, 2].map((i) => (
        <Container key={i} index={i} />
      ))}
    </>
  );
}
