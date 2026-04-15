# Application Lifecycle

## `createApp(RootComponent, props?, options?)`
Creates an application instance that manages a single root component.

- `RootComponent` must be a function component or an object with a `render(props, ctx)` method.
- `props` provides the initial props for the root render.
- `options.router` injects a router instance so components can subscribe to navigation state.

```js
import { createApp, createRouter } from '@dotjs/runtime';
import { App } from './app.js';

const router = createRouter({ routes: [{ path: '/', name: 'home' }] });
const app = createApp(App, {}, { router });
app.mount(document.querySelector('#app'));
```

### Lifecycle methods
- `app.mount(target)` attaches delegated DOM events, renders the component tree, and initialises the router.
- `app.unmount()` tears down DOM listeners, destroys components, and stops the router.

## `render(vnode, container, context?)`
Render a virtual node into a DOM container without creating an app wrapper. Useful when embedding components into existing markup.

- Subsequent calls with the same container diff against the previous vnode.
- `context` allows you to pass an event system, router, or other data to nested components.

```js
import { render, h } from '@dotjs/runtime';

const vnode = h('h2', null, 'Hydration target');
render(vnode, document.getElementById('slot'));
```

Call `render(null, container)` or `unmount(container)` (from the runtime) to remove content and detach listeners.
