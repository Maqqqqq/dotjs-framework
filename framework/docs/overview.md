# Overview

This document describes the architecture and the design principles that guide the framework.

## Architecture at a Glance

- **Virtual DOM core** — `h()` creates virtual nodes, while `mountDom()` and `patchDom()` reconcile them with the real DOM so only changed nodes update.
- **Component instances** — Function components or objects with a `render` method get an instance that tracks props, state, and the rendered subtree to schedule efficient updates.
- **Fine-grained reactivity** — `createSignal()` and `effect()` power dependency tracking. Reads inside effects become dependencies and updates batch via a microtask scheduler.
- **Event delegation** — A single listener per event type lives on the container, producing synthetic events that mirror native behaviour and integrate with helper utilities.
- **Router & history abstraction** — Hash-based navigation keeps routing simple without server support, while a memory history allows testing and non-browser usage.
- **Utility surfaces** — Declarative form bindings, HTTP helpers, storage persistence, and lazy component loading cover common scenarios without third-party libraries.

## Design Principles

- Keep primitives predictable and explicit—avoid hidden magic.
- Compose features: every helper is optional and interoperates with plain JavaScript.
- Make browser and non-browser environments easy to support through graceful fallbacks.
