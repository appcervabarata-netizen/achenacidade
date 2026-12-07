import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined') {
  const win = window as unknown as {
    __deferredPWAInstallPrompt?: Event | null;
    gm_authFailure?: () => void;
  };

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    win.__deferredPWAInstallPrompt = event;
    window.dispatchEvent(new CustomEvent('achenacidade-pwa-prompt-ready'));
  });

  window.addEventListener('appinstalled', () => {
    win.__deferredPWAInstallPrompt = null;
  });

  win.gm_authFailure = () => {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  };
  const origError = console.error;
  console.error = (...args: unknown[]) => {
    origError.apply(console, args);
    const msg = args.map((a) => String(a)).join(' ');
    if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  };
}

if ('serviceWorker' in navigator) {
  registerSW({
    immediate: true,
    onRegisterError(error) {
      console.warn('Falha ao registrar Service Worker PWA:', error);
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);

