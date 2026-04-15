import { h } from '../framework/runtime/src/index.js';

const ROWS = 5000;
const items = Array.from({ length: ROWS }, (_, index) => ({
  id: index + 1,
  text: `Item ${index + 1}`,
}));

export function LargeList() {
  return h(
    'section',
    { className: 'panel large-list-panel' },
    h('h2', { className: 'section-heading' }, 'Lazy List Demo'),
    h(
      'div',
      { className: 'large-list-container' },
      ...items.map((item) =>
        h('div', { key: item.id, className: 'large-list-row' }, item.text)
      )
    )
  );
}
