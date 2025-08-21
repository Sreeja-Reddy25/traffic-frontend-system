import React, { useEffect, useState } from "react";
import "./App.css";

function TrafficLight({ active }) {
  return (
    <div className="traffic-light">
      <div className={`light red ${active === "red" ? "on" : ""}`}></div>
      <div className={`light yellow ${active === "yellow" ? "on" : ""}`}></div>
      <div className={`light green ${active === "green" ? "on" : ""}`}></div>
    </div>
  );
}

function CCTV({ position }) {
  return <div className={`cctv cctv-${position}`}></div>;
}

function Car({ direction }) {
  return <div className={`car car-${direction}`}></div>;
}

export default function App() {
  const [light, setLight] = useState("green");

  useEffect(() => {
    const interval = setInterval(() => {
      setLight((prev) =>
        prev === "green" ? "yellow" : prev === "yellow" ? "red" : "green"
      );
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="intersection">
      {/* Roads */}
      <div className="road vertical"></div>
      <div className="road horizontal"></div>

      {/* Traffic Light */}
      <div className="traffic-light-container">
        <TrafficLight active={light} />
      </div>

      {/* CCTV Cameras */}
      <CCTV position="top-left" />
      <CCTV position="top-right" />
      <CCTV position="bottom-left" />
      <CCTV position="bottom-right" />

      {/* Cars looping */}
      <Car direction="right" />
      <Car direction="left" />
      <Car direction="down" />
      <Car direction="up" />
    </div>
  );
}
