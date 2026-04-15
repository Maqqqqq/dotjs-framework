// Array utility helpers used by the runtime.

export const isArray = Array.isArray;

// Wraps a single value into an array unless it is already
export function toArray(value) {
  if (value == null) {
    return [];
  }

  return isArray(value) ? value : [value];
}

// Flattens nested child arrays
// values such as null or boolean flags.
export function flattenChildren(children) {
  const flat = [];

  const append = (child) => {
    if (isArray(child)) {
      child.forEach(append);
      return;
    }

    if (child === false || child === true || child == null) {
      return;
    }

    flat.push(child);
  };

  append(children);
  return flat;
}

// Ensures the provided value is stored once in the array.
export function pushUnique(target, value) {
  if (!target.includes(value)) {
    target.push(value);
  }
}

// Removes the given value from the array if present.
export function remove(target, value) {
  const index = target.indexOf(value);
  if (index !== -1) {
    target.splice(index, 1);
  }
}
