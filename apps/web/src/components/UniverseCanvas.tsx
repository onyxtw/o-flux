import React, { useRef, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { decode } from "@msgpack/msgpack";

function AnimatedSphere({ color = "#00FFFF", intensity = 1 }: any) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 0.2;
      ref.current.scale.setScalar(1 + Math.sin(clock.getElapsedTime()) * 0.05 * intensity);
    }
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial color={color} metalness={0.3} roughness={0.2} />
    </mesh>
  );
}

function ParticlesInstanced({ instanceCount = 1000, positionsBuffer }: any) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const dummy = new THREE.Object3D();

  useFrame(() => {
    if (!meshRef.current || !positionsBuffer) return;
    const positions = positionsBuffer;
    const count = Math.min(instanceCount, positions.length / 3);
    for (let i = 0; i < count; i++) {
      const x = positions[i * 3 + 0];
      const y = positions[i * 3 + 1];
      const z = positions[i * 3 + 2];
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, instanceCount]}>
      <sphereGeometry args={[0.05, 6, 6]} />
      <meshStandardMaterial color={"#00FFFF"} />
    </instancedMesh>
  );
}

export default function UniverseCanvas({ config }: { config: any }) {
  const [positions, setPositions] = useState<Float32Array | null>(null);
  const instanceCount = config?.props?.instanceCount || 1000;
  const wsUrl = config?.props?.wsUrl || "ws://localhost:4000/stream";

  useEffect(() => {
    let ws: WebSocket | null = new WebSocket(wsUrl);
    ws.binaryType = "arraybuffer";

    ws.onopen = () => console.log("Consumer connected to", wsUrl);
    ws.onmessage = (ev) => {
      try {
        const data = new Uint8Array(ev.data);
        const decoded: any = decode(data);
        if (decoded && decoded.payload) {
          const buf = decoded.payload;
          const ab = buf.buffer || buf;
          const floatArr = new Float32Array(ab);
          setPositions(floatArr);
        }
      } catch (e) {
        console.warn("Failed to decode msgpack:", e);
      }
    };
    ws.onerror = (e) => console.warn("WS error", e);
    ws.onclose = () => console.log("WS closed");

    return () => {
      if (ws) ws.close();
      ws = null;
    };
  }, [wsUrl]);

  const color = config?.props?.color || "#00FFFF";
  const intensity = config?.props?.intensity || 1;

  return (
    <Canvas camera={{ position: [0, 0, 15] }} style={{ background: "transparent" }}>
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      {positions ? (
        <ParticlesInstanced instanceCount={instanceCount} positionsBuffer={positions} />
      ) : (
        <AnimatedSphere color={color} intensity={intensity} />
      )}
    </Canvas>
  );
}
