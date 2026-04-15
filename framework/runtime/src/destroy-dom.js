import { TEXT_NODE } from './h.js';

function isComponentVNode(vnode) {
  return vnode && vnode.isComponent === true;
}

export function destroyDom(vnode) {
  if (!vnode) {
    return;
  }

  if (isComponentVNode(vnode)) {
    destroyComponent(vnode);
    return;
  }

  if (!vnode.el) {
    return;
  }

  if (vnode.type !== TEXT_NODE) {
    vnode.children.forEach((child) => destroyDom(child));
  }

  const parent = vnode.el.parentNode;
  if (parent) {
    parent.removeChild(vnode.el);
  }
}

function destroyComponent(vnode) {
  if (vnode.component && typeof vnode.component.teardown === 'function') {
    vnode.component.teardown();
  }

  if (vnode.subTree) {
    destroyDom(vnode.subTree);
  }

  vnode.component = null;
  vnode.subTree = null;
  vnode.el = null;
}
