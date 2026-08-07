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

<div class="tree-view overflow-x-hidden">
  <TaskAdd on:add={handleAdd} />

  <div class="md:grid md:grid-cols-[240px_minmax(0,1fr)] md:items-start md:gap-8">
    <aside class="mb-6 grid grid-cols-2 gap-3 md:sticky md:top-6 md:grid-cols-1">
      <div class="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm md:p-5">
        <p class="text-xs font-medium text-slate-400">进行中的目标</p>
        <p class="mt-1 text-2xl font-bold text-violet-600">{$longtermTasks.length}</p>
      </div>
      <div class="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm md:p-5">
        <p class="text-xs font-medium text-slate-400">已经完成</p>
        <p class="mt-1 text-2xl font-bold text-emerald-600">{$completedLongtermTasks.length}</p>
      </div>
    </aside>

    <section class="min-w-0">
      <div class="mb-3 flex items-center justify-between px-1">
        <h2 class="text-base font-bold text-slate-800">目标列表</h2>
        {#if hasTasks}<span class="text-xs font-medium text-slate-400">{allTasks.length} 个项目</span>{/if}
      </div>

      {#if !hasTasks}
        <EmptyState type="no-tasks" />
      {:else}
        <div class="space-y-2">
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
        </div>
      {/if}
    </section>
  </div>
</div>
