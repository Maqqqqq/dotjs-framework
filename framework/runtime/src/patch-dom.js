import { TEXT_NODE } from './h.js';
import { nodesEqual } from './nodes-equal.js';
import { mountDom } from './mount-dom.js';
import { destroyDom } from './destroy-dom.js';
import { patchDomProp } from './utils/props.js';

function isComponentVNode(vnode) {
  return vnode && vnode.isComponent === true;
}

export function patchDom(prevVNode, nextVNode, container, context = {}) {
  if (!prevVNode) {
    mountDom(nextVNode, container, context);
    return nextVNode;
  }

  if (!nextVNode) {
    destroyDom(prevVNode);
    return null;
  }

  return patchNode(prevVNode, nextVNode, container, context);
}

function patchNode(prevVNode, nextVNode, container, context) {
  if (isComponentVNode(prevVNode) || isComponentVNode(nextVNode)) {
    return patchComponent(prevVNode, nextVNode, container, context);
  }

  if (prevVNode.type === TEXT_NODE && nextVNode.type === TEXT_NODE) {
    nextVNode.el = prevVNode.el;
    if (prevVNode.text !== nextVNode.text && nextVNode.el) {
      nextVNode.el.textContent = nextVNode.text;
    }
    return nextVNode;
  }

  if (prevVNode.type === TEXT_NODE || nextVNode.type === TEXT_NODE) {
    destroyDom(prevVNode);
    mountDom(nextVNode, container, context);
    return nextVNode;
  }

  if (!nodesEqual(prevVNode, nextVNode)) {
    destroyDom(prevVNode);
    mountDom(nextVNode, container, context);
    return nextVNode;
  }

  const element = (nextVNode.el = prevVNode.el);

  patchProps(prevVNode, nextVNode, element, context);
  patchChildren(prevVNode, nextVNode, element, context);

  return nextVNode;
}

function patchComponent(prevVNode, nextVNode, container, context) {
  if (!isComponentVNode(prevVNode)) {
    destroyDom(prevVNode);
    mountDom(nextVNode, container, context);
    return nextVNode;
  }

  if (!isComponentVNode(nextVNode) || prevVNode.type !== nextVNode.type) {
    destroyDom(prevVNode);
    mountDom(nextVNode, container, context);
    return nextVNode;
  }

  const instance = (nextVNode.component = prevVNode.component);
  nextVNode.subTree = prevVNode.subTree;
  nextVNode.el = prevVNode.el;
  instance.vnode = nextVNode;
  instance.updateProps(nextVNode.props || {});

  return nextVNode;
}

function patchProps(prevVNode, nextVNode, element, context) {
  const prevProps = prevVNode.props || {};
  const nextProps = nextVNode.props || {};

  Object.keys(prevProps).forEach((key) => {
    if (key === 'key' || key === 'children') {
      return;
    }

    if (!(key in nextProps)) {
      patchDomProp(element, key, prevProps[key], undefined, context);
    }
  });

  Object.keys(nextProps).forEach((key) => {
    if (key === 'key' || key === 'children') {
      return;
    }
    patchDomProp(element, key, prevProps[key], nextProps[key], context);
  });
}

function patchChildren(prevVNode, nextVNode, element, context) {
  const prevChildren = prevVNode.children || [];
  const nextChildren = nextVNode.children || [];
  const commonLength = Math.min(prevChildren.length, nextChildren.length);

  for (let index = 0; index < commonLength; index += 1) {
    nextChildren[index] = patchNode(prevChildren[index], nextChildren[index], element, context);
  }

  if (prevChildren.length > nextChildren.length) {
    for (let index = commonLength; index < prevChildren.length; index += 1) {
      destroyDom(prevChildren[index]);
    }
  } else if (nextChildren.length > prevChildren.length) {
    for (let index = commonLength; index < nextChildren.length; index += 1) {
      mountDom(nextChildren[index], element, context);
    }
  }
}
