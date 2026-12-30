import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';

export default function AdBanner() {
  const adRef = useRef(null);

  useEffect(() => {
    const el = adRef.current;
    if (!el) return;

    if (el.getAttribute('data-adsbygoogle-status')) {
      return;
    }

    const pushAd = () => {
      if (el && el.clientWidth > 0 && !el.getAttribute('data-adsbygoogle-status')) {
        try {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch (e) {
          console.error('AdSense error', e);
        }
      }
    };

    if (el.clientWidth > 0) {
      requestAnimationFrame(() => {
        pushAd();
      });
    } else {
      let observer = null;
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver((entries) => {
          for (let entry of entries) {
            if (entry.contentRect && entry.contentRect.width > 0) {
              pushAd();
              if (observer) {
                observer.disconnect();
                observer = null;
              }
            }
          }
        });
        observer.observe(el);
      } else {
        const timer = setTimeout(() => {
          pushAd();
        }, 300);
        return () => clearTimeout(timer);
      }

      return () => {
        if (observer) {
          observer.disconnect();
        }
      };
    }
  }, []);

  return (
    <div className="w-full my-6 bg-[#f4f4f4] py-4 flex flex-col items-center border-y border-gray-200" style={{ borderRadius: 'var(--card-radius, 16px)', boxShadow: 'var(--shadow)' }}>
      <span className="text-[10px] text-gray-400 uppercase tracking-widest mb-2 font-semibold">Advertisement</span>
      <div className="min-h-[100px] w-full flex justify-center overflow-hidden">
        <ins ref={adRef}
             className="adsbygoogle"
             style={{ display: 'block', textAlign: 'center', width: '100%', minWidth: '250px' }}
             data-ad-layout="in-article"
             data-ad-format="fluid"
             data-ad-client="ca-pub-6742963793618992"
             data-ad-slot="XXXXXXXXXX"></ins>
      </div>
    </div>
  );
}

export function mountAdBanner(elementId) {
  const container = document.getElementById(elementId);
  if (container && !container.dataset.reactMounted) {
    const root = createRoot(container);
    root.render(<AdBanner />);
    container.dataset.reactMounted = "true";
  }
}
