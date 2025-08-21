// src/components/Camera.js
import React from "react";

function Camera({ image, style }) {
  return <img src={image} alt="camera" style={{ position: "absolute", ...style }} />;
}

export default Camera;
