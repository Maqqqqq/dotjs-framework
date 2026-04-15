import { createRouteMatcher, getLocationDetails, normalizePath } from './route-matchers.js';

function isBrowser() {
  return typeof window !== 'undefined' && typeof window.location !== 'undefined';
}

function createMemoryHistory(initialPath = '/') {
  let current = getLocationDetails(initialPath);
  const listeners = new Set();

  const notify = () => {
    listeners.forEach((listener) => listener(current));
  };

  return {
    get location() {
      return current;
    },
    push(path) {
      current = getLocationDetails(path);
      notify();
    },
    replace(path) {
      current = getLocationDetails(path);
      notify();
    },
    back() {},
    forward() {},
    listen(listener) {
      if (typeof listener !== 'function') {
        return () => {};
      }
      listeners.add(listener);
      listener(current);
      return () => listeners.delete(listener);
    },
    destroy() {
      listeners.clear();
    },
  };
}

function createHashHistory() {
  if (!isBrowser()) {
    return createMemoryHistory();
  }

  const listeners = new Set();

  const readLocation = () => {
    const hash = window.location.hash || '#/';
    return getLocationDetails(hash.slice(1));
  };

  let current = readLocation();

  if (!window.location.hash) {
    window.history.replaceState(window.history.state, '', '#/');
    current = readLocation();
  }

  const notify = () => {
    current = readLocation();
    listeners.forEach((listener) => listener(current));
  };

  const handleHashChange = () => {
    notify();
  };

  window.addEventListener('hashchange', handleHashChange);

  return {
    get location() {
      return current;
    },
    push(path) {
      const target = path.startsWith('#') ? path : `#${path}`;
      if (window.location.hash === target) {
        notify();
        return;
      }
      window.location.hash = target;
      notify();
    },
    replace(path) {
      const target = path.startsWith('#') ? path : `#${path}`;
      window.history.replaceState(window.history.state, '', target);
      notify();
    },
    back() {
      window.history.back();
    },
    forward() {
      window.history.forward();
    },
    listen(listener) {
      if (typeof listener !== 'function') {
        return () => {};
      }
      listeners.add(listener);
      listener(current);
      return () => listeners.delete(listener);
    },
    destroy() {
      listeners.clear();
      window.removeEventListener('hashchange', handleHashChange);
    },
  };
}

function formatPath(target) {
  if (!target) {
    return '/';
  }

  if (typeof target === 'string') {
    return target.startsWith('/') || target.startsWith('#') ? target : `/${target}`;
  }

  if (typeof target === 'object' && target !== null) {
    const { pathname = '/', search = '', hash = '' } = target;
    const normalizedSearch = search ? (search.startsWith('?') ? search : `?${search}`) : '';
    const normalizedHash = hash ? (hash.startsWith('#') ? hash : `#${hash}`) : '';
    return `${normalizePath(pathname)}${normalizedSearch}${normalizedHash}`;
  }

  return '/';
}

function computeState(matchers, location) {
  for (let index = 0; index < matchers.length; index += 1) {
    const matcher = matchers[index];
    const match = matcher.match(location.pathname);
    if (match) {
      return {
        route: matcher.route,
        params: match.params,
        location,
      };
    }
  }

  return {
    route: null,
    params: {},
    location,
  };
}

export function createRouter(options = {}) {
  const history = createHashHistory();
  const routes = Array.isArray(options.routes) ? options.routes : [];
  const matchers = routes.map((route) => createRouteMatcher(route));
  const listeners = new Set();

  let state = computeState(matchers, history.location);
  let unsubscribe = null;

  const notify = (nextState) => {
    state = nextState;
    listeners.forEach((listener) => listener(state));
  };

  const handleLocation = (location) => {
    const nextState = computeState(matchers, location);
    if (!nextState.route) {
      console.warn(`No route matched path "${location.pathname}"`);
    }
    notify(nextState);
  };

  return {
    init() {
      if (unsubscribe) {
        return;
      }
      unsubscribe = history.listen(handleLocation);
    },
    destroy() {
      if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
      }
      history.destroy();
      listeners.clear();
    },
    navigate(to, options = {}) {
      const formatted = formatPath(to);
      if (options.replace) {
        history.replace(formatted);
        return;
      }
      history.push(formatted);
    },
    replace(to) {
      this.navigate(to, { replace: true });
    },
    back() {
      history.back();
    },
    forward() {
      history.forward();
    },
    subscribe(listener) {
      if (typeof listener !== 'function') {
        return () => {};
      }
      listeners.add(listener);
      listener(state);
      return () => listeners.delete(listener);
    },
    get current() {
      return state;
    },
    get params() {
      return state.params;
    },
    get location() {
      return state.location;
    },
  };
}

export const NoopRouter = {
  init() {},
  destroy() {},
  navigate() {},
  back() {},
  forward() {},
  subscribe() {
    return () => {};
  },
  get current() {
    return { route: null, params: {}, location: getLocationDetails('/') };
  },
  get params() {
    return {};
  },
  get location() {
    return getLocationDetails('/');
  },
};

export { createMemoryHistory };
