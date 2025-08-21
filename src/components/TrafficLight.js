import React, { useState, useEffect } from "react";
import "./TrafficLight.css";

export default function TrafficLight() {
  const [light, setLight] = useState("red");

  useEffect(() => {
    const interval = setInterval(() => {
      setLight((prev) =>
        prev === "red" ? "green" : prev === "green" ? "yellow" : "red"
      );
    }, 3000); // change every 3 sec
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="traffic-light">
      <div className={`light red ${light === "red" ? "active" : ""}`}></div>
      <div className={`light yellow ${light === "yellow" ? "active" : ""}`}></div>
      <div className={`light green ${light === "green" ? "active" : ""}`}></div>
    </div>
  );
}
