# HTTP Utilities

The runtime wraps `fetch()` with ergonomic helpers and consistent error handling.

## `request(input, options?)`
Core helper returning a promise that resolves to `{ data, response }`.

Options mirror `fetch` plus extras:
- `method` (default `'GET'`)
- `query` — merged into the URL
- `baseUrl` — resolves relative URLs
- `json` — payload automatically stringified with `Content-Type: application/json`
- `responseType` — one of `'json'` (default), `'text'`, `'blob'`, `'arrayBuffer'`, `'formData'`, `'none'`

If the response is not ok, the promise rejects with an `HttpError` containing `status`, `statusText`, `response`, and `data` fields. When supported, an internal `AbortController` exposes `.abort()` and `.signal` on the returned promise.

```js
import { request, HttpError } from '@dotjs/runtime';

try {
  const { data } = await request('/api/todos', { query: { limit: 10 } });
  console.log(data);
} catch (error) {
  if (error instanceof HttpError) {
    console.error('Request failed', error.status, error.data);
  }
}
```

## Convenience aliases
- `get(url, options?)`
- `post(url, body, options?)`
- `postJson(url, data, options?)`
- `put(url, body, options?)`
- `putJson(url, data, options?)`
- `del(url, options?)`
- `requestJson(url, options?)` — resolves with `data` only.
- `getJson(url, options?)` — same as `requestJson` with `method: 'GET'`.
