import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';
import App from './App';
import { ErrorBoundary } from './components/chrome/ErrorBoundary';

// Temporary GPU crash test switches: ?nowebgl and/or ?noblur
const gpuTest = new URLSearchParams(window.location.search);
if (gpuTest.has('nowebgl')) {
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
    return /webgl/i.test(type) ? null : Reflect.apply(original, this, [type, ...rest]);
  } as typeof original;
}
if (gpuTest.has('noblur')) {
  const style = document.createElement('style');
  style.textContent =
    '*,*::before,*::after{filter:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}';
  document.head.appendChild(style);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
