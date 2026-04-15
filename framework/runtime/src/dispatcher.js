import { pushUnique, remove } from './utils/arrays.js';

// Basic event dispatcher used for application level communication.
export function createDispatcher() {
  const listeners = new Map();

  const on = (event, handler) => {
    if (!listeners.has(event)) {
      listeners.set(event, []);
    }
    pushUnique(listeners.get(event), handler);
    return () => off(event, handler);
  };

  const off = (event, handler) => {
    const handlers = listeners.get(event);
    if (!handlers) {
      return;
    }
    remove(handlers, handler);
    if (handlers.length === 0) {
      listeners.delete(event);
    }
  };

  const emit = (event, payload) => {
    const handlers = listeners.get(event);
    if (!handlers) {
      return;
    }
    handlers.slice().forEach((handler) => handler(payload));
  };

  const clear = () => {
    listeners.clear();
  };

  return { on, off, emit, clear };
}
