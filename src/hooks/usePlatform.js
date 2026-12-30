import { useState, useEffect } from 'react';

export const usePlatform = () => {
  const [os, setOs] = useState('android'); // default to android (MD3)

  useEffect(() => {
    const userAgent = window.navigator.userAgent || window.navigator.vendor || window.opera;
    if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) {
      setOs('ios');
    } else if (/Mac/.test(userAgent) && 'ontouchend' in document) {
      setOs('ios'); // iPad Pro case
    } else {
      setOs('android');
    }
  }, []);

  return os;
};
