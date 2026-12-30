// Pablo - Copyright (c) 2026 H4D33D. All rights reserved.
// TimerBox.jsx: a box for seconds, with the s inside it. Only takes numbers.

import { useState } from 'react';

export default function TimerBox({ value, onChange, placeholder }) {
  const [typing, setTyping] = useState(null); // what's being typed, or null when you're not typing

  function type(event) {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 5);
    setTyping(digits);
    onChange(Number(digits) || null);
  }

  return (
    <label className="timer">
      <input
        className="seconds"
        type="text"
        value={typing ?? value ?? ''}
        placeholder={placeholder}
        onChange={type}
        onBlur={() => setTyping(null)}
      />
      <span>s</span>
    </label>
  );
}
