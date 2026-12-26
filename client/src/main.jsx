import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { startSignatureMotion } from './signature-motion.js';
import './styles.css';
import 'leaflet/dist/leaflet.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

startSignatureMotion({
  scene: 'radar', colors: ['#3ee6c4', '#ffb547', '#ff5d73'], strength: 0.55,
  reveal: 'main section, main article, aside section',
  tilt: 'main article',
});
