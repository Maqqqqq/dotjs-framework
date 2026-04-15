const VALID_PARAM = /^:[A-Za-z0-9_]+$/;

const stripTrailingSlash = (value) => {
  if (value.length > 1 && value.endsWith('/')) {
    return value.slice(0, -1);
  }
  return value;
};

const ensureLeadingSlash = (value) => (value.startsWith('/') ? value : `/${value}`);

export function normalizePath(value) {
  if (!value || typeof value !== 'string') {
    return '/';
  }
  const normalized = stripTrailingSlash(ensureLeadingSlash(value.trim())) || '/';
  return normalized.replace(/\/+/g, '/');
}

export function parseQuery(search) {
  const queryString = !search
    ? ''
    : search.startsWith('?')
    ? search.slice(1)
    : search;

  if (!queryString) {
    return {};
  }

  const params = new URLSearchParams(queryString);
  const result = {};

  params.forEach((value, key) => {
    if (key in result) {
      const current = result[key];
      result[key] = Array.isArray(current) ? [...current, value] : [current, value];
      return;
    }
    result[key] = value;
  });

  return result;
}

const escapeRegex = (segment) => segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function compilePath(path) {
  const segments = normalizePath(path).split('/').filter(Boolean);
  const keys = [];

  if (segments.length === 0) {
    return { keys, regex: /^\/?$/ };
  }

  const pattern = segments
    .map((segment) => {
      if (segment === '*') {
        keys.push('*');
        return '(.*)';
      }

      if (VALID_PARAM.test(segment)) {
        keys.push(segment.slice(1));
        return '([^/]+)';
      }

      return escapeRegex(segment);
    })
    .join('/');

  return {
    keys,
    regex: new RegExp(`^/${pattern}(?:/)?$`),
  };
}

export function createRouteMatcher(route) {
  if (!route || typeof route.path !== 'string') {
    throw new TypeError('Route must include a path');
  }

  const compiled = compilePath(route.path);

  const match = (pathname) => {
    const normalPath = normalizePath(pathname);
    const matchResult = compiled.regex.exec(normalPath);
    if (!matchResult) {
      return null;
    }

    const params = {};
    compiled.keys.forEach((key, index) => {
      params[key] = decodeURIComponent(matchResult[index + 1] ?? '');
    });

    return {
      route,
      params,
      pathname: normalPath,
    };
  };

  return {
    route,
    match,
  };
}

export function splitPath(path) {
  const [pathname, search = ''] = path.split('?');
  const [cleanPath, hash = ''] = pathname.split('#');
  return {
    pathname: normalizePath(cleanPath || '/'),
    search: search ? `?${search}` : '',
    hash: hash ? `#${hash}` : '',
  };
}

export function getLocationDetails(path) {
  const { pathname, search, hash } = splitPath(path);
  return {
    pathname,
    search,
    hash,
    query: parseQuery(search),
  };
}
