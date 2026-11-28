import { useEffect, useRef } from 'react';
import { createScene } from '../three/createScene.js';

export default function SolarCanvas({ speed, paused, wireframe, onDay }) {
  const containerRef = useRef(null);
  const engineRef = useRef(null);
  const onDayRef = useRef(onDay);
  onDayRef.current = onDay;

  // Silnik tworzony raz
  useEffect(() => {
    const engine = createScene(containerRef.current, { onDay: (d) => onDayRef.current?.(d) });
    engineRef.current = engine;
    return () => engine.dispose();
  }, []);

  // Opcje przekazywane do silnika przy każdej zmianie
  useEffect(() => {
    engineRef.current?.setOptions({ speed, paused, wireframe });
  }, [speed, paused, wireframe]);

  return <div ref={containerRef} className="scene" />;
}
