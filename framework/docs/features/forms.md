# Forms & Controlled Inputs

## `bindField(signal, options?)`
Produces props that connect a form control to a signal.

- Default binding uses `value` and `onInput`.
- `options.prop` — alternate prop to bind (e.g. `'checked'`).
- `options.event` — event name to listen for.
- `options.format(value)` — formats the signal value before applying it to the DOM.
- `options.extract(event)` — extracts the next value from the event.
- `options.onUpdate(value, event)` — side effect after writing.

```js
const [title, setTitle] = createSignal('');
const titleProps = bindField([title, setTitle]);

return h('input', { type: 'text', placeholder: 'Title', ...titleProps });
```

## `bindCheckbox(signal, options?)`
Shortcut for `bindField` preconfigured with `{ prop: 'checked', event: 'change' }`.

## `handleSubmit(callback, options?)`
Creates a form submit handler that optionally prevents navigation and serialises form data.

- `options.prevent` (default `true`)
- `options.stop` (default `false`)
- `options.serializer(form)` (defaults to `serializeForm`)
- `options.form` (explicit form element reference)

```js
const onSubmit = handleSubmit((values) => console.log(values));

return h('form', { onSubmit },
  h('input', { name: 'email', type: 'email' }),
  h('button', { type: 'submit' }, 'Join')
);
```

## `serializeForm(formElement)`
Converts form controls into a plain object. Multiple fields with the same name become arrays.
