import { isPlainObject } from './utils/objects.js';

export function createComponentInstance(definition, context = {}) {
  const component = normalizeComponent(definition);
  let props = {};
  const state = isPlainObject(component.state) ? { ...component.state } : {};
  const updateListeners = new Set();

  const setState = (patch) => {
    const nextState =
      typeof patch === 'function' ? patch({ ...state }) : { ...patch };

    Object.assign(state, nextState);
    triggerUpdate();
  };

  const triggerUpdate = () => {
    updateListeners.forEach((listener) => listener());
  };

  const callRender = () => component.render(props, {
    state,
    setState,
    context,
  });

  const instance = {
    vnode: null,
    subTree: null,
    isMounted: false,
    effect: null,
    renderWithProps(newProps = {}) {
      props = { ...props, ...newProps };
      return callRender();
    },
    renderCurrent() {
      return callRender();
    },
    updateProps(newProps = {}) {
      props = { ...props, ...newProps };
      triggerUpdate();
    },
    onUpdate(listener) {
      updateListeners.add(listener);
      return () => updateListeners.delete(listener);
    },
    teardown() {
      updateListeners.clear();
      if (instance.effect && typeof instance.effect.stop === 'function') {
        instance.effect.stop();
      }
    },
  };

  if (typeof component.setup === 'function') {
    const setupState = component.setup({ props, state, setState, context });
    if (isPlainObject(setupState)) {
      Object.assign(state, setupState);
    }
  }

  return instance;
}

function normalizeComponent(definition) {
  if (typeof definition === 'function') {
    return { render: definition };
  }

  if (!definition || typeof definition.render !== 'function') {
    throw new TypeError('Invalid component definition: missing render function');
  }

  return definition;
}
