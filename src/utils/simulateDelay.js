// FILE: src/utils/simulateDelay.js
export const simulateDelay = (min, max, signal) =>
  new Promise((resolve, reject) => {
    const duration = Math.random() * (max - min) + min;
    const timer = setTimeout(resolve, duration);
    if (signal) {
      if (signal.aborted) {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
        return;
      }
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      });
    }
  });
