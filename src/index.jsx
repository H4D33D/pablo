// Pablo - Copyright (c) 2026 H4D33D. All rights reserved.
// index.jsx: puts the React app on the page.

import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import Exhibit from './Exhibit.jsx';
import './style.css';

const page = window.location.hash === '#exhibit' ? <Exhibit /> : <App />;
createRoot(document.getElementById('root')).render(page);