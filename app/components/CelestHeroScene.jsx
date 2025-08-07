"use client";

import { useRef } from "react";
import * as THREE from "three";
import { Canvas, extend, useFrame } from "@react-three/fiber";
import { shaderMaterial, Float } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  DepthOfField,
} from "@react-three/postprocessing";

// 1) Define the Sky shaderMaterial
const SkyMaterial = shaderMaterial(
  {
    colorTop: new THREE.Color("#C8E6F5"),
    colorBottom: new THREE.Color("#BDE6DC"),
    radius: 1.0,
  },
  // vertex
  `
    varying vec3 vWorldPos;
    void main() {
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vWorldPos = worldPos.xyz;
      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `,
  // fragment
  `
    uniform vec3 colorTop;
    uniform vec3 colorBottom;
    uniform float radius;
    varying vec3 vWorldPos;
    void main() {
      float t = (vWorldPos.y + radius) / (2.0 * radius);
      vec3 c = mix(colorBottom, colorTop, clamp(t, 0.0, 1.0));
      gl_FragColor = vec4(c, 1.0);
    }
  `
);
extend({ SkyMaterial });

function SkySphere() {
  return (
    <mesh scale={100}>
      <sphereGeometry args={[1, 64, 64]} />
      <skyMaterial
        attach="material"
        side={THREE.BackSide}
        colorTop={new THREE.Color("#08E6F5")}
        colorBottom={new THREE.Color("#0DE6DC")}
        radius={1.0}
      />
    </mesh>
  );
}

function GlowingOrb() {
  const ref = useRef();
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    ref.current.position.x = Math.sin(t * 0.5) * 0.2;
    ref.current.position.y = Math.cos(t * 0.5) * 0.15;
  });

  return (
    <Float floatIntensity={1.2} speed={1}>
      <mesh ref={ref}>
        <sphereGeometry args={[0.7, 64, 64]} />
        <meshStandardMaterial
          color="#C8E6F5"
          emissive="#BDE6DC"
          emissiveIntensity={0.7}
          roughness={0.25}
          metalness={0.1}
        />
      </mesh>
      <pointLight color="#BDE6DC" intensity={1.5} distance={5} decay={2} />
    </Float>
  );
}

export default function CelestHeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 50 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      {/* Dark clear‑color so SkySphere shows through */}
      <color attach="background" args={["#000000", 1]} />

      <ambientLight intensity={0.2} />

      <SkySphere />
      <GlowingOrb />

      <EffectComposer multisampling={4}>
        <Bloom
          intensity={1.2}
          luminanceThreshold={0.5}
          luminanceSmoothing={0.2}
        />
        <DepthOfField
          focusDistance={0}
          focalLength={0.02}
          bokehScale={4}
          height={480}
        />
      </EffectComposer>
    </Canvas>
  );
}
