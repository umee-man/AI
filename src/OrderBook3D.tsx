import { useRef, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { DepthLevel } from './useBinanceData';

interface OrderBook3DProps {
  bids: DepthLevel[];
  asks: DepthLevel[];
}

const MAX_DEPTH = 100;
const SPACING = 0.5;
const WIDTH = 0.4;

export const OrderBook3D = ({ bids, asks }: OrderBook3DProps) => {
  const bidsMesh = useRef<THREE.InstancedMesh>(null);
  const asksMesh = useRef<THREE.InstancedMesh>(null);

  const bidColor = useMemo(() => new THREE.Color('#00ffaa'), []);
  const askColor = useMemo(() => new THREE.Color('#ff3366'), []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Normalize volume for visualization
  const maxVolume = useMemo(() => {
    const all = [...bids, ...asks];
    if (all.length === 0) return 1;
    return Math.max(...all.map(d => d.quantity));
  }, [bids, asks]);

  useFrame(() => {
    if (!bidsMesh.current || !asksMesh.current) return;

    // Update Bids
    for (let i = 0; i < MAX_DEPTH; i++) {
      const data = bids[i];
      if (data) {
        const h = (data.quantity / maxVolume) * 20 + 0.1;
        dummy.position.set(-2 - i * SPACING, h / 2, 0);
        dummy.scale.set(WIDTH, h, WIDTH);
      } else {
        dummy.scale.set(0, 0, 0);
      }
      dummy.updateMatrix();
      bidsMesh.current.setMatrixAt(i, dummy.matrix);
    }
    bidsMesh.current.instanceMatrix.needsUpdate = true;

    // Update Asks
    for (let i = 0; i < MAX_DEPTH; i++) {
      const data = asks[i];
      if (data) {
        const h = (data.quantity / maxVolume) * 20 + 0.1;
        dummy.position.set(2 + i * SPACING, h / 2, 0);
        dummy.scale.set(WIDTH, h, WIDTH);
      } else {
        dummy.scale.set(0, 0, 0);
      }
      dummy.updateMatrix();
      asksMesh.current.setMatrixAt(i, dummy.matrix);
    }
    asksMesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Bids */}
      <instancedMesh ref={bidsMesh} args={[undefined, undefined, MAX_DEPTH]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial 
          color={bidColor} 
          emissive={bidColor} 
          emissiveIntensity={2} 
          transparent
          opacity={0.8}
        />
      </instancedMesh>

      {/* Asks */}
      <instancedMesh ref={asksMesh} args={[undefined, undefined, MAX_DEPTH]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial 
          color={askColor} 
          emissive={askColor} 
          emissiveIntensity={2}
          transparent
          opacity={0.8}
        />
      </instancedMesh>
    </group>
  );
};
