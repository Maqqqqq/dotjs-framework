# Routing

DotJS provides a hash-based router that works on static hosting and a memory history alternative for testing.

## `createRouter({ routes })`

Routes are objects such as `{ path: '/tasks/:id', name: 'task-detail', meta?: any }`. They are evaluated in declaration order, supporting parameters (`:id`) and wildcard segments (`*`).

The router instance exposes:
- `init()` / `destroy()` — lifecycle hooks.
- `navigate(to, options?)` — push a new route (`options.replace` switches to `history.replace`).
- `replace(to)` — convenience wrapper around `navigate` with `replace: true`.
- `back()` / `forward()` — proxies to the underlying history implementation.
- `subscribe(listener)` — react to navigation changes; listeners receive `{ route, params, location }`.
- `current`, `params`, `location` — getters referencing the most recent state.

```js
const router = createRouter({
  routes: [
    { path: '/', name: 'home' },
    { path: '/posts/:id', name: 'post' },
  ],
});

router.subscribe(({ route, params }) => {
  if (route?.name === 'post') {
    console.log('Viewing post', params.id);
  }
});
```

## `createMemoryHistory(initialPath?)`
An in-memory history implementation that mirrors the router contract without touching the browser. Ideal for tests or server-side rendering.

## `NoopRouter`
A stub router whose methods are no-ops. Use it when components expect router APIs but navigation should stay inert (e.g. isolated unit tests).
