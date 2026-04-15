import { mountDom } from './mount-dom.js';
import { patchDom } from './patch-dom.js';
import { createEventSystem } from './events.js';

const containerMap = new WeakMap();

export function render(vnode, container, context) {
  if (!container) {
    throw new TypeError('A valid container element is required for render().');
  }

  const record = containerMap.get(container);
  let resolvedContext;

  if (!record) {
    resolvedContext = { ...(context ?? {}) };
    if (!resolvedContext.events) {
      resolvedContext.events = createEventSystem();
    }
    resolvedContext.container = container;
    resolvedContext.events.bind(container);

    mountDom(vnode, container, resolvedContext);
    containerMap.set(container, { vnode, context: resolvedContext });
    return vnode;
  }

  resolvedContext = record.context;

  if (context && typeof context === 'object') {
    Object.assign(resolvedContext, context);
  }

  resolvedContext.container = container;

  if (!resolvedContext.events) {
    resolvedContext.events = createEventSystem();
  }

  if (resolvedContext.events.container !== container) {
    resolvedContext.events.bind(container);
  }

  const nextVNode = patchDom(record.vnode, vnode, container, resolvedContext);
  containerMap.set(container, { vnode: nextVNode, context: resolvedContext });
  return nextVNode;
}

export function unmount(container) {
  const record = containerMap.get(container);
  if (record && record.context && record.context.events) {
    record.context.events.unbind(container);
  }
  containerMap.delete(container);
}
