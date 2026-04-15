# Example Application

The `/example` directory contains a ToDo experience that exercises the full runtime feature set.

- **Tasks view (`#/`)** — add, edit, mark complete, and delete tasks. Each task opens in a dedicated detail view (`#/tasks/:id`). Initial tasks load from `mock-tasks.json` using the HTTP helpers.
- **Stats view (`#/stats`)** — aggregate counts and completion rates derived from shared task state, and lazy-load a large list demo on demand.
- **Shared counter** — demonstrates reactive state shared across routes and persisted to `localStorage` via `persistSignal`.

## Running locally

```bash
npm install
npm run dev
# open http://127.0.0.1:4173/example/example.html
```
