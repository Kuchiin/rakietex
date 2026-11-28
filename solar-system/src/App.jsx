import { useState } from 'react';
import SolarCanvas from './components/SolarCanvas.jsx';
import TopBar from './components/TopBar.jsx';
import ProfileWindow from './components/ProfileWindow.jsx';

export default function App() {
  const [open, setOpen] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const [day, setDay] = useState(0);

  const sim = { speed, setSpeed, paused, setPaused, wireframe, setWireframe };

  return (
    <>
      <SolarCanvas speed={speed} paused={paused} wireframe={wireframe} onDay={setDay} />
      <TopBar day={day} speed={speed} bodies={2} />
      {open ? (
        <ProfileWindow sim={sim} onClose={() => setOpen(false)} />
      ) : (
        <button className="btn reopen" onClick={() => setOpen(true)}>Profil układu</button>
      )}
    </>
  );
}
