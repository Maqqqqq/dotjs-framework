# Getting Started

Follow this walkthrough to spin up your first DotJS application.

## 1. Create a root component

Use the hyperscript helper `h()` to build the virtual DOM tree returned by your component.

```js
import { h } from '@dotjs/runtime';

const App = () =>
  h('main', { className: 'app' },
    h('h1', null, 'Hello DotJS'),
    h('p', null, 'Build something great!')
  );
```

## 2. Bootstrap the application

Create an app instance and mount it to a DOM container.

```js
import { createApp } from '@dotjs/runtime';

const app = createApp(App);
app.mount(document.getElementById('root'));
```

## 3. Add reactivity

Signals and effects let components respond to state changes.

```js
import { h, createSignal, effect } from '@dotjs/runtime';

const Counter = () => {
  const [count, setCount] = createSignal(0);
  effect(() => console.log('Counter changed:', count()));

  return h('div', { className: 'counter' },
    h('span', null, `Count: ${count()}`),
    h('button', { onClick: () => setCount((n) => n + 1) }, 'Increment')
  );
};
```

## 4. Layer optional features

Add form bindings, routing, HTTP requests, persistence, or lazy components as needed. All guides in this `/docs` directory walk through each feature.
