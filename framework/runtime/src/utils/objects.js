export function isObject(value) {
  return value !== null && typeof value === 'object';
}

export function isPlainObject(value) {
  if (!isObject(value)) {
    return false;
  }

  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function assign(target, ...sources) {
  sources.forEach((source) => {
    if (!source) {
      return;
    }

    Object.keys(source).forEach((key) => {
      target[key] = source[key];
    });
  });
  return target;
}

export function shallowClone(value) {
  if (isArrayLike(value)) {
    return Array.prototype.slice.call(value);
  }

  if (isPlainObject(value)) {
    return { ...value };
  }

  return value;
}

// Checks for array-like values without importing the array util to avoid import cycles.
export function isArrayLike(value) {
  return Array.isArray(value) || value instanceof Array;
}

export function hasOwn(object, prop) {
  return Object.prototype.hasOwnProperty.call(object, prop);
}

export function pick(object, keys) {
  const result = {};
  keys.forEach((key) => {
    if (hasOwn(object, key)) {
      result[key] = object[key];
    }
  });
  return result;
}
