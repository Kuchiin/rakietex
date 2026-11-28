import * as THREE from 'three';
import { COLORS } from '../theme.js';

const ORBIT_RADIUS = 7;

/**
 * Silnik symulacji, niezależny od Reacta.
 * Zwraca { setOptions, dispose }.
 *  - setOptions({ speed, paused, wireframe })
 *  - onDay(dayNumber) wołane kilka razy na sekundę
 */
export function createScene(container, { onDay } = {}) {
  const opts = { speed: 1, paused: false, wireframe: false };

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.bg);

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 500);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Światła (od r155 jednostki są fizyczne, stąd mnożenie przez PI)
  scene.add(new THREE.AmbientLight(COLORS.blue, 0.35 * Math.PI));
  scene.add(new THREE.PointLight(COLORS.white, 1.4 * Math.PI, 0, 0));

  // Test silnika: kanciasta kula
  const star = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2, 1),
    new THREE.MeshLambertMaterial({
      color: COLORS.orange,
      emissive: COLORS.orange,
      emissiveIntensity: 0.55,
      flatShading: true,
    })
  );
  scene.add(star);

  // Planeta testowa i jej orbita
  const planet = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.55, 0),
    new THREE.MeshLambertMaterial({ color: COLORS.blue, flatShading: true })
  );
  scene.add(planet);

  const orbitPoints = [];
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    orbitPoints.push(new THREE.Vector3(Math.cos(a) * ORBIT_RADIUS, 0, Math.sin(a) * ORBIT_RADIUS));
  }
  scene.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(orbitPoints),
      new THREE.LineBasicMaterial({ color: COLORS.white, transparent: true, opacity: 0.22 })
    )
  );

  // Gwiazdy w tle
  const starPositions = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) {
    const u = Math.random() * 2 - 1;
    const t = Math.random() * Math.PI * 2;
    const r = 150 + Math.random() * 100;
    const s = Math.sqrt(1 - u * u);
    starPositions.set([r * s * Math.cos(t), r * u, r * s * Math.sin(t)], i * 3);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMaterial = new THREE.PointsMaterial({
    color: COLORS.white, size: 1.5, sizeAttenuation: false, transparent: true, opacity: 0.7,
  });
  scene.add(new THREE.Points(starGeometry, starMaterial));

  // Kamera orbitalna: przeciąganie = obrót, kółko = zoom
  const cam = { yaw: 0.4, pitch: 0.45, dist: 17 };
  let dragging = false, lastX = 0, lastY = 0;
  const canvas = renderer.domElement;

  const onDown = (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); };
  const onMove = (e) => {
    if (!dragging) return;
    cam.yaw -= (e.clientX - lastX) * 0.006;
    cam.pitch = Math.max(-1.4, Math.min(1.4, cam.pitch + (e.clientY - lastY) * 0.006));
    lastX = e.clientX; lastY = e.clientY;
  };
  const onUp = () => { dragging = false; };
  const onWheel = (e) => {
    e.preventDefault();
    cam.dist = Math.max(5, Math.min(60, cam.dist * (1 + e.deltaY * 0.001)));
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  // Pętla
  const clock = new THREE.Clock();
  let angle = 0, day = 0, sinceTick = 0, raf;

  const loop = () => {
    raf = requestAnimationFrame(loop);
    const dt = clock.getDelta();

    if (!opts.paused) {
      const k = dt * opts.speed;
      angle += k * 0.5;
      day += k * 30;
      star.rotation.y += k * 0.2;
    }
    planet.position.set(Math.cos(angle) * ORBIT_RADIUS, 0, Math.sin(angle) * ORBIT_RADIUS);
    planet.rotation.y += dt * 0.8;

    camera.position.set(
      Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist,
      Math.sin(cam.pitch) * cam.dist,
      Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist
    );
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);

    sinceTick += dt;
    if (sinceTick > 0.25) { sinceTick = 0; onDay?.(Math.floor(day)); }
  };
  loop();

  return {
    setOptions(next) {
      Object.assign(opts, next);
      star.material.wireframe = planet.material.wireframe = opts.wireframe;
    },
    dispose() {
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('wheel', onWheel);
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
      renderer.dispose();
      container.removeChild(canvas);
    },
  };
}
