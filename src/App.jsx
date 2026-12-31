// Pablo - Copyright (c) 2026 H4D33D. All rights reserved.
// App.jsx: what you see in the window.

import { useEffect, useState } from 'react';
import About from './About.jsx';
import details from './details.js';
import { MenuBar, WindowButtons } from './MenuBar.jsx';
import PaintingSettings from './PaintingSettings.jsx';
import TimerBox from './TimerBox.jsx';
import logo from '../icons/logo-p.png';

const { isMac, run } = window.pablo;

export default function App() {
  const [exhibit, setExhibit] = useState({ folder: null, timer: 60, paintings: [] });
  const [selected, setSelected] = useState(null); // the right-clicked painting: { file }
  const [showAbout, setShowAbout] = useState(false);
  const [problem, setProblem] = useState('');     // shown when something couldn't be saved

  // Gets the paintings when the app opens, and again whenever something changes.
  useEffect(() => {
    window.pablo.getExhibit().then(setExhibit);
    window.pablo.onExhibit(setExhibit);
    window.pablo.onAbout(() => setShowAbout(true));
  }, []);

  const { folder, paintings } = exhibit;
  const painting = selected && paintings.find(painting => painting.file === selected.file);

  // Waits for a change to be saved, and shows the problem if there is one.
  async function save(change) {
    const { file, error } = await change;
    setProblem(error || '');
    if (file) setSelected(now => now && { ...now, file });
  }

  function openSettings(file) {
    setProblem('');
    setSelected({ file });
  }

  return (
    <>
      <header className={isMac ? 'top-bar is-mac' : 'top-bar'}>
        <div className="top-bar-left">
          {/* App's Top Bar Title. The logo is the P. Click it to open About */}
          <button className="app-title" aria-label="About Pablo" onClick={() => setShowAbout(true)}>
            <img src={logo} alt="" />ablo
          </button>
          {!isMac && <MenuBar />}
        </div>
        <div className="top-bar-right">
          {!painting && <span className="problem">{problem}</span>}
          {folder && (
            <TimerBox
              value={exhibit.timer}
              onChange={seconds => seconds && save(window.pablo.saveTimer(seconds))}
            />
          )}
          <button className="text-button" onClick={() => run('set-folder')}>Open Folder</button>
          <button
            className="text-button primary"
            disabled={!paintings.some(painting => !painting.missing)}
            onClick={() => window.pablo.startExhibit(null)}
          >
            Start Exhibit
          </button>
          {!isMac && <WindowButtons />}
        </div>
      </header>

      {/* Shown when there are no paintings */}
      {paintings.length === 0 && (
        <main className="welcome">
          <img src={logo} alt="Pablo logo" />
          <p>Welcome!</p>
        </main>
      )}

      {/* The grid of paintings: click to play, right-click for settings */}
      {paintings.length > 0 && (
        <main className="gallery">
          {paintings.map(painting => (
            <figure key={painting.file} onContextMenu={() => openSettings(painting.file)}>
              {painting.missing
                ? <div className="missing">Can’t find this painting</div>
                : <img
                    src={painting.url}
                    alt={painting.title || painting.name}
                    onClick={() => window.pablo.startExhibit(painting.file)}
                  />}
              <figcaption>
                {painting.title || painting.name}
                <p>{details(painting)}</p>
              </figcaption>
            </figure>
          ))}
        </main>
      )}

      {showAbout && <About onClose={() => setShowAbout(false)} />}

      {painting && (
        <PaintingSettings
          key={painting.file}
          painting={painting}
          mainTimer={exhibit.timer}
          problem={problem}
          save={save}
          onClose={() => { setSelected(null); setProblem(''); }}
        />
      )}
    </>
  );
}
