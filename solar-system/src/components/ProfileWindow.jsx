import { useState } from 'react';
import Tabs from './Tabs.jsx';
import StatRow from './StatRow.jsx';

const TAB_NAMES = ['Symulacja', 'Ciała', 'Ustawienia'];

function SimulationTab({ speed, setSpeed, paused, setPaused }) {
  return (
    <>
      <p className="name">Układ testowy</p>
      <p className="sub">Silnik: three.js</p>
      <div className="bar">
        <i style={{ width: '12%' }} />
        <span>Kompletność układu 12%</span>
      </div>
      <StatRow label="Prędkość symulacji">
        <input type="range" min="0.1" max="10" step="0.1" value={speed}
          onChange={(e) => setSpeed(+e.target.value)} />
      </StatRow>
      <StatRow label="Mnożnik" accent>{speed.toFixed(1)}x</StatRow>
      <StatRow label="Stan">
        <button className={'btn' + (paused ? ' on' : '')} onClick={() => setPaused(!paused)}>
          {paused ? 'Wznów' : 'Pauza'}
        </button>
      </StatRow>
    </>
  );
}

function BodiesTab() {
  return (
    <>
      <StatRow label="Gwiazda" accent>Słońce (test)</StatRow>
      <StatRow label="Planety">1 / 8</StatRow>
      <StatRow label="Księżyce">0 / 0</StatRow>
      <StatRow label="Modele">Icosahedron, low-poly</StatRow>
    </>
  );
}

function SettingsTab({ wireframe, setWireframe }) {
  return (
    <>
      <StatRow label="Siatka (wireframe)">
        <button className={'btn' + (wireframe ? ' on' : '')} onClick={() => setWireframe(!wireframe)}>
          {wireframe ? 'Włączona' : 'Wyłączona'}
        </button>
      </StatRow>
      <StatRow label="Sterowanie">przeciągnij – obrót, kółko – zoom</StatRow>
    </>
  );
}

export default function ProfileWindow({ sim, onClose }) {
  const [tab, setTab] = useState(0);
  return (
    <section className="window">
      <h1>Profil układu</h1>
      <button className="close" onClick={onClose} aria-label="Zamknij">✕</button>
      <Tabs items={TAB_NAMES} active={tab} onChange={setTab} />
      <div className="content">
        {tab === 0 && <SimulationTab {...sim} />}
        {tab === 1 && <BodiesTab />}
        {tab === 2 && <SettingsTab {...sim} />}
      </div>
    </section>
  );
}
