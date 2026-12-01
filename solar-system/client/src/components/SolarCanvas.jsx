import { useEffect, useRef } from 'react';
import { createScene } from '../three/createScene.js';

export default function SolarCanvas({ planets, speed, paused, wireframe, onDay }) {
  const containerRef = useRef(null);
  const engineRef = useRef(null);
  const onDayRef = useRef(onDay);
  onDayRef.current = onDay;

  useEffect(() => {
    const engine = createScene(containerRef.current, {
      initialPlanets: planets,
      initialOptions: { speed, paused, wireframe },
      onDay: (d) => onDayRef.current?.(d),
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setOptions({ speed, paused, wireframe });
  }, [speed, paused, wireframe]);

  useEffect(() => {
    if (Array.isArray(planets) && planets.length > 0) {
      engineRef.current?.setPlanets(planets);
    }
  }, [planets]);

  return <div ref={containerRef} className="scene" />;
}