import { camelToKebab, toLower } from './strings.js';
import { isPlainObject } from './objects.js';
import { createSyntheticEvent } from '../events.js';

const EVENT_LISTENER_CACHE = Symbol('listener-cache');
const EVENT_PROP_PATTERN = /^on[A-Z]/;

export function isEventProp(prop) {
  return EVENT_PROP_PATTERN.test(prop);
}

export function eventNameFromProp(prop) {
  return toLower(prop.slice(2));
}

function ensureListenerCache(target) {
  if (!target[EVENT_LISTENER_CACHE]) {
    target[EVENT_LISTENER_CACHE] = Object.create(null);
  }
  return target[EVENT_LISTENER_CACHE];
}

function normalizeEventHandler(value) {
  if (!value) {
    return null;
  }

  if (Array.isArray(value)) {
    const handlers = value.filter((handler) => typeof handler === 'function');
    if (handlers.length === 0) {
      return null;
    }
    return (event) => {
      for (let index = 0; index < handlers.length; index += 1) {
        const result = handlers[index](event);
        if (result === false) {
          return false;
        }
        if (event.immediatePropagationStopped) {
          return undefined;
        }
      }
      return undefined;
    };
  }

  return typeof value === 'function' ? value : null;
}

export function setDomProp(element, key, value, context = {}) {
  if (isEventProp(key)) {
    const listeners = ensureListenerCache(element);
    const eventName = eventNameFromProp(key);

    const existing = listeners[eventName];
    if (existing) {
      if (existing.delegated && context.events) {
        context.events.removeListener(eventName, element);
      } else if (existing.native) {
        element.removeEventListener(eventName, existing.native);
      }
      delete listeners[eventName];
    }

    const handler = normalizeEventHandler(value);
    if (!handler) {
      return;
    }

    const events = context.events;
    const container = context.container ?? (events ? events.container : element);

    if (events && events.container) {
      events.setListener(eventName, handler, element);
      listeners[eventName] = { handler, delegated: true, native: null };
      return;
    }

    const nativeWrapper = (nativeEvent) => {
      const synthetic = createSyntheticEvent(nativeEvent, element, container);
      const result = handler(synthetic);
      if (result === false) {
        synthetic.preventDefault();
      }
    };

    element.addEventListener(eventName, nativeWrapper);
    listeners[eventName] = { handler, delegated: false, native: nativeWrapper };
    return;
  }

  if (key === 'className') {
    element.setAttribute('class', value ?? '');
    return;
  }

  if (key === 'style' && isPlainObject(value)) {
    Object.assign(element.style, value);
    return;
  }

  if (value === false || value == null) {
    element.removeAttribute(camelToKebab(key));
    return;
  }

  if (key in element) {
    element[key] = value;
  } else {
    element.setAttribute(camelToKebab(key), value);
  }
}

export function removeDomProp(element, key, context = {}) {
  if (isEventProp(key)) {
    const eventName = eventNameFromProp(key);
    const listeners = ensureListenerCache(element);
    const existing = listeners[eventName];
    if (existing) {
      if (existing.delegated && context.events) {
        context.events.removeListener(eventName, element);
      } else if (existing.native) {
        element.removeEventListener(eventName, existing.native);
      }
      delete listeners[eventName];
    }
    return;
  }

  if (key === 'className') {
    element.removeAttribute('class');
    return;
  }

  if (key in element) {
    try {
      element[key] = undefined;
    } catch (error) {
    }
  }
  element.removeAttribute(camelToKebab(key));
}

export function patchDomProp(element, key, prevValue, nextValue, context = {}) {
  if (prevValue === nextValue) {
    return;
  }

  if (nextValue === undefined) {
    removeDomProp(element, key, context);
    return;
  }

  setDomProp(element, key, nextValue, context);
}
