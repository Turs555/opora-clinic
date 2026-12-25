import { hydrate } from 'preact';
import { App } from './App.tsx';
import './index.css';

const root = document.getElementById('root');
if (root) {
  hydrate(<App />, root);
}

if (typeof window !== 'undefined' && 'serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Non-blocking SW registration
    });
  });
}
