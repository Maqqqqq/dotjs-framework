// Simple depth-first traversal helper for virtual node trees.
export function traverseDom(vnode, visitor) {
  if (!vnode) {
    return;
  }

  visitor(vnode);

  if (vnode.children) {
    vnode.children.forEach((child) => traverseDom(child, visitor));
  }
}
