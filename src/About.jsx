// Pablo - Copyright (c) 2026 H4D33D. All rights reserved.
// About.jsx: opens when you click the title, or Help > About Pablo.

import { useEffect } from 'react';
import { version } from '../package.json';
import logo from '../icons/logo.png';

export default function About({ onClose }) {
  // Esc closes it.
  useEffect(() => {
    const onKey = event => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="dialog" onClick={event => event.stopPropagation()}>
        <img src={logo} alt="Pablo logo" />
        <h2>Pablo</h2>
        <p>
          Version {version}
          <br />Turn any screen into an art exhibit
          <br />
          <br />Created By: Hadeed Fawad (H4D33D)
          <br /><button className="link" onClick={() => window.pablo.run('github')}>github.com/H4D33D/pablo</button>
        </p>
        <button className="text-button" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
