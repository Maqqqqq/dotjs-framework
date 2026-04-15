const TEXT_NODE = typeof Node !== 'undefined' ? Node.TEXT_NODE : 3;

const normalizeTarget = (node) => (node && node.nodeType === TEXT_NODE ? node.parentNode : node);

const buildPath = (nativeEvent, container, fallbackTarget) => {
  if (!container) {
    return [];
  }

  if (typeof nativeEvent.composedPath === 'function') {
    const raw = nativeEvent.composedPath();
    const path = [];

    for (let index = 0; index < raw.length; index += 1) {
      const node = normalizeTarget(raw[index]);
      if (!node) {
        continue;
      }
      path.push(node);
      if (node === container) {
        break;
      }
    }

    if (!path.includes(container)) {
      path.push(container);
    }

    return path;
  }

  const path = [];
  let node = fallbackTarget;
  while (node) {
    path.push(node);
    if (node === container) {
      break;
    }
    node = node.parentNode;
  }
  return path;
};

export function createSyntheticEvent(nativeEvent, container, currentTarget = null) {
  let defaultPrevented = Boolean(nativeEvent.defaultPrevented);
  let propagationStopped = false;
  let immediatePropagationStopped = false;

  return {
    nativeEvent,
    type: nativeEvent.type,
    target: normalizeTarget(nativeEvent.target),
    currentTarget,
    container,
    get defaultPrevented() {
      return defaultPrevented;
    },
    get propagationStopped() {
      return propagationStopped;
    },
    get immediatePropagationStopped() {
      return immediatePropagationStopped;
    },
    preventDefault() {
      defaultPrevented = true;
      nativeEvent.preventDefault?.();
    },
    stopPropagation() {
      propagationStopped = true;
      nativeEvent.stopPropagation?.();
    },
    stopImmediatePropagation() {
      immediatePropagationStopped = true;
      propagationStopped = true;
      nativeEvent.stopImmediatePropagation?.();
    },
  };
}

function createRecord() {
  return { handlers: new WeakMap(), targets: new Set(), listener: null };
}

export function createEventSystem() {
  let container = null;
  const records = new Map();

  const ensureListener = (eventName) => {
    const record = records.get(eventName);
    if (!container || !record || record.listener || record.targets.size === 0) {
      return;
    }

    const listener = (event) => dispatch(eventName, event);
    container.addEventListener(eventName, listener);
    record.listener = listener;
  };

  const detachListener = (eventName) => {
    const record = records.get(eventName);
    if (!container || !record || !record.listener) {
      return;
    }
    container.removeEventListener(eventName, record.listener);
    record.listener = null;
  };

  const dispatch = (eventName, nativeEvent) => {
    const record = records.get(eventName);
    if (!container || !record || record.targets.size === 0) {
      return;
    }

    const synthetic = createSyntheticEvent(nativeEvent, container, null);
    const path = buildPath(nativeEvent, container, synthetic.target);

    for (let index = 0; index < path.length; index += 1) {
      const node = path[index];
      const handler = record.handlers.get(node);
      if (!handler) {
        continue;
      }

      synthetic.currentTarget = node;
      const result = handler(synthetic);
      if (result === false) {
        synthetic.preventDefault();
      }

      if (synthetic.immediatePropagationStopped || synthetic.propagationStopped) {
        break;
      }
    }
  };

  const bind = (target) => {
    if (container === target) {
      return;
    }

    if (container) {
      records.forEach((_, name) => detachListener(name));
    }

    container = target;

    if (!container) {
      return;
    }

    records.forEach((_, name) => ensureListener(name));
  };

  const unbind = (target) => {
    if (container !== target) {
      return;
    }

    records.forEach((_, name) => detachListener(name));
    container = null;
  };

  const setListener = (eventName, handler, element) => {
    if (typeof handler !== 'function') {
      removeListener(eventName, element);
      return;
    }

    let record = records.get(eventName);
    if (!record) {
      record = createRecord();
      records.set(eventName, record);
    }

    record.handlers.set(element, handler);
    record.targets.add(element);
    ensureListener(eventName);
  };

  const removeListener = (eventName, element) => {
    const record = records.get(eventName);
    if (!record) {
      return;
    }

    record.handlers.delete(element);
    record.targets.delete(element);
    if (record.targets.size === 0) {
      detachListener(eventName);
      records.delete(eventName);
    }
  };

  return {
    bind,
    unbind,
    setListener,
    removeListener,
    get container() {
      return container;
    },
  };
}

export const preventDefault = (handler) => (event, ...args) => {
  event.preventDefault();
  return handler ? handler(event, ...args) : undefined;
};

export const stopPropagation = (handler) => (event, ...args) => {
  event.stopPropagation();
  return handler ? handler(event, ...args) : undefined;
};

export const stopImmediatePropagation = (handler) => (event, ...args) => {
  event.stopImmediatePropagation();
  return handler ? handler(event, ...args) : undefined;
};
