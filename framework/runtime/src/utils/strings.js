// String helpers

export function toLower(string) {
  return typeof string === 'string' ? string.toLowerCase() : '';
}

export function camelToKebab(string) {
  if (typeof string !== 'string') {
    return '';
  }

  return string
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/\s+/g, '-')
    .toLowerCase();
}

export function isEmptyString(value) {
  return value == null || (typeof value === 'string' && value.trim() === '');
}
