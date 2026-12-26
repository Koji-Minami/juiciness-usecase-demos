import { useEffect, useState } from 'react';

type Spark = { id: number; x: number; y: number };

export function CursorTrail() {
  const [sparks, setSparks] = useState<Spark[]>([]);

  useEffect(() => {
    let nextId = 0;
    const onMove = (event: MouseEvent) => {
      const spark = { id: nextId++, x: event.clientX, y: event.clientY };
      setSparks((current) => [...current.slice(-18), spark]);
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[60]">
      {sparks.map((spark) => (
        <span
          key={spark.id}
          className="juicy-cursor-spark absolute text-amber-400"
          style={{ left: spark.x, top: spark.y }}
        >
          ✦
        </span>
      ))}
    </div>
  );
}
