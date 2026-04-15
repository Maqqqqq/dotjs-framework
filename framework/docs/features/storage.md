# Storage Helpers

Gracefully interact with browser storage while retaining server-friendly fallbacks.

## `createLocalStore()` / `createSessionStore()`
Return objects exposing:

- `get(key, fallback?)`
- `set(key, value)`
- `remove(key)`
- `clear()`
- `entries()` — array of `[key, rawValue]`
- `available()` — boolean indicating storage availability

If the storage API is unavailable (SSR, private browsing, or quota failure), methods become safe no-ops.

```js
const local = createLocalStore();
if (local.available()) {
  local.set('theme', 'dark');
}
```

## `persistSignal(signal, options)`
Connect a signal to `localStorage` or `sessionStorage`.

- `signal` — `[read, write]` pair from `createSignal`.
- `options.key` — required storage key.
- `options.storage` — `'local'` (default) or `'session'`.
- `options.serializer` / `options.parser` — customise serialization (default `JSON`).
- `options.fallback` — default value when nothing is stored or parsing fails.

```js
const [filter, setFilter] = createSignal('all');
persistSignal([filter, setFilter], { key: 'todo-filter', fallback: 'all' });
```
