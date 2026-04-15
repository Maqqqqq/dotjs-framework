import { mountDom } from './mount-dom.js';
import { destroyDom } from './destroy-dom.js';
import { createEventSystem } from './events.js';

export function createApp(RootComponent, props = {}, options = {}) {
  if (typeof RootComponent !== 'function') {
    throw new TypeError('Root component must be a function that returns a vnode.');
  }

  let parentEl = null;
  let isMounted = false;
  let vdom = null;

  const eventSystem = createEventSystem();

  const context = {
    router: options.router ?? null,
    events: eventSystem,
    container: null,
  };

  function reset() {
    parentEl = null;
    isMounted = false;
    vdom = null;
  }

  return {
    mount(target) {
      if (isMounted) {
        throw new Error('The application is already mounted');
      }

      if (!target) {
        throw new TypeError('A valid mount target is required');
      }

      parentEl = target;
      context.container = target;
      if (context.events) {
        context.events.bind(target);
      }

      vdom = RootComponent(props, context);
      mountDom(vdom, parentEl, context);

      if (context.router && typeof context.router.init === 'function') {
        context.router.init();
      }
      isMounted = true;
    },
    unmount() {
      if (!isMounted) {
        throw new Error('The application is not mounted');
      }

      destroyDom(vdom);
      if (context.router && typeof context.router.destroy === 'function') {
        context.router.destroy();
      }
      if (context.events) {
        context.events.unbind(parentEl);
      }
      context.container = null;
      reset();
    },
  };
}
