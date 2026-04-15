// A tiny job scheduler that batches DOM updates into a microtask.
import { pushUnique, remove } from './utils/arrays.js';

const resolvedPromise = Promise.resolve();

export function createScheduler() {
  const queue = [];
  let pending = false;

  const flush = () => {
    pending = false;
    const jobs = queue.slice();
    queue.length = 0;
    jobs.forEach((job) => job());
  };

  const scheduleFlush = () => {
    if (!pending) {
      pending = true;
      resolvedPromise.then(flush);
    }
  };

  const add = (job) => {
    pushUnique(queue, job);
    scheduleFlush();
  };

  const removeJob = (job) => {
    remove(queue, job);
  };

  return {
    queue: add,
    cancel: removeJob,
    flush,
  };
}

export function createIdleScheduler() {
  if (typeof requestIdleCallback !== 'function') {
    return createScheduler();
  }

  const queue = [];
  let scheduled = false;

  const run = (deadline) => {
    scheduled = false;
    while (queue.length > 0 && (deadline.timeRemaining() > 0 || deadline.didTimeout)) {
      const job = queue.shift();
      job();
    }
    if (queue.length > 0) {
      schedule();
    }
  };

  const schedule = () => {
    if (!scheduled) {
      scheduled = true;
      requestIdleCallback(run, { timeout: 1000 });
    }
  };

  return {
    queue(job) {
      pushUnique(queue, job);
      schedule();
    },
    cancel(job) {
      remove(queue, job);
    },
    flush() {
      queue.slice().forEach((job) => job());
      queue.length = 0;
      scheduled = false;
    },
  };
}
