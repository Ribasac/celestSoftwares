"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import EnvironmentSphere from "./3DElements/EnvironmentSphere";
import { OrbitControls } from "@react-three/drei";
import gsap from "gsap";

function createOrangeSprite(size = 512) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  gradient.addColorStop(0, "#40E0D0");
  gradient.addColorStop(0.15, "#40E0D010");
  gradient.addColorStop(1, "#40E0D000");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

// 🔵 FADE TEXTURE FOR FLOOR
function createRadialFadeTexture(size = 1024) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );

  gradient.addColorStop(0.0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.6, "rgba(255,255,255,0.8)");
  gradient.addColorStop(1.0, "rgba(255,255,255,0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearFilter;
  return texture;
}

function generateRandomCubePosition(i, arr, size = 5.75) {
  const half = size / 2;
  const face = Math.floor(Math.random() * 6);

  let x = (Math.random() - 0.5) * size;
  let y = (Math.random() - 0.5) * size;
  let z = (Math.random() - 0.5) * size;

  // Lock one axis to a face
  switch (face) {
    case 0:
      x = half;
      break; // +X
    case 1:
      x = -half;
      break; // -X
    case 2:
      y = half;
      break; // +Y
    case 3:
      y = -half;
      break; // -Y
    case 4:
      z = half;
      break; // +Z
    case 5:
      z = -half;
      break; // -Z
  }

  // --- Sinusoidal Wave Modulation (like sphere example) ---
  const waveAmplitude = 0.05;
  const waveFrequency = 1.2;

  // Use sin waves on the two *free* axes
  const wx =
    x +
    waveAmplitude * Math.sin(waveFrequency * y) * Math.sin(waveFrequency * z);
  const wy =
    y +
    waveAmplitude * Math.sin(waveFrequency * x) * Math.sin(waveFrequency * z);
  const wz =
    z +
    waveAmplitude * Math.sin(waveFrequency * x) * Math.sin(waveFrequency * y);

  arr[i * 3 + 0] = wx;
  arr[i * 3 + 1] = wy;
  arr[i * 3 + 2] = wz;
}

function ParticleSphere() {
  const count = 1500;
  const meshRef = useRef(null);
  const skinRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const dummySkin = useMemo(() => new THREE.Object3D(), []);

  // Initial, sphere, and cube positions
  const pos = useMemo(() => new Float32Array(count * 3), []);
  const sphereT = useMemo(() => new Float32Array(count * 3), []);
  const cubeT = useMemo(() => new Float32Array(count * 3), []);
  const posSkin = useMemo(() => new Float32Array(count * 30 * 3), []);
  const sphereSkin = useMemo(() => new Float32Array(count * 30 * 3), []);
  const cubeSkin = useMemo(() => new Float32Array(count * 30 * 3), []);

  const [isSphere, setIsSphere] = useState(true);
  const [isAnimationReady, setAnimationReady] = useState(false);
  const [hoverPoint, setHoverPoint] = useState(null);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const mouse = useRef(new THREE.Vector2());

  useEffect(() => {
    const onMouseMove = (e) => {
      const rect = e.target.getBoundingClientRect();
      mouse.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    window.addEventListener("pointermove", onMouseMove);
    return () => window.removeEventListener("pointermove", onMouseMove);
  }, []);

  useEffect(() => {
    // Generate positions
    for (let i = 0; i < count; i++) {
      // Initial random position
      pos[i * 3 + 0] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 12;

      // Sphere target position
      const θ = Math.random() * Math.PI * 2;
      const φ = Math.acos(Math.random() * 2 - 1);
      const r = 4 * Math.cbrt(Math.random());
      sphereT[i * 3 + 0] = r * Math.sin(φ) * Math.cos(θ);
      sphereT[i * 3 + 1] = r * Math.sin(φ) * Math.sin(θ);
      sphereT[i * 3 + 2] = r * Math.cos(φ);

      // Cube target position
      cubeT[i * 3 + 0] = (Math.random() - 0.5) * 5.75;
      cubeT[i * 3 + 1] = (Math.random() - 0.5) * 5.75;
      cubeT[i * 3 + 2] = (Math.random() - 0.5) * 5.75;
    }

    for (let i = 0; i < count * 30; i++) {
      posSkin[i * 3 + 0] = (Math.random() - 0.5) * 12;
      posSkin[i * 3 + 1] = (Math.random() - 0.5) * 12;
      posSkin[i * 3 + 2] = (Math.random() - 0.5) * 12;
      const baseR = 4;
      const waveAmplitude = 0.2;
      const waveFrequency = 6;

      // Random spherical coordinates
      const θ = Math.random() * Math.PI * 2; // Longitude
      const φ = Math.acos(Math.random() * 2 - 1); // Latitude

      // Modulated radius using sine-based bump map
      const r =
        baseR +
        waveAmplitude *
          Math.sin(waveFrequency * φ) *
          Math.sin(waveFrequency * θ);

      sphereSkin[i * 3 + 0] = r * Math.sin(φ) * Math.cos(θ);
      sphereSkin[i * 3 + 1] = r * Math.sin(φ) * Math.sin(θ);
      sphereSkin[i * 3 + 2] = r * Math.cos(φ);

      generateRandomCubePosition(i, cubeSkin); // ✅ use function
    }

    // Animate to initial sphere shape
    gsap.to(pos, {
      duration: 2,
      endArray: sphereT,
      ease: "power2.out",
      onUpdate: updateInstances,
    });
    gsap.to(posSkin, {
      duration: 2,
      endArray: sphereSkin,
      ease: "power2.out",
      onUpdate: updateInstances,
      onComplete: () => {
        setAnimationReady(true);
      },
    });
  }, []);

  useEffect(() => {
    const handleClick = () => {
      if (isAnimationReady) {
        setAnimationReady(false);
        const target = isSphere ? cubeT : sphereT;
        const skinTarget = isSphere ? cubeSkin : sphereSkin;
        gsap.to(pos, {
          duration: 2,
          endArray: target,
          ease: "power2.inOut",
          onUpdate: updateInstances,
        });
        gsap.to(posSkin, {
          duration: 2,
          endArray: skinTarget,
          ease: "power2.inOut",
          onUpdate: updateInstances,
          onComplete: () => {
            setAnimationReady(true);
          },
        });
        setIsSphere(!isSphere);
      }
    };

    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, [isSphere, isAnimationReady]);

  const updateInstances = () => {
    if (!meshRef.current) return;

    for (let i = 0; i < count; i++) {
      dummy.position.set(pos[i * 3 + 0], pos[i * 3 + 1], pos[i * 3 + 2]);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }

    for (let i = 0; i < count * 30; i++) {
      dummySkin.position.set(
        posSkin[i * 3 + 0],
        posSkin[i * 3 + 1],
        posSkin[i * 3 + 2]
      );
      dummySkin.rotation.set(0, 0, 0);
      dummySkin.scale.set(1, 1, 1);
      dummySkin.updateMatrix();
      skinRef.current.setMatrixAt(i, dummySkin.matrix);
    }
    skinRef.current.instanceMatrix.needsUpdate = true;
    meshRef.current.instanceMatrix.needsUpdate = true;
  };

  const timeRef = useRef(0);
  const waveFactor = useRef(0);

  useEffect(() => {
    if (isAnimationReady) {
      gsap.fromTo(
        waveFactor,
        { current: 0 },
        {
          current: 1,
          duration: 1.5,
          ease: "power2.out",
        }
      );
    }
  }, [isAnimationReady]);

  useFrame(({ camera, scene }) => {
    if (!skinRef.current) return;

    raycaster.setFromCamera(mouse.current, camera);
    const intersects = raycaster.intersectObject(skinRef.current);

    if (intersects.length > 0) {
      const point = intersects[0].point.clone();
      setHoverPoint(point); // this can trigger dispersion
    } else {
      setHoverPoint(null);
    }
  });

  useFrame((_, delta) => {
    timeRef.current += 0.4 * delta;

    if (isSphere && isAnimationReady) {
      for (let i = 0; i < posSkin.length / 3; i++) {
        const ix = i * 3;
        const x = sphereSkin[ix + 0];
        const y = sphereSkin[ix + 1];
        const z = sphereSkin[ix + 2];

        const wave =
          0.15 *
          Math.sin(x * 2 + timeRef.current * 2) *
          Math.cos(y * 2 + timeRef.current * 2) *
          waveFactor.current;

        posSkin[ix + 0] = x + (x / 4) * wave;
        posSkin[ix + 1] = y + (y / 4) * wave;
        posSkin[ix + 2] = z + (z / 4) * wave;
      }
    }

    if (!isSphere && isAnimationReady) {
      for (let i = 0; i < posSkin.length / 3; i++) {
        const ix = i * 3;
        const x = cubeSkin[ix + 0];
        const y = cubeSkin[ix + 1];
        const z = cubeSkin[ix + 2];

        const wave =
          0.1 *
          Math.sin(x * 2 + timeRef.current * 2) *
          Math.cos(y * 2 + timeRef.current * 2) *
          waveFactor.current;

        posSkin[ix + 0] = x + (x / 4) * wave;
        posSkin[ix + 1] = y + (y / 4) * wave;
        posSkin[ix + 2] = z + (z / 4) * wave;
      }
    }

    updateInstances();
  });

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.001;
      meshRef.current.rotation.x += 0.0005;
    }

    if (skinRef.current) {
      skinRef.current.rotation.y += 0.001;
      skinRef.current.rotation.x += 0.0005;
    }
  });

  return (
    <>
      <instancedMesh ref={meshRef} args={[null, null, count]}>
        <sphereGeometry args={[0.03, 4, 4]} />
        <meshStandardMaterial
          color={0xffffff}
          roughness={1}
          metalness={0}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </instancedMesh>
      <instancedMesh ref={skinRef} args={[null, null, count * 30]}>
        <sphereGeometry args={[0.013, 4, 4]} />
        <meshStandardMaterial
          color={0xffffff}
          opacity={1}
          roughness={1}
          metalness={0}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </instancedMesh>
    </>
  );
}

export default function WhiteSceneWithGlowOrb() {
  const glowTex = useMemo(() => {
    if (typeof document === "undefined") return null;
    return createOrangeSprite();
  }, []);
  const fadeTex = useMemo(() => {
    if (typeof document === "undefined") return null;
    return createRadialFadeTexture();
  }, []);

  return (
    <Canvas
      dpr={[1, 2]}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      camera={{ position: [0, 0, 18], fov: 50 }}
      style={{ background: "#cacaca" }}
    >
      <ambientLight intensity={1} />
      <sprite scale={[64, 64, 1]} position={[0, 0, -5]}>
        <spriteMaterial
          map={glowTex}
          transparent
          depthWrite={false}
          alphaTest={0.02}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
      <ParticleSphere />
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -16, 0]}
        scale={[2, 1, 1]}
      >
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial
          map={fadeTex}
          transparent
          opacity={1}
          depthWrite={false}
        />
      </mesh>

      <EnvironmentSphere></EnvironmentSphere>
    </Canvas>
  );
}
