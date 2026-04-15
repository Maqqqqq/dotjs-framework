# Best Practices

- **Structure state thoughtfully** — keep signals close to the components that own them and pass state downward rather than sharing.
- **Avoid unnecessary re-renders** — use effects or memoised helpers for derived values instead of recalculating complex expressions on every render.
- **Clean up side effects** — stop timers, unsubscribe from routers, and call `runner.stop()` on effects when components unmount or no longer need them.
- **Prefer delegated events** — rely on the runtime’s event system to keep behaviour consistent, especially when mixing native and synthetic handlers.
- **Use form helpers for controlled inputs** — they normalise values and reduce boilerplate, particularly for checkboxes and radios.
- **Handle HTTP failures** — catch `HttpError` and present meaningful feedback; expose cancelation by wiring `.abort()` to UI affordances.
- **Persist carefully** — `persistSignal` is useful, but sanitise user data and customise `serializer`/`parser` when necessary.
- **Lazy load strategically** — wrap infrequently used surfaces (analytics, large reports) to keep initial bundles small.
- **Testing tips** — pair `createMemoryHistory` with `createApp` for deterministic routing and call `flushEffects()` to assert state changes synchronously.
