# Reactivity

## `createSignal(initialValue)`
Returns a tuple `[read, write]`.

- `read()` exposes the current value and tracks dependency subscriptions.
- `write(next)` updates the value. Pass a function to derive the next value from the previous one.

```js
const [name, setName] = createSignal('DotJS');
setName('Framework');
setName((prev) => `${prev}!`);
```

## `effect(fn, options?)`
Runs `fn` immediately (unless `options.lazy` is `true`) and tracks any signals read during execution. When dependencies change, the effect re-runs through the scheduler.

Options:
- `scheduler(effectFn)` — custom scheduling logic.
- `lazy` — skip the initial run until manually invoked.
- `onStop()` — callback executed when the effect stops.

The returned function doubles as both the runner and the effect handle; call `runner.stop()` to dispose.

```js
const [count] = createSignal(0);
const runner = effect(() => {
  console.log('Count is', count());
});

runner.stop();
```

## `flushEffects()`
Force the scheduler to process queued effects immediately—handy in tests when you need deterministic timing.
