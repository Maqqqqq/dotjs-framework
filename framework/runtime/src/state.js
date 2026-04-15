import { createScheduler } from './scheduler.js';

const scheduler = createScheduler();
let activeEffect = null;
const effectStack = [];

function cleanup(effectFn) {
  if (!effectFn.deps) {
    effectFn.deps = [];
    return;
  }

  effectFn.deps.forEach((dep) => {
    dep.delete(effectFn);
  });
  effectFn.deps = [];
}

function runEffect(effectFn) {
  cleanup(effectFn);
  effectFn.cancelScheduler = null;
  effectStack.push(effectFn);
  activeEffect = effectFn;

  try {
    return effectFn.fn();
  } finally {
    effectStack.pop();
    activeEffect = effectStack[effectStack.length - 1] || null;
  }
}

function scheduleEffect(effectFn) {
  if (typeof effectFn.scheduler === 'function') {
    if (effectFn.cancelScheduler) {
      effectFn.cancelScheduler();
      effectFn.cancelScheduler = null;
    }
    const cancel = effectFn.scheduler(effectFn);
    if (typeof cancel === 'function') {
      effectFn.cancelScheduler = cancel;
    }
    return;
  }

  scheduler.queue(effectFn);
}

function trackDependency(dep) {
  if (!activeEffect) {
    return;
  }

  if (!dep.has(activeEffect)) {
    dep.add(activeEffect);
    if (!activeEffect.deps) {
      activeEffect.deps = [];
    }
    activeEffect.deps.push(dep);
  }
}

function trigger(dep) {
  dep.forEach((effectFn) => {
    scheduleEffect(effectFn);
  });
}

export function effect(fn, options = {}) {
  const effectFn = function runner() {
    return runEffect(effectFn);
  };

  effectFn.fn = fn;
  effectFn.scheduler = options.scheduler;
  effectFn.deps = [];
  effectFn.cancelScheduler = null;
  effectFn.stop = () => {
    if (effectFn.cancelScheduler) {
      effectFn.cancelScheduler();
      effectFn.cancelScheduler = null;
    }
    scheduler.cancel(effectFn);
    cleanup(effectFn);
    if (typeof options.onStop === 'function') {
      options.onStop();
    }
  };

  if (options.lazy !== true) {
    effectFn();
  }

  return effectFn;
}

export function createSignal(initialValue) {
  let value = initialValue;
  const subscribers = new Set();

  const read = () => {
    trackDependency(subscribers);
    return value;
  };

  const write = (nextValue) => {
    const resolved =
      typeof nextValue === 'function' ? nextValue(value) : nextValue;

    if (Object.is(resolved, value)) {
      return;
    }

    value = resolved;
    trigger(subscribers);
  };

  return [read, write];
}

export function flushEffects() {
  scheduler.flush();
}
