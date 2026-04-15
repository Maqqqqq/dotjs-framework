import {
  createApp,
  h,
  createSignal,
  effect,
  stopPropagation,
  bindField,
  bindCheckbox,
  handleSubmit,
  createRouter,
  getJson,
  persistSignal,
} from '../framework/runtime/src/index.js';
import { LazyLargeList } from './lazy-list.js';

const [tasks, setTasks] = createSignal([]);
const [taskDraft, setTaskDraft] = createSignal('');
const [taskImportant, setTaskImportant] = createSignal(false);
const [filter, setFilter] = createSignal('all');
const [sharedCount, setSharedCount] = createSignal(0);
const [editingId, setEditingId] = createSignal(null);
const [editingDraft, setEditingDraft] = createSignal('');
const [editingImportant, setEditingImportant] = createSignal(false);
const [isLoading, setIsLoading] = createSignal(true);
const [loadError, setLoadError] = createSignal(null);

const router = createRouter({
  routes: [
    { path: '/', name: 'tasks' },
    { path: '/tasks/:id', name: 'task-detail' },
    { path: '/stats', name: 'stats' },
  ],
});

const [routeState, setRouteState] = createSignal(router.current);
router.subscribe((state) => setRouteState(state));

const toggleTaskCompletion = (id) =>
  setTasks((current) =>
    current.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
  );

const removeTaskById = (id) =>
  setTasks((current) => current.filter((task) => task.id !== id));

const getActivePath = () => routeState().location.pathname;

const navigateTo = (path, options) => router.navigate(path, options);

let nextTaskId = 1;

const persistCount = persistSignal([sharedCount, setSharedCount], {
  key: 'demo-shared-count',
  fallback: 0,
});

const persistFilter = persistSignal([filter, setFilter], {
  key: 'demo-task-filter',
  fallback: 'all',
});

effect(() => {
  persistCount(sharedCount());
});

effect(() => {
  persistFilter(filter());
});

async function loadTasks() {
  setIsLoading(true);
  setLoadError(null);
  try {
    const payload = await getJson('./mock-tasks.json', { cache: 'no-cache' });
    const source = Array.isArray(payload?.tasks) ? payload.tasks : [];
    const normalized = source.map((item, index) => ({
      id: typeof item.id === 'number' ? item.id : index + 1,
      text: item.text ?? 'Untitled task',
      completed: Boolean(item.completed),
      important: Boolean(item.important),
    }));
    const maxId = normalized.reduce((max, item) => (item.id > max ? item.id : max), 0);
    nextTaskId = Math.max(maxId + 1, nextTaskId);
    setTasks(normalized);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load tasks.';
    setLoadError(message);
  } finally {
    setIsLoading(false);
  }
}

loadTasks();

const Heading = ({ title }) => h('h1', null, title);

const Button = ({ onClick, children = [], type = 'button', className = '', ...rest }) =>
  h(
    'button',
    { className: ['btn', className].filter(Boolean).join(' '), type, onClick, ...rest },
    ...children
  );

const Navigation = () => {
  const activePath = getActivePath();

  const link = (path, label) =>
    h(
      Button,
      {
        key: path,
        type: 'button',
        className: activePath === path ? 'btn-secondary active' : 'btn-secondary',
        onClick: () => navigateTo(path),
      },
      label
    );

  return h('nav', { className: 'route-nav' }, link('/', 'Tasks'), link('/stats', 'Stats'));
};

const MainContent = () => {
  const state = routeState();
  const routeName = state.route ? state.route.name : 'not-found';

  if (routeName === 'task-detail') {
    return h(TaskDetailView, { taskId: state.params.id });
  }

  if (routeName === 'stats') {
    return h('div', { className: 'content-stack' }, h(StatsView), h(LazyLargeList));
  }

  if (routeName === 'tasks') {
    return h('div', { className: 'content-stack' }, h(TodoApp), h(SimpleCounters));
  }

  return h(NotFoundView);
};

const filters = {
  all: () => true,
  active: (task) => !task.completed,
  done: (task) => task.completed,
};

const TodoApp = () => {
  const loading = isLoading();
  const error = loadError();
  const inputBinding = bindField([taskDraft, setTaskDraft]);
  const checkboxBinding = bindCheckbox([taskImportant, setTaskImportant]);

  const submit = handleSubmit((values) => {
    const text = (values.task || '').trim();
    if (!text) {
      return;
    }

    const newTask = {
      id: nextTaskId++,
      text,
      important: values.important === 'yes',
      completed: false,
    };

    setTasks((current) => [...current, newTask]);
    setTaskDraft('');
    setTaskImportant(false);
  });

  const toggleTask = toggleTaskCompletion;

  const removeTask = removeTaskById;

  const startEdit = (task) => {
    setEditingId(task.id);
    setEditingDraft(task.text);
    setEditingImportant(task.important);
  };

  const resetEditState = () => {
    setEditingId(null);
    setEditingDraft('');
    setEditingImportant(false);
  };

  const editingBindings = {
    text: bindField([editingDraft, setEditingDraft], { prop: 'value', event: 'input' }),
    important: bindCheckbox([editingImportant, setEditingImportant]),
  };

  const saveEdit = handleSubmit((values) => {
    const text = (values.text || '').trim();
    if (!text) {
      resetEditState();
      return;
    }

    const important = values.important === 'yes';
    const id = editingId();
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, text, important } : task
      )
    );
    resetEditState();
  });

  const currentFilter = filter();
  const visibleTasks = tasks().filter(filters[currentFilter] ?? filters.all);
  const activeEditId = editingId();

  return h(
    'section',
    { className: 'panel todo-panel' },
    h('h2', { className: 'section-heading' }, 'Todo list'),
    h(
      'form',
      { className: 'form-card', onSubmit: submit },
      h(
        'label',
        { className: 'form-field' },
        h('span', { className: 'field-label' }, 'Next task'),
        h('input', {
          type: 'text',
          name: 'task',
          placeholder: 'Task',
          required: true,
          maxLength: 120,
          ...inputBinding,
        })
      ),
      h(
        'label',
        { className: 'checkbox-field' },
        h('input', {
          type: 'checkbox',
          name: 'important',
          value: 'yes',
          ...checkboxBinding,
        }),
        h('span', null, 'Mark as important')
      ),
      h(Button, { type: 'submit' }, 'Add Task')
    ),
    h(
      'div',
      { className: 'todo-filters' },
      ['all', 'active', 'done'].map((key) =>
        h(
          Button,
          {
            key,
            type: 'button',
            className: currentFilter === key ? 'btn-secondary active' : 'btn-secondary',
            onClick: () => setFilter(key),
            disabled: loading,
          },
          key.charAt(0).toUpperCase() + key.slice(1)
        )
      )
    ),
    loading
      ? h('p', { className: 'muted' }, 'Loading tasks…')
      : error
      ? h(
          'div',
          { className: 'load-error' },
          h('p', { className: 'muted' }, error),
          h(Button, { className: 'btn-secondary', onClick: () => loadTasks() }, 'Retry')
        )
      : visibleTasks.length
      ? h(
          'ul',
          { className: 'todo-list' },
          ...visibleTasks.map((task) => {
            const isEditing = activeEditId === task.id;

            if (isEditing) {
              const textBinding = editingBindings.text;
              const importantBinding = editingBindings.important;

              return h(
                'li',
                {
                  key: task.id,
                  className: 'todo-item editing',
                },
                h(
                  'form',
                  {
                    className: 'todo-edit-form',
                    onSubmit: saveEdit,
                  },
                  h(
                    'label',
                    { className: 'form-field' },
                    h('span', { className: 'field-label' }, 'Edit task'),
                    h('input', {
                      type: 'text',
                      name: 'text',
                      required: true,
                      maxLength: 120,
                      ...textBinding,
                    })
                  ),
                  h(
                    'label',
                    { className: 'checkbox-field' },
                    h('input', {
                      type: 'checkbox',
                      name: 'important',
                      value: 'yes',
                      ...importantBinding,
                    }),
                    h('span', null, 'Mark as important')
                  ),
                  h(
                    'div',
                    { className: 'edit-actions' },
                    h(Button, { type: 'submit' }, 'Save'),
                    h(
                      Button,
                      {
                        type: 'button',
                        className: 'btn-secondary',
                        onClick: () => resetEditState(),
                      },
                      'Cancel'
                    )
                  )
                )
              );
            }

            return h(
              'li',
              {
                key: task.id,
                className: ['todo-item', task.completed ? 'completed' : '', task.important ? 'important' : '']
                  .filter(Boolean)
                  .join(' '),
                onClick: () => toggleTask(task.id),
              },
              h('span', { className: 'todo-text' }, task.text),
              h(
                'div',
                { className: 'todo-actions' },
                h(
                  Button,
                  {
                    type: 'button',
                    className: 'btn-secondary',
                    onClick: stopPropagation(() => startEdit(task)),
                  },
                  'Edit'
                ),
                h(
                  Button,
                  {
                    type: 'button',
                    className: 'btn-secondary',
                    onClick: stopPropagation(() => navigateTo(`/tasks/${task.id}`)),
                  },
                  'Details'
                ),
                h(
                  Button,
                  {
                    type: 'button',
                    className: 'btn-secondary',
                    onClick: stopPropagation(() => removeTask(task.id)),
                  },
                  'Delete'
                )
              )
            );
          })
        )
      : h('p', { className: 'muted' }, 'No tasks yet. Get to work!')
  );
};

const TaskDetailView = ({ taskId }) => {
  const task = tasks().find((item) => String(item.id) === String(taskId));

  if (!task) {
    return h(
      'section',
      { className: 'panel detail-panel' },
      h('h2', { className: 'section-heading' }, 'Task not found'),
      h('p', { className: 'muted' }, 'The requested task does not exist.'),
      h(
        Button,
        { className: 'btn-secondary', onClick: () => navigateTo('/') },
        'Back to list'
      )
    );
  }

  const toggleCompletion = () => toggleTaskCompletion(task.id);
  const remove = () => {
    removeTaskById(task.id);
    navigateTo('/');
  };

  return h(
    'section',
    { className: 'panel detail-panel' },
    h('h2', { className: 'section-heading' }, 'Task details'),
    h('p', { className: 'detail-text' }, task.text),
    h(
      'ul',
      { className: 'detail-meta' },
      h('li', null, `Status: ${task.completed ? 'Completed' : 'Active'}`),
      h('li', null, `Importance: ${task.important ? 'Important' : 'Normal'}`)
    ),
    h(
      'div',
      { className: 'detail-actions' },
      h(Button, { onClick: toggleCompletion }, task.completed ? 'Mark active' : 'Mark complete'),
      h(Button, { className: 'btn-secondary', onClick: remove }, 'Delete task'),
      h(Button, { className: 'btn-secondary', onClick: () => navigateTo('/') }, 'Back to list')
    )
  );
};

const StatsView = () => {
  const items = tasks();
  const total = items.length;
  const completed = items.filter((task) => task.completed).length;
  const active = total - completed;
  const important = items.filter((task) => task.important).length;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  return h(
    'section',
    { className: 'panel stats-panel' },
    h('h2', { className: 'section-heading' }, 'Task stats'),
    h(
      'ul',
      { className: 'stats-list' },
      h('li', null, `Total tasks: ${total}`),
      h('li', null, `Active tasks: ${active}`),
      h('li', null, `Completed tasks: ${completed}`),
      h('li', null, `Important tasks: ${important}`),
      h('li', null, `Completion rate: ${completionRate}%`)
    ),
    total
      ? h(
          Button,
          { className: 'btn-secondary', onClick: () => navigateTo('/') },
          'Back to tasks'
        )
      : null
  );
};

const NotFoundView = () =>
  h(
    'section',
    { className: 'panel not-found-panel' },
    h('h2', { className: 'section-heading' }, 'Page not found'),
    h('p', { className: 'muted' }, 'Try heading back to the tasks view.'),
    h(Button, { className: 'btn-secondary', onClick: () => navigateTo('/') }, 'Go home')
  );

const SimpleCounters = () =>
  h(
    'section',
    { className: 'panel simple-panel' },
    h('h2', { className: 'section-heading' }, 'Counter'),
    h('p', { className: 'counter-label' }, `Count: ${sharedCount()}`),
    h(
      'div',
      { className: 'counter-actions simple-actions' },
      h(Button, { onClick: () => setSharedCount((value) => value - 1) }, '−'),
      h(Button, { onClick: () => setSharedCount((value) => value + 1) }, '+'),
      h(Button, { onClick: () => setSharedCount(0), className: 'btn-secondary' }, 'Reset')
    )
  );

function App() {
  return h(
    'main',
    { className: 'app-root' },
    h(Heading, { title: 'ToDo Example' }),
    h(Navigation),
    h(MainContent)
  );
}

const app = createApp(App, {}, { router });
app.mount(document.getElementById('app'));
