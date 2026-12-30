// Pablo - Copyright (c) 2026 H4D33D. All rights reserved.
// PaintingSettings.jsx: the popup that opens when you right-click a painting.

import { useEffect, useRef, useState } from 'react';
import TimerBox from './TimerBox.jsx';

const DISPLAYS = [
  { value: 'fit', label: 'Fit' },
  { value: 'fill', label: 'Fill' },
  { value: 'stretch', label: 'Stretch' }
];

export default function PaintingSettings({ painting, mainTimer, problem, save, onClose }) {
  const { file, name, url, directory, missing, display, timer } = painting;
  const [newName, setNewName] = useState(name);
  const [big, setBig] = useState(false); // the painting is filling the window
  const popup = useRef(null);

  // The X, clicking outside, or pressing Esc closes it. If the painting is big, Esc closes that first.
  useEffect(() => {
    const onDown = event => { if (!popup.current.contains(event.target)) onClose(); };
    const onKey = event => { if (event.key === 'Escape') big ? setBig(false) : onClose(); };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, big]);

  const change = settings => save(window.pablo.savePainting(file, { display, timer, ...settings }));

  function rename(event) {
    event.preventDefault();
    save(window.pablo.renamePainting(file, newName));
  }

  return (
    <div className="popup" ref={popup}>
      <button className="round-button close" aria-label="Close settings" onClick={onClose}>
        <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M 2 2 L 10 10 M 10 2 L 2 10" />
        </svg>
      </button>

      {/* The painting being edited */}
      <div className="popup-painting">
        {missing ? <p>Can’t find this painting</p> : <img src={url} alt={name} onClick={() => setBig(true)} />}
      </div>

      {/* The painting filling the whole window. Click it to go back */}
      {big && <img className="big-painting" src={url} alt={name} onClick={() => setBig(false)} />}

      <div className="popup-settings">
        <form className="row" onSubmit={rename}>
          <span>Name</span>
          <input value={newName} disabled={missing} onChange={event => setNewName(event.target.value)} />
          <button className="text-button" disabled={missing || newName.trim() === name}>Rename</button>
        </form>

        <div className="row">
          <span>Directory</span>
          <p className="directory">{directory}</p>
          <button className="text-button" onClick={() => save(window.pablo.changeDirectory(file))}>Change…</button>
        </div>

        <div className="row">
          <span>Display</span>
          {DISPLAYS.map(({ value, label }) => (
            <button
              key={value}
              className={value === display ? 'text-button primary' : 'text-button'}
              onClick={() => change({ display: value })}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="row">
          <span>Timer</span>
          <TimerBox
            value={timer}
            placeholder={String(mainTimer)}
            onChange={seconds => change({ timer: seconds })}
          />
        </div>

        <div className="row">
          <p className="problem">{problem}</p>
          <button className="text-button" onClick={() => change({ display: 'fit', timer: null })}>Reset</button>
        </div>
      </div>
    </div>
  );
}
