import { h, createLazyComponent } from '../framework/runtime/src/index.js';

const LazyLargeList = createLazyComponent(() => import('./large-list.js').then((mod) => mod.LargeList), {
  placeholder: () =>
    h(
      'section',
      { className: 'panel large-list-panel' },
      h('h2', { className: 'section-heading' }, 'Lazy List Demo'),
      h('p', { className: 'muted' }, 'Preparing list…')
    ),
  fallback: (error) =>
    h(
      'section',
      { className: 'panel large-list-panel' },
      h('h2', { className: 'section-heading' }, 'Lazy List Demo'),
      h('p', { className: 'muted' }, `Failed to load list: ${error.message}`)
    ),
});

export { LazyLargeList };
