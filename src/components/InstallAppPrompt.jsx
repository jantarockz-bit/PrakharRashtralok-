import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

function InstallAppPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallBtn, setShowInstallBtn] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    setIsStandalone(standalone);

    if (standalone) return;

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallBtn(true);
    };

    const handleAppInstalled = () => {
      setShowInstallBtn(false);
      setDeferredPrompt(null);
      console.log('App installed successfully');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    
    deferredPrompt.prompt();
    
    const choiceResult = await deferredPrompt.userChoice;
    if (choiceResult.outcome === 'accepted') {
      setShowInstallBtn(false);
    }
    setDeferredPrompt(null);
  };

  if (isStandalone || !showInstallBtn) return null;

  return (
    <div className="fixed bottom-24 left-0 right-0 flex justify-center z-[150] pointer-events-none">
      <button 
        onClick={handleInstallClick}
        className="pointer-events-auto bg-[#d32f2f] text-white font-bold py-3 px-6 rounded-full shadow-[0_4px_12px_rgba(211,47,47,0.3)] flex items-center gap-2 transform transition-transform hover:scale-105 active:scale-95"
      >
        <span>⬇️</span> Download App
      </button>
    </div>
  );
}

export function initInstallAppPrompt() {
  setTimeout(() => {
    const container = document.getElementById('install-app-prompt');
    if (container && !container.dataset.reactMounted) {
      const root = createRoot(container);
      root.render(<InstallAppPrompt />);
      container.dataset.reactMounted = "true";
    }
  }, 0);
}
