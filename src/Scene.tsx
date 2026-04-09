import { Canvas } from '@react-three/fiber';
import { Stars, PerspectiveCamera, Environment, Float, Text } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette, Scanline } from '@react-three/postprocessing';
import { OrderBook3D } from './OrderBook3D';
import { Trades3D } from './Trades3D';
import type { DepthLevel, Trade } from './useBinanceData';

interface SceneProps {
  bids: DepthLevel[];
  asks: DepthLevel[];
  trades: Trade[];
  price: number | null;
}

export const Scene = ({ bids, asks, trades, price }: SceneProps) => {
  return (
    <Canvas shadows gl={{ antialias: false, stencil: false, depth: true }}>
      <color attach="background" args={['#020205']} />
      <PerspectiveCamera makeDefault position={[0, 10, 30]} fov={50} />

      <ambientLight intensity={0.2} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#ffffff" />
      <spotLight position={[-10, 20, 10]} angle={0.15} penumbra={1} intensity={2} color="#00ffaa" />
      <spotLight position={[10, 20, 10]} angle={0.15} penumbra={1} intensity={2} color="#ff3366" />

      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      <gridHelper args={[100, 50, '#111111', '#080808']} position={[0, -0.1, 0]} />

      <group rotation={[0.2, 0, 0]}>
        <OrderBook3D bids={bids} asks={asks} />
        <Trades3D trades={trades} />
        
        {/* Central visual indicator for spread */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[2, 100]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.05} />
        </mesh>
      </group>

      <EffectComposer disableNormalPass>
        <Bloom 
          luminanceThreshold={0.5} 
          luminanceSmoothing={0.9} 
          height={300} 
          intensity={1.5} 
        />
        <Noise opacity={0.05} />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
        <Scanline opacity={0.1} density={2} />
      </EffectComposer>
    </Canvas>
  );
};
