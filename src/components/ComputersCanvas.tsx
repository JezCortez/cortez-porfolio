import { OrbitControls, Preload, useGLTF } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";

type ComputersProps = {
  isMobile: boolean;
};

const MODEL_PATH = "/gaming-pc-model-export/assets/desktop_pc/scene.gltf";

function Computers({ isMobile }: ComputersProps) {
  const computer = useGLTF(MODEL_PATH);

  return (
    <primitive
      object={computer.scene}
      scale={isMobile ? 1.05 : 1.22}
      position={isMobile ? [0, -3.2, -2.15] : [0, -3.48, -1.5]}
      rotation={[-0.01, -0.2, -0.1]}
    />
  );
}

export default function ComputersCanvas() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 640px)");
    setIsMobile(mediaQuery.matches);

    const handleMediaQueryChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
    };

    mediaQuery.addEventListener("change", handleMediaQueryChange);
    return () => mediaQuery.removeEventListener("change", handleMediaQueryChange);
  }, []);

  return (
    <Canvas
      className="relative z-[70] mt-1 mb-[-8.5rem] h-[68vh] min-h-[540px] w-full sm:mb-[-11rem] sm:h-[74vh] sm:min-h-[640px]"
      frameloop="demand"
      shadows
      camera={{ position: [14.5, 2.8, 4.2], fov: 23, near: 0.01, far: 2000 }}
      gl={{ preserveDrawingBuffer: true, alpha: true }}
    >
      <Suspense fallback={null}>
        <hemisphereLight intensity={0.2} groundColor="black" />
        <pointLight intensity={1.1} />
        <spotLight
          position={[-20, 50, 10]}
          angle={0.15}
          penumbra={1}
          intensity={1.2}
          castShadow
          shadow-mapSize={1024}
        />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableRotate
          target={isMobile ? [0, -3.05, -1.9] : [0, -3.25, -1.2]}
          minPolarAngle={Math.PI / 2}
          maxPolarAngle={Math.PI / 2}
        />
        <Computers isMobile={isMobile} />
      </Suspense>
      <Preload all />
    </Canvas>
  );
}

useGLTF.preload(MODEL_PATH);
