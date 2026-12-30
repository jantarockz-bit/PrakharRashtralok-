import React from 'react';
import { createRoot } from 'react-dom/client';
import EPaper from './EPaperReact.jsx';

export function renderEPaperSection() {
  setTimeout(() => {
    const container = document.getElementById('epaper-view');
    if (container && !container.dataset.reactMounted) {
      const root = createRoot(container);
      root.render(<EPaper />);
      container.dataset.reactMounted = "true";
    }
  }, 0);
  
  return '';
}
