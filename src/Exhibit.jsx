// Pablo - Copyright (c) 2026 H4D33D. All rights reserved.
// Exhibit.jsx: one painting full screen, moving on with a timer.

import { useEffect, useState } from 'react';
import details from './details.js';

export default function Exhibit() {
  const [show, setShow] = useState(null);
  const [slide, setSlide] = useState({ current: 0, last: null, step: 0, turn: 0 });
  const [paused, setPaused] = useState(false);
  const [moving, setMoving] = useState(false);

  // Goes forward (1) or back (-1), and loops around at the ends.
  // It remembers the last painting, so that one can slide out as the new one slides in.
  function move(step) {
    const total = show.paintings.length;
    if (total < 2) return;
    setSlide(({ current, turn }) => ({
      current: (current + step + total) % total, last: current, step, turn: turn + 1
    }));
  }

  // When the exhibit opens, ask for the paintings. After that, keep up with any changes.
  useEffect(() => {
    const isHere = painting => !painting.missing;
    window.pablo.getExhibit().then(found => {
      const paintings = found.paintings.filter(isHere);
      const start = paintings.findIndex(painting => painting.file === found.start);
      setShow({ ...found, paintings });
      setSlide({ current: Math.max(0, start), last: null, step: 0, turn: 0 });
    });
    window.pablo.onExhibit(found => {
      setShow({ ...found, paintings: found.paintings.filter(isHere) });
    });
  }, []);

  // The painting on screen. If paintings were removed, go back to the first one.
  const painting = show && (show.paintings[slide.current] || show.paintings[0]);
  const last = show && show.paintings[slide.last];

  // The timer for the next painting: its own, or the main one.
  useEffect(() => {
    if (!painting || paused) return;
    const timer = setTimeout(() => move(1), (painting.timer || show.timer) * 1000);
    return () => clearTimeout(timer);
  }, [show, slide, paused]);

  // The keys.
  useEffect(() => {
    if (!show) return;
    function onKey(event) {
      if (event.key === 'ArrowRight') move(1);
      if (event.key === 'ArrowLeft') move(-1);
      if (event.key === 'Escape') window.close();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [show]);

  // Shows the label, the buttons and the cursor when the mouse moves, then hides them after 2 seconds.
  useEffect(() => {
    let timer = null;
    let last = null; // where the mouse was, so only a real move counts
    function onMove(event) {
      const place = `${event.screenX},${event.screenY}`;
      if (last !== null && place !== last) {
        setMoving(true);
        clearTimeout(timer);
        timer = setTimeout(() => setMoving(false), 2000);
      }
      last = place;
    }
    window.addEventListener('mousemove', onMove);
    return () => {
      window.removeEventListener('mousemove', onMove);
      clearTimeout(timer);
    };
  }, []);

  if (!show) return null;
  return (
    <div className={moving ? 'exhibit is-moving' : 'exhibit'}>
      {/* Forward: out to the left, in from the right. Back is the other way around */}
      {last && (
        <img
          key={`out ${slide.turn}`}
          className={`${last.display} ${slide.step === 1 ? 'out-left' : 'out-right'}`}
          src={last.url}
          alt=""
        />
      )}
      {painting && (
        <img
          key={slide.turn}
          className={`${painting.display} ${['in-left', '', 'in-right'][slide.step + 1]}`}
          src={painting.url}
          alt={painting.title || painting.name}
        />
      )}

      {/* The label, which shows and hides with the buttons */}
      {painting && (
        <div className="exhibit-label">
          {painting.title || painting.name}
          <p>{details(painting)}</p>
        </div>
      )}

      {/* preventDefault keeps the keyboard from pressing the button you clicked last */}
      <div className="exhibit-buttons" onMouseDown={event => event.preventDefault()}>
        <button
          className={paused ? 'round-button is-paused' : 'round-button'}
          aria-label={paused ? 'Play' : 'Pause'}
          onClick={() => setPaused(!paused)}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
            <path d={paused ? 'M 3 1 L 11 6 L 3 11 Z' : 'M 2 1 H 5 V 11 H 2 Z M 7 1 H 10 V 11 H 7 Z'} />
          </svg>
        </button>
        <button className="round-button close" aria-label="Close exhibit" onClick={() => window.close()}>
          <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M 2 2 L 10 10 M 10 2 L 2 10" />
          </svg>
        </button>
      </div>
    </div>
  );
}