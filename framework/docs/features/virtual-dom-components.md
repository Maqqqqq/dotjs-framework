# Virtual DOM & Components

## `h(type, props?, ...children)`
Creates a virtual node (VNode).

- `type` can be a DOM tag string (e.g. `'div'`), a function component, or an object component with a `render` method.
- Props are shallow-cloned so you can mutate them safely during render passes.
- Children are flattened; booleans and null values are removed, primitives become text nodes.

## Component authoring

You can write components as pure functions or as objects with richer lifecycle hooks.

```js
const Greeting = ({ name = 'friend' }) => h('p', null, `Hi ${name}!`);

const Clock = {
  state: { now: new Date() },
  render(props, { state, setState }) {
    return h('time', null, state.now.toLocaleTimeString());
  },
  setup({ setState }) {
    const timer = setInterval(() => setState({ now: new Date() }), 1000);
    return { timer };
  },
};
```

Component instances track their rendered subtree and update automatically when props or reactive state change. Any side-effects created in `setup` or during render should clean up after themselves, typically via a returned disposer or by stopping effects.
