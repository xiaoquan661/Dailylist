<script>
  import { appStore, longtermTasks, completedLongtermTasks } from '../stores/appStore.js';
  import TaskAdd from './TaskAdd.svelte';
  import TaskItem from './TaskItem.svelte';
  import EmptyState from './EmptyState.svelte';

  function handleAdd(event) {
    appStore.addLongtermTask(
      event.detail.text,
      event.detail.startDate,
      event.detail.endDate,
      event.detail.subGoals,
      event.detail.priority,
      event.detail.notes
    );
  }

  function handleToggle(event) {
    appStore.toggleLongtermTask(event.detail.id);
  }

  function handleDelete(event) {
    appStore.deleteLongtermTask(event.detail.id);
  }

  function handleUpdate(event) {
    appStore.updateLongtermTask(event.detail.id, event.detail.text, event.detail.startDate, event.detail.endDate);
  }

  function handleToggleSubGoal(event) {
    appStore.toggleSubGoal(event.detail.taskId, event.detail.path);
  }

  function handleAddSubGoal(event) {
    appStore.addSubGoal(event.detail.taskId, event.detail.text, event.detail.path || []);
  }

  function handleUpdateSubGoal(event) {
    appStore.updateSubGoal(event.detail.taskId, event.detail.path, event.detail.text);
  }

  function handleDeleteSubGoal(event) {
    appStore.deleteSubGoal(event.detail.taskId, event.detail.path);
  }

  function handleAddDateRange(event) {
    appStore.addDateRangeToSubGoal(event.detail.taskId, event.detail.path, event.detail.startDate, event.detail.endDate);
  }

  function handleRemoveDateRange(event) {
    appStore.removeDateRangeFromSubGoal(event.detail.taskId, event.detail.path);
  }

  $: allTasks = [...$longtermTasks, ...$completedLongtermTasks];
  $: hasTasks = allTasks.length > 0;
</script>

<div class="tree-view space-y-1 px-1 overflow-x-hidden">
  <TaskAdd on:add={handleAdd} />

  {#if !hasTasks}
    <EmptyState type="no-tasks" />
  {:else}
    {#each allTasks as task (task.id)}
      <TaskItem
        {task}
        on:toggle={handleToggle}
        on:delete={handleDelete}
        on:update={handleUpdate}
        on:toggleSubGoal={handleToggleSubGoal}
        on:addSubGoal={handleAddSubGoal}
        on:updateSubGoal={handleUpdateSubGoal}
        on:deleteSubGoal={handleDeleteSubGoal}
        on:addDateRange={handleAddDateRange}
        on:removeDateRange={handleRemoveDateRange}
      />
    {/each}
  {/if}
</div>