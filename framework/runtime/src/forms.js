function toListenerProp(eventName) {
  if (typeof eventName !== 'string' || eventName.length === 0) {
    throw new TypeError('Expected a event name');
  }
  return `on${eventName.charAt(0).toUpperCase()}${eventName.slice(1)}`;
}

function defaultFormatter(prop) {
  if (prop === 'checked') return (value) => Boolean(value);
  return (value) => (value ?? '');
}

function defaultExtractor(prop) {
  if (prop === 'checked') return (event) => Boolean(event?.target?.checked);
  return (event) => event?.target?.value;
}

export function bindField(signal, options = {}) {
  if (!Array.isArray(signal) || signal.length < 2) {
    throw new TypeError('Expected a getter, setter pair from createSignal.');
  }

  const [read, write] = signal;
  const prop = options.prop ?? 'value';
  const eventName = options.event ?? (prop === 'checked' ? 'change' : 'input');
  const format = options.format ?? defaultFormatter(prop);
  const extract = options.extract ?? defaultExtractor(prop);
  const listenerProp = toListenerProp(eventName);

  const handler = (event) => {
    const nextValue = extract(event);
    write(nextValue);
    if (typeof options.onUpdate === 'function') {
      options.onUpdate(nextValue, event);
    }
  };

  return {
    [prop]: format(read()),
    [listenerProp]: handler,
  };
}

export function bindCheckbox(signal, options = {}) {
  return bindField(signal, { prop: 'checked', event: 'change', ...options });
}

export function serializeForm(form) {
  if (!form || typeof form !== 'object') return {};
  const formData = new FormData(form);
  const result = {};
  for (const [key, value] of formData.entries()) {
    if (key in result) {
      const current = result[key];
      if (Array.isArray(current)) current.push(value);
      else result[key] = [current, value];
    } else {
      result[key] = value;
    }
  }
  return result;
}

export function handleSubmit(callback, options = {}) {
  if (typeof callback !== 'function') {
    throw new TypeError('Expected a callback function');
  }

  const prevent = options.prevent !== false;
  const stop = options.stop === true;
  const serializer = options.serializer ?? serializeForm;

  return (event) => {
    if (prevent) event.preventDefault();
    if (stop) event.stopPropagation();
    const form =
      options.form ??
      event?.currentTarget ??
      event?.target?.closest?.('form') ??
      null;
    const values = serializer(form);
    callback(values, event);
  };
}
