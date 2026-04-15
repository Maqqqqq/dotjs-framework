import { h } from './h.js';
import { createIdleScheduler } from './scheduler.js';

const idleScheduler = createIdleScheduler();

function resolveDefinition(result) {
  if (!result) {
    return null;
  }
  if (typeof result === 'function') {
    return result;
  }
  if (result && typeof result === 'object' && typeof result.render === 'function') {
    return result;
  }
  return null;
}

export function createLazyComponent(loader, options = {}) {
  if (typeof loader !== 'function') {
    throw new TypeError('createLazyComponent expects a loader function.');
  }

  const placeholder = options.placeholder ?? null;
  const fallback = options.fallback ?? null;

  const initialState = {
    component: null,
    error: null,
    started: false,
    loading: false,
  };

  return {
    state: initialState,
    render(props = {}, { state, setState }) {
      if (!state.started) {
        setState({ started: true, loading: true, error: null });
        idleScheduler.queue(() => {
          Promise.resolve()
            .then(loader)
            .then((result) => {
              const resolved = resolveDefinition(result && result.default ? result.default : result);
              if (!resolved) {
                throw new TypeError('Lazy load did not resolve');
              }
              setState({ component: resolved, loading: false, error: null });
            })
            .catch((error) => {
              const reason = error instanceof Error ? error : new Error(String(error));
              setState({ error: reason, loading: false });
            });
        });
      }

      if (state.component) {
        const target = state.component;
        const { children, ...rest } = props || {};
        const childNodes = Array.isArray(children)
          ? children
          : children != null
          ? [children]
          : [];
        return h(target, rest, ...childNodes);
      }

      if (state.error) {
        if (typeof fallback === 'function') {
          return fallback(state.error, props);
        }
        return fallback;
      }

      if (typeof placeholder === 'function') {
        return placeholder(props);
      }

      return placeholder;
    },
  };
}
