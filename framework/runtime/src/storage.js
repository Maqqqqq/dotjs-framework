const isBrowser = () => typeof window !== 'undefined';

function getStorage(type) {
  if (!isBrowser()) {
    return null;
  }

  try {
    const storage = type === 'session' ? window.sessionStorage : window.localStorage;
    const testKey = '__dotjs_storage_test__';
    storage.setItem(testKey, testKey);
    storage.removeItem(testKey);
    return storage;
  } catch (error) {
    return null;
  }
}

function safeParse(value) {
  if (value == null) {
    return null;
  }
  try {
    return JSON.parse(value);
  } catch (error) {
    return null;
  }
}

function safeStringify(value) {
  try {
    return JSON.stringify(value);
  } catch (error) {
    return undefined;
  }
}

function createStore(type) {
  const storage = getStorage(type);

  const get = (key, fallback = null) => {
    if (!storage) {
      return fallback;
    }
    const stored = storage.getItem(key);
    if (stored == null) {
      return fallback;
    }
    const parsed = safeParse(stored);
    return parsed === null && stored !== 'null' ? fallback : parsed;
  };

  const set = (key, value) => {
    if (!storage) {
      return false;
    }
    const serialized = safeStringify(value);
    if (serialized === undefined) {
      return false;
    }
    try {
      storage.setItem(key, serialized);
      return true;
    } catch (error) {
      return false;
    }
  };

  const remove = (key) => {
    if (!storage) {
      return false;
    }
    try {
      storage.removeItem(key);
      return true;
    } catch (error) {
      return false;
    }
  };

  const clear = () => {
    if (!storage) {
      return false;
    }
    try {
      storage.clear();
      return true;
    } catch (error) {
      return false;
    }
  };

  const entries = () => {
    if (!storage) {
      return [];
    }
    try {
      const result = [];
      for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index);
        if (key != null) {
          result.push([key, storage.getItem(key)]);
        }
      }
      return result;
    } catch (error) {
      return [];
    }
  };

  return {
    get,
    set,
    remove,
    clear,
    entries,
    available: () => Boolean(storage),
  };
}

export function createLocalStore() {
  return createStore('local');
}

export function createSessionStore() {
  return createStore('session');
}

export function persistSignal(signal, options = {}) {
  if (!Array.isArray(signal) || signal.length < 2) {
    throw new TypeError('Expected a getter/setter pair from createSignal.');
  }

  const [read, write] = signal;
  const {
    key,
    storage = 'local',
    serializer = JSON.stringify,
    parser = JSON.parse,
    fallback,
  } = options;

  if (typeof key !== 'string' || key.length === 0) {
    throw new TypeError('A storage key is required to persist the signal.');
  }

  const store = storage === 'session' ? createSessionStore() : createLocalStore();

  if (store.available()) {
    const stored = store.get(key, undefined);
    if (stored !== undefined) {
      try {
        write(parser(stored));
      } catch (error) {
        if (fallback !== undefined) {
          write(fallback);
        }
      }
    } else if (fallback !== undefined) {
      write(fallback);
    }
  }

  return (value) => {
    const serialized = (() => {
      try {
        return serializer(value);
      } catch (error) {
        return undefined;
      }
    })();

    if (serialized === undefined) {
      return false;
    }

    return store.set(key, serialized);
  };
}
