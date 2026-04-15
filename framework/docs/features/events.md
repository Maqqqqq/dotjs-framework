# Event Helpers

DotJS delegates DOM events through a single system bound to the application container. Event handlers receive synthetic events that mirror native APIs while exposing helper flags.

## Wrappers

- `preventDefault(handler?)` — always calls `event.preventDefault()` before invoking the handler.
- `stopPropagation(handler?)` — calls `event.stopPropagation()` before invoking the handler.
- `stopImmediatePropagation(handler?)` — stops immediate propagation along with regular propagation.

```js
import { h, preventDefault } from '@dotjs/runtime';

const Form = () =>
  h('form', { onSubmit: preventDefault((event) => console.log('submit', event)) },
    h('button', { type: 'submit' }, 'Save')
  );
```

When you attach listeners via props (e.g. `onClick`), the runtime registers them with the delegated event system automatically. Handlers can return `false` to indicate that the default action should be prevented.
