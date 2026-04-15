// Determines whether two virtual nodes represent the same DOM node.
export function nodesEqual(a, b) {
  if (a === b) {
    return true;
  }

  if (!a || !b) {
    return false;
  }

  return a.type === b.type && a.key === b.key;
}
