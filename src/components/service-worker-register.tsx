'use client';
import { useEffect } from 'react';
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    void navigator.serviceWorker.register('/sw.js').catch(() => {
      // The website remains fully usable when service workers are unavailable.
    });
  }, []);
  return null;
}