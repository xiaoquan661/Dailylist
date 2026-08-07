/**
 * Count leaf goals and completed leaf goals in a task tree.
 *
 * @param {import('../types.js').SubGoal} node
 * @returns {{ total: number, completed: number }}
 */
export function countSubGoals(node) {
  if (!node.children || node.children.length === 0) {
    return { total: 1, completed: node.completed ? 1 : 0 };
  }

  return node.children.reduce((acc, child) => {
    const childCount = countSubGoals(child);
    return {
      total: acc.total + childCount.total,
      completed: acc.completed + childCount.completed
    };
  }, { total: 0, completed: 0 });
}

