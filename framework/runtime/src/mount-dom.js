import { TEXT_NODE } from './h.js';
import { setDomProp } from './utils/props.js';
import { createComponentInstance } from './component.js';
import { effect } from './state.js';
import { createScheduler } from './scheduler.js';
import { patchDom } from './patch-dom.js';
import { destroyDom } from './destroy-dom.js';

function isComponentVNode(vnode) {
  return vnode && vnode.isComponent === true;
}

const componentScheduler = createScheduler();

function scheduleComponentUpdate(job) {
  componentScheduler.queue(job);
  return () => componentScheduler.cancel(job);
}

export function mountDom(vnode, container, context = {}) {
  if (!vnode) {
    return null;
  }

  if (isComponentVNode(vnode)) {
    return mountComponent(vnode, container, context);
  }

  if (vnode.type === TEXT_NODE) {
    const textNode = document.createTextNode(vnode.text);
    vnode.el = textNode;
    container.appendChild(textNode);
    return textNode;
  }

  const element = document.createElement(vnode.type);
  vnode.el = element;

  const props = vnode.props || {};
  Object.keys(props).forEach((key) => {
    if (key === 'key' || key === 'children') {
      return;
    }
    setDomProp(element, key, props[key], context);
  });

  vnode.children.forEach((child) => {
    mountDom(child, element, context);
  });

  container.appendChild(element);
  return element;
}

function resolveParentNode(instance, fallback) {
  const currentEl = instance.subTree && instance.subTree.el;
  if (currentEl && currentEl.parentNode) {
    return currentEl.parentNode;
  }
  return fallback;
}

function mountComponent(vnode, container, context) {
  const instance = createComponentInstance(vnode.type, context);
  vnode.component = instance;
  instance.vnode = vnode;

  const runComponent = () => {
    const targetVNode = instance.vnode;
    const isMounted = instance.isMounted;
    const renderResult = isMounted
      ? instance.renderCurrent()
      : instance.renderWithProps(targetVNode.props);

    if (!renderResult) {
      if (instance.subTree) {
        destroyDom(instance.subTree);
        instance.subTree = null;
        targetVNode.subTree = null;
        targetVNode.el = null;
      }
      instance.isMounted = true;
      return;
    }

    if (!isMounted) {
      instance.subTree = renderResult;
      targetVNode.subTree = renderResult;
      mountDom(renderResult, container, context);
      targetVNode.el = renderResult.el;
      instance.isMounted = true;
      return;
    }

    const parentNode = resolveParentNode(instance, container);
    const patched = patchDom(instance.subTree, renderResult, parentNode, context);
    instance.subTree = patched;
    targetVNode.subTree = patched;
    targetVNode.el = patched ? patched.el : null;
  };

  const runner = effect(runComponent, {
    scheduler: (job) => scheduleComponentUpdate(job),
  });

  instance.effect = runner;
  instance.onUpdate(() => scheduleComponentUpdate(runner));

  return vnode.el;
}
