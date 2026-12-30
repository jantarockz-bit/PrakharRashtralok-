import React from 'react';
import { createRoot } from 'react-dom/client';
import VideoSection from './VideoSectionReact.jsx';

export function renderVideoSection() {
  setTimeout(() => {
    const container = document.getElementById('video-view');
    if (container && !container.dataset.reactMounted) {
      const root = createRoot(container);
      root.render(<VideoSection />);
      container.dataset.reactMounted = "true";
    }
  }, 0);
  
  return '';
}
