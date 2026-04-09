import { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { Trade } from './useBinanceData';

interface Trades3DProps {
  trades: Trade[];
}

const MAX_BALLS = 100;

export const Trades3D = ({ trades }: Trades3DProps) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const activeBalls = useRef<Array<{ 
    id: number, 
    y: number, 
    speed: number, 
    size: number, 
    color: THREE.Color,
    x: number
  }>>([]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const buyColor = useMemo(() => new THREE.Color('#00ffaa'), []);
  const sellColor = useMemo(() => new THREE.Color('#ff3366'), []);

  // Sync internal state with incoming trades
  useMemo(() => {
    // Only add trades that aren't already being tracked
    trades.forEach(trade => {
      const exists = activeBalls.current.find(b => b.id === trade.id);
      if (!exists && activeBalls.current.length < MAX_BALLS) {
        activeBalls.current.push({
          id: trade.id,
          y: 0,
          speed: 0.1 + Math.random() * 0.2,
          size: Math.sqrt(trade.quantity) * 0.5 + 0.2,
          color: trade.side === 'buy' ? buyColor : sellColor,
          x: (Math.random() - 0.5) * 1.5 // Jitter around the center
        });
      }
    });

    // Cleanup old balls that went too high
    activeBalls.current = activeBalls.current.filter(b => b.y < 30);
  }, [trades, buyColor, sellColor]);

  useFrame(() => {
    if (!meshRef.current) return;

    for (let i = 0; i < MAX_BALLS; i++) {
      const ball = activeBalls.current[i];
      if (ball) {
        ball.y += ball.speed;
        dummy.position.set(ball.x, ball.y, 0);
        dummy.scale.setScalar(ball.size);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);
        meshRef.current.setColorAt(i, ball.color);
      } else {
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);
      }
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, MAX_BALLS]}>
      <sphereGeometry args={[1, 16, 16]} />
      <meshStandardMaterial emissiveIntensity={5} transparent opacity={0.9} />
    </instancedMesh>
  );
};
