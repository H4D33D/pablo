// Pablo - Copyright (c) 2026 H4D33D. All rights reserved.
// MenuBar.jsx: the menus and window buttons in the top bar on Windows and Linux.
// (On a Mac, the menus are at the top of the screen instead.)

import { useEffect, useState } from 'react';

const MENUS = {
  File: [
    { label: 'New Folder…', shortcut: 'Ctrl+N', action: 'new-folder' },
    { label: 'Set Folder…', shortcut: 'Ctrl+O', action: 'set-folder' },
    { label: 'Add Paintings…', action: 'add-paintings' },
    { label: 'Clear Folder', action: 'clear-folder' },
    { label: 'Exit', action: 'close' }
  ],
  Edit: [
    { label: 'Cut', shortcut: 'Ctrl+X', action: 'cut' },
    { label: 'Copy', shortcut: 'Ctrl+C', action: 'copy' },
    { label: 'Paste', shortcut: 'Ctrl+V', action: 'paste' },
    { label: 'Select All', shortcut: 'Ctrl+A', action: 'select-all' }
  ],
  Help: [
    { label: 'About Pablo', action: 'about' }
  ]
};

// Keeps the cursor in the timer box, so Edit > Paste knows where to paste.
const keepFocus = event => event.preventDefault();

export function MenuBar() {
  const [open, setOpen] = useState(null); // the name of the open menu

  // Clicking anywhere else, or pressing Esc, closes the menu.
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(null);
    const onKey = event => { if (event.key === 'Escape') close(); };
    window.addEventListener('click', close);
    window.addEventListener('blur', close);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('blur', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <nav className="menu-bar">
      {Object.entries(MENUS).map(([name, items]) => (
        <div key={name}>
          <button
            className={open === name ? 'menu-title is-open' : 'menu-title'}
            onMouseDown={keepFocus}
            onClick={() => setOpen(open === name ? null : name)}
            onMouseEnter={() => open && setOpen(name)}
          >
            {name}
          </button>

          {open === name && (
            <div className="menu-dropdown">
              {items.map(item => (
                <button
                  key={item.label}
                  className="menu-item"
                  onMouseDown={keepFocus}
                  onClick={() => window.pablo.run(item.action)}
                >
                  {item.label}
                  <span>{item.shortcut}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </nav>
  );
}

// Minimize, maximize and close.
export function WindowButtons() {
  return (
    <div className="window-buttons">
      <WindowButton name="minimize" path="M 2 6 L 10 6" />
      <WindowButton name="maximize" path="M 2.5 2.5 L 9.5 2.5 L 9.5 9.5 L 2.5 9.5 Z" />
      <WindowButton name="close" path="M 2 2 L 10 10 M 10 2 L 2 10" />
    </div>
  );
}

function WindowButton({ name, path }) {
  return (
    <button className={`round-button is-${name}`} aria-label={name} onClick={() => window.pablo.run(name)}>
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <path d={path} />
      </svg>
    </button>
  );
}
