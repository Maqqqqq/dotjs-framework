# Example Application

A small ToDo experience that exercises the framework runtime:

- **Tasks view (`#/`)** – add, edit, mark complete, and delete tasks. Each task can be opened in a dedicated detail view (`#/tasks/:id`). Initial tasks load from `mock-tasks.json` using the framework HTTP helpers.
- **Stats view (`#/stats`)** – aggregate counts and completion rates derived from the shared task state, and lazy-load a large list demo on demand.
- **Shared counter** – demonstrates cross-route reactive state updates persisted to `localStorage` via the storage helpers.

## Running locally

```bash
npm install
npm run dev
# open http://127.0.0.1:4173/example/example.html
```

The router uses hash-based navigation, so you can refresh or share URLs without extra server configuration. Editing and creating tasks updates shared state client-side; refreshing will revert to the mock data payload.
