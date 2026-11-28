# Symulacja układu słonecznego (Vite + React + three.js)

```bash
npm install
npm run dev      # serwer deweloperski
npm run build    # produkcja → dist/
```

## Struktura

- `src/three/createScene.js` – silnik THREE (scena, kamera, pętla), bez zależności od Reacta
- `src/components/SolarCanvas.jsx` – cienki wrapper: tworzy silnik i przekazuje mu opcje
- `src/components/` – UI w stylu Anno 2205: `TopBar`, `ProfileWindow`, `Tabs`, `StatRow`
- `src/theme.js` – kolory sceny; `src/styles.css` – kolory UI (zmienne CSS)

Nowe ciała niebieskie dodajesz w `createScene.js` (obok `planet`).
