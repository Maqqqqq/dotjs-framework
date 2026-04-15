import { isPlainObject } from './utils/objects.js';

export class HttpError extends Error {
  constructor(message, { response, data } = {}) {
    super(message);
    this.name = 'HttpError';
    this.response = response ?? null;
    this.status = response?.status ?? 0;
    this.statusText = response?.statusText ?? '';
    this.data = data;
  }
}

const RESPONSE_READERS = {
  async json(response) {
    if (response.status === 204 || response.status === 205) {
      return null;
    }
    try {
      return await response.json();
    } catch (error) {
      return null;
    }
  },
  async text(response) {
    return await response.text();
  },
  async blob(response) {
    return await response.blob();
  },
  async arrayBuffer(response) {
    return await response.arrayBuffer();
  },
  async formData(response) {
    return await response.formData();
  },
  async none() {
    return null;
  },
};

const DEFAULT_OPTIONS = {
  method: 'GET',
  responseType: 'json',
};

function normalizeMethod(method = 'GET') {
  return String(method || 'GET').toUpperCase();
}

function appendQuery(url, query) {
  if (!query || !isPlainObject(query) || Object.keys(query).length === 0) {
    return url;
  }

  let base = url;
  let hash = '';

  const hashIndex = base.indexOf('#');
  if (hashIndex !== -1) {
    hash = base.slice(hashIndex);
    base = base.slice(0, hashIndex);
  }

  const [path, search = ''] = base.split('?');
  const params = new URLSearchParams(search);

  Object.keys(query).forEach((key) => {
    const value = query[key];
    if (Array.isArray(value)) {
      value.forEach((entry) => params.append(key, entry));
      return;
    }
    if (value == null) {
      return;
    }
    params.set(key, value);
  });

  const searchString = params.toString();
  return `${path}${searchString ? `?${searchString}` : ''}${hash}`;
}

function resolveUrl(url, baseUrl) {
  if (!baseUrl) {
    return url;
  }
  try {
    const resolved = new URL(url, baseUrl);
    return resolved.toString();
  } catch (error) {
    return url;
  }
}

function mergeHeaders(headers, jsonPayload) {
  const result = new Headers(headers || {});
  if (jsonPayload && !result.has('Content-Type')) {
    result.set('Content-Type', 'application/json');
  }
  return result;
}

async function readResponseBody(response, responseType) {
  const reader = RESPONSE_READERS[responseType] || RESPONSE_READERS.json;
  return reader(response);
}

async function buildResult(response, responseType) {
  const data = await readResponseBody(response, responseType);
  if (!response.ok) {
    throw new HttpError(`Request failed - status ${response.status}`, { response, data });
  }
  return { data, response };
}

export function request(input, options = {}) {
  const merged = { ...DEFAULT_OPTIONS, ...options };
  const method = normalizeMethod(merged.method);
  const responseType = merged.responseType || 'json';
  const jsonPayload = merged.json;
  const finalUrl = appendQuery(resolveUrl(input, merged.baseUrl), merged.query);

  const init = {
    method,
    headers: mergeHeaders(merged.headers, jsonPayload),
    credentials: merged.credentials,
    mode: merged.mode,
    cache: merged.cache,
    redirect: merged.redirect,
    referrer: merged.referrer,
    referrerPolicy: merged.referrerPolicy,
    integrity: merged.integrity,
    keepalive: merged.keepalive,
    signal: merged.signal,
  };

  if (jsonPayload !== undefined) {
    init.body = JSON.stringify(jsonPayload);
  } else if (merged.body !== undefined) {
    init.body = merged.body;
  }

  let controller = null;
  if (!init.signal && typeof AbortController !== 'undefined') {
    controller = new AbortController();
    init.signal = controller.signal;
  }

  const promise = fetch(finalUrl, init).then((response) => buildResult(response, responseType));

  if (controller) {
    return Object.assign(promise, {
      abort: () => controller.abort(),
      signal: controller.signal,
    });
  }

  const noop = () => {};
  return Object.assign(promise, {
    abort: noop,
    signal: init.signal ?? null,
  });
}

export function get(url, options = {}) {
  return request(url, { ...options, method: 'GET' });
}

export function post(url, body, options = {}) {
  if (options && 'json' in options) {
    return request(url, { ...options, method: 'POST' });
  }
  return request(url, { ...options, method: 'POST', body });
}

export function postJson(url, data, options = {}) {
  return request(url, { ...options, method: 'POST', json: data });
}

export function put(url, body, options = {}) {
  if (options && 'json' in options) {
    return request(url, { ...options, method: 'PUT' });
  }
  return request(url, { ...options, method: 'PUT', body });
}

export function putJson(url, data, options = {}) {
  return request(url, { ...options, method: 'PUT', json: data });
}

export function del(url, options = {}) {
  return request(url, { ...options, method: 'DELETE' });
}

export function requestJson(url, options = {}) {
  return request(url, { ...options, responseType: 'json' }).then((result) => result.data);
}

export function getJson(url, options = {}) {
  return requestJson(url, { ...options, method: 'GET' });
}
