# Lazy & Performance Features

## `createLazyComponent(loader, options?)`
Defer loading heavy components until the browser has spare time.

- `loader` returns a component or a promise resolving to one (default exports are supported).
- `options.placeholder` — vnode or function rendered while loading.
- `options.fallback` — vnode or function rendered on error.

```js
const LazyChart = createLazyComponent(() => import('./chart.js'), {
  placeholder: () => h('div', { className: 'spinner' }, 'Loading…'),
  fallback: (error) => h('p', { className: 'error' }, error.message),
});

const Dashboard = () => h(LazyChart, { datasetId: 42 });
```

Lazy loaders run through an idle callback scheduler when available, keeping main-thread work responsive. After the component resolves, subsequent renders behave like any other component.

## Scheduler utilities

Components schedule updates through microtasks to batch DOM work. While mostly internal, `flushEffects()` (documented in the Reactivity guide) lets you force queued updates to run immediately—especially useful in automated tests.
