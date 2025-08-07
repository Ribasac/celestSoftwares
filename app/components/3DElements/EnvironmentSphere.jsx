import React from "react";
import { Environment, Lightformer } from "@react-three/drei";

export default function EnvironmentSphere() {
  // Array of your six faces in [+X, -X, +Y, -Y, +Z, -Z] order
  const files = "/3D/main.hdr";
  return <Environment preset="city"></Environment>;
}
