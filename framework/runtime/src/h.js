import { flattenChildren, toArray } from './utils/arrays.js';
import { isPlainObject } from './utils/objects.js';

export const TEXT_NODE = Symbol('text');

export function createTextVNode(value) {
  return {
    type: TEXT_NODE,
    props: {},
    children: [],
    text: value == null ? '' : String(value),
    key: null,
    el: null,
    component: null,
    subTree: null,
    isComponent: false,
  };
}

function normalizeChildren(children) {
  return flattenChildren(toArray(children)).map((child) => {
    if (typeof child === 'object' && child !== null) {
      return child.type === TEXT_NODE ? child : child;
    }
    return createTextVNode(child);
  });
}

function isComponentType(type) {
  if (typeof type === 'function') {
    return true;
  }

  if (isPlainObject(type) && typeof type.render === 'function') {
    return true;
  }

  return false;
}

export function h(type, props, ...children) {
  const normalizedProps = props && isPlainObject(props) ? { ...props } : {};
  const normalizedChildren = normalizeChildren(children);
  const isComponent = isComponentType(type);

  if (isComponent) {
    normalizedProps.children = normalizedChildren;
  }

  return {
    type,
    props: normalizedProps,
    children: normalizedChildren,
    key: normalizedProps.key ?? null,
    el: null,
    component: null,
    subTree: null,
    isComponent,
  };
}
