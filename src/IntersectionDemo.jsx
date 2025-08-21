import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

/* ---------------- Traffic light controller ---------------- */

const PHASES = [
  { name: "EW_GREEN", ms: 6000 },
  { name: "EW_YELLOW", ms: 2000 },
  { name: "ALL_RED", ms: 800 },
  { name: "NS_GREEN", ms: 6000 },
  { name: "NS_YELLOW", ms: 2000 },
  { name: "ALL_RED", ms: 800 },
];

function useTrafficController() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setTimeout(
      () => setIdx((i) => (i + 1) % PHASES.length),
      PHASES[idx].ms
    );
    return () => clearTimeout(t);
  }, [idx]);

  const phase = PHASES[idx].name;

  const allowEW = phase === "EW_GREEN" || phase === "EW_YELLOW";
  const allowNS = phase === "NS_GREEN" || phase === "NS_YELLOW";

  return { phase, allowEW, allowNS };
}

/* ---------------- Helpers ---------------- */

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------------- Main Scene ---------------- */

export default function IntersectionDemo() {
  const controller = useTrafficController();

  return (
    <div className="w-full h-screen bg-neutral-100 flex items-center justify-center p-4">
      <div className="relative w-[900px] h-[600px] rounded-2xl overflow-hidden shadow-xl">
        {/* Grass / surroundings */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-200 via-green-100 to-green-200" />

        {/* Roads - cross layout */}
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[210px] bg-neutral-700" />
        <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[210px] bg-neutral-700" />

        {/* Lane markings - horizontal (two dashed lines) */}
        <DashH top="45%" />
        <DashH top="55%" />

        {/* Lane markings - vertical (two dashed lines) */}
        <DashV left="45%" />
        <DashV left="55%" />

        {/* Cameras (4 corners) */}
        <Camera x={90} y={90} rotate={40} />
        <Camera x={810} y={90} rotate={-40} />
        <Camera x={90} y={510} rotate={130} />
        <Camera x={810} y={510} rotate={-130} />

        {/* Stop lines (visual hint only) */}
        <div className="absolute left-[430px] top-[250px] w-6 h-100 bg-white/10" />
        <div className="absolute left-[470px] top-[250px] w-6 h-100 bg-white/10" />

        {/* Cars (they know when to stop/go via controller) */}
        {/* Red car: left -> right on upper lane */}
        <CarMover
          axis="x"
          y={235}
          start={-200}
          end={980}
          stopAt={430}
          dir="forward" // increasing x
          canGo={controller.allowEW}
        >
          <Car color="#ef4444" label="red" />
        </CarMover>

        {/* Blue car: right -> left on lower lane */}
        <CarMover
          axis="x"
          y={335}
          start={980}
          end={-220}
          stopAt={470}
          dir="backward" // decreasing x
          canGo={controller.allowEW}
        >
          <Car color="#3b82f6" label="blue" />
        </CarMover>

        {/* Green hatchback: bottom -> top on left lane */}
        <CarMover
          axis="y"
          x={335}
          start={700}
          end={-200}
          stopAt={470}
          dir="backward" // decreasing y
          canGo={controller.allowNS}
        >
          <Car color="#22c55e" label="green" />
        </CarMover>

        {/* Orange van: top -> bottom on right lane */}
        <CarMover
          axis="y"
          x={535}
          start={-180}
          end={740}
          stopAt={330}
          dir="forward" // increasing y
          canGo={controller.allowNS}
        >
          <Van color="#f59e0b" label="orange" />
        </CarMover>

        {/* Subtle center highlight */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-xl ring-4 ring-white/20 pointer-events-none" />

        {/* Tiny HUD to see controller phase */}
        <div className="absolute right-3 top-3 text-xs font-medium bg-white/80 rounded-md px-3 py-1">
          Phase: {controller.phase}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Decorative bits ---------------- */

function DashH({ top }) {
  return (
    <div
      className="absolute left-0 right-0 h-1"
      style={{
        top,
        backgroundImage:
          "repeating-linear-gradient(90deg, white 0 30px, transparent 30px 60px)",
      }}
    />
  );
}

function DashV({ left }) {
  return (
    <div
      className="absolute top-0 bottom-0 w-1"
      style={{
        left,
        backgroundImage:
          "repeating-linear-gradient(180deg, white 0 30px, transparent 30px 60px)",
      }}
    />
  );
}

function Camera({ x, y, rotate }) {
  return (
    <div className="absolute" style={{ left: x - 16, top: y - 16 }}>
      <div className="w-2 h-16 bg-neutral-800 mx-auto rounded" />
      <div
        className="relative w-16 h-8 bg-white rounded-md shadow transform origin-left -mt-2"
        style={{ transform: `rotate(${rotate}deg)` }}
      >
        <div className="absolute right-1 top-1 w-6 h-6 bg-neutral-900 rounded-full" />
        <motion.span
          className="absolute left-1 top-1 w-2 h-2 rounded-full bg-red-500"
          animate={{ opacity: [1, 0.2, 1] }}
          transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
        />
      </div>
    </div>
  );
}

/* ---------------- Vehicle movers ---------------- */

/**
 * CarMover handles continuous looping movement with stopping at a stop line.
 * axis: "x" or "y"
 * dir: "forward" (increasing) or "backward" (decreasing)
 * canGo: boolean from controller (true when this axis has green/yellow)
 * stopAt: pixel position along the axis where the stop line is
 */
function CarMover({ axis, dir, start, end, stopAt, canGo, x, y, children }) {
  const [pos, setPos] = useState(start);

  // speeds in px per second
  const speed = 90; // cruise
  const dt = 16; // ms per tick (~60fps)
  const step = (speed * dt) / 1000;

  // Helper: is car approaching the stop line?
  const approaching = useMemo(() => {
    if (axis === "x") {
      return dir === "forward" ? (p) => p < stopAt : (p) => p > stopAt;
    }
    return dir === "forward" ? (p) => p < stopAt : (p) => p > stopAt;
  }, [axis, dir, stopAt]);

  // Helper: passed the end -> loop
  const beyondEnd = useMemo(() => {
    return dir === "forward" ? (p) => p > end : (p) => p < end;
  }, [dir, end]);

  // Movement tick
  useEffect(() => {
    const id = setInterval(() => {
      setPos((p) => {
        // loop when beyond end
        if (beyondEnd(p)) return start;

        // can go -> move
        if (canGo) {
          return dir === "forward" ? p + step : p - step;
        }

        // red -> allow approach until stop line, then hold
        if (approaching(p)) {
          const next = dir === "forward" ? p + step : p - step;
          // don't cross the stop line while red
          return dir === "forward" ? Math.min(next, stopAt) : Math.max(next, stopAt);
        }

        // already past stop line during red (inside the box) -> keep moving out
        return dir === "forward" ? p + step : p - step;
      });
    }, dt);
    return () => clearInterval(id);
  }, [approaching, beyondEnd, canGo, dir, start, step]);

  const style =
    axis === "x"
      ? { transform: `translate(${Math.round(pos)}px, ${y}px)` }
      : { transform: `translate(${x}px, ${Math.round(pos)}px)` };

  return (
    <div className="absolute will-change-transform" style={style}>
      {children}
    </div>
  );
}

/* ---------------- Vehicle shapes ---------------- */

function Car({ color, label }) {
  return (
    <div
      className="relative"
      aria-label={`${label} car`}
      style={{ width: 88, height: 48 }}
    >
      <div
        className="absolute inset-0 rounded-xl shadow-md"
        style={{ backgroundColor: color }}
      />
      <div
        className="absolute left-3 top-2 right-3 h-6 rounded-md"
        style={{ background: "rgba(255,255,255,0.35)" }}
      />
      <div className="absolute -bottom-2 left-4 w-5 h-5 rounded-full bg-black" />
      <div className="absolute -bottom-2 right-4 w-5 h-5 rounded-full bg-black" />
      <div className="absolute -left-1 top-3 w-2 h-4 rounded bg-black/20" />
      <div className="absolute -right-1 top-3 w-2 h-4 rounded bg-black/20" />
    </div>
  );
}

function Van({ color, label }) {
  return (
    <div
      className="relative"
      aria-label={`${label} van`}
      style={{ width: 120, height: 70 }}
    >
      <div
        className="absolute inset-0 rounded-xl shadow-md"
        style={{ backgroundColor: color }}
      />
      <div
        className="absolute left-3 top-3 w-16 h-10 rounded-md"
        style={{ background: "rgba(255,255,255,0.35)" }}
      />
      <div className="absolute -bottom-3 left-6 w-7 h-7 rounded-full bg-black" />
      <div className="absolute -bottom-3 right-6 w-7 h-7 rounded-full bg-black" />
    </div>
  );
}
