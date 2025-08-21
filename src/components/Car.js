// Car.js
import React, { useState, useEffect } from "react";

function Car({ img, lane, signal }) {
  const [pos, setPos] = useState(-150);

  useEffect(() => {
    const interval = setInterval(() => {
      setPos((prev) => {
        if (signal === "red" && prev > 300 && prev < 500) {
          return prev; // stop near signal
        }
        return prev + 5; // move
      });
    }, 100);

    return () => clearInterval(interval);
  }, [signal]);

  return (
    <img
      src={img}
      alt="Car"
      className="car"
      style={{
        left: `${pos}px`,
        bottom: `${lane}px`,
      }}
    />
  );
}

export default Car;
