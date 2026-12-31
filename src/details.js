// Pablo - Copyright (c) 2026 H4D33D. All rights reserved.
// details.js: the line under a painting's title, such as "Jane Doe, 1912, French".

export default function details({ artist, year, origin }) {
  return [artist, year, origin].filter(Boolean).join(', '); // skips the empty ones
}
