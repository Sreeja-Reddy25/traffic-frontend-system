import { useState, useEffect } from "react";

export default function App() {
  const [light, setLight] = useState("green"); // traffic light state
  const [cars, setCars] = useState([
    { id: 1, color: "bg-red-600", direction: "left", pos: -150 },
    { id: 2, color: "bg-blue-600", direction: "right", pos: -300 },
    { id: 3, color: "bg-green-600", direction: "up", pos: -450 },
    { id: 4, color: "bg-orange-500", direction: "down", pos: -600 },
  ]);

  // change traffic light every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setLight((prev) => (prev === "green" ? "red" : "green"));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // animate cars
  useEffect(() => {
    const interval = setInterval(() => {
      setCars((prevCars) =>
        prevCars.map((car) => {
          // stop cars if red light near center
          if (
            light === "red" &&
            ((car.direction === "left" && car.pos > -50 && car.pos < 150) ||
              (car.direction === "right" && car.pos > -50 && car.pos < 150) ||
              (car.direction === "up" && car.pos > -50 && car.pos < 150) ||
              (car.direction === "down" && car.pos > -50 && car.pos < 150))
          ) {
            return car;
          }

          // move cars
          let newPos = car.pos + 5;
          if (newPos > 600) newPos = -600; // loop back
          return { ...car, pos: newPos };
        })
      );
    }, 100);
    return () => clearInterval(interval);
  }, [light]);

  return (
    <div className="flex items-center justify-center h-screen bg-green-200">
      <div className="relative w-[600px] h-[600px] bg-green-300 rounded-lg overflow-hidden">
        {/* Roads */}
        <div className="absolute top-1/2 left-0 w-full h-32 -translate-y-1/2 bg-gray-300" />
        <div className="absolute left-1/2 top-0 h-full w-32 -translate-x-1/2 bg-gray-300" />

        {/* Intersection box (center lines) */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-32 h-32 border-4 border-yellow-400"></div>
        </div>

        {/* Traffic light */}
        <div className="absolute top-2 left-2 w-12 h-24 bg-black rounded flex flex-col justify-around items-center p-1 shadow-lg">
          <div
            className={`w-6 h-6 rounded-full ${
              light === "red" ? "bg-red-600" : "bg-red-900"
            }`}
          />
          <div
            className={`w-6 h-6 rounded-full ${
              light === "green" ? "bg-green-600" : "bg-green-900"
            }`}
          />
        </div>

        {/* Cars */}
        {cars.map((car) => (
          <div
            key={car.id}
            className={`absolute w-12 h-8 rounded ${car.color} shadow-lg`}
            style={{
              transform: `translate(${
                car.direction === "left"
                  ? 600 - car.pos
                  : car.direction === "right"
                  ? car.pos
                  : 284
              }px, ${
                car.direction === "up"
                  ? 600 - car.pos
                  : car.direction === "down"
                  ? car.pos
                  : 284
              }px)`,
            }}
          />
        ))}

        {/* CCTV Cameras (corners) */}
        <div className="absolute top-2 left-2 w-6 h-6 bg-gray-700 rounded-full animate-spin"></div>
        <div className="absolute top-2 right-2 w-6 h-6 bg-gray-700 rounded-full animate-spin"></div>
        <div className="absolute bottom-2 left-2 w-6 h-6 bg-gray-700 rounded-full animate-spin"></div>
        <div className="absolute bottom-2 right-2 w-6 h-6 bg-gray-700 rounded-full animate-spin"></div>
      </div>
    </div>
  );
}
