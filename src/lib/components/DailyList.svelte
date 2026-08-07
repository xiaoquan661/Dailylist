<script>
  import { createEventDispatcher } from 'svelte';
  import { flip } from 'svelte/animate';
  import DailyItem from './DailyItem.svelte';
  import EmptyState from './EmptyState.svelte';

  export let tasks = [];
  export let yesterdayTasks = [];
  export let completedCollapsed = false;

  const dispatch = createEventDispatcher();
  const flipDurationMs = 200;

  let clearConfirm = false;
  let clearTimer;

  function handleToggle(event) {
    dispatch('toggle', event.detail);
  }

  function handleDelete(event) {
    dispatch('delete', event.detail);
  }

  function handleUpdate(event) {
    dispatch('update', event.detail);
  }

  function handleMove(event) {
    dispatch('move', event.detail);
  }

  function requestClear() {
    if (clearConfirm) {
      dispatch('clearCompleted');
      clearConfirm = false;
    } else {
      clearConfirm = true;
      clearTimeout(clearTimer);
      clearTimer = setTimeout(() => {
        clearConfirm = false;
      }, 3000);
    }
  }

  function handleMoveToToday(event) {
    dispatch('moveToToday', event.detail);
  }

  function handleMoveAllToToday() {
    dispatch('moveAllToToday');
  }

  function handleClearYesterday() {
    dispatch('clearYesterday');
  }

  function toggleCompleted() {
    dispatch('toggleCompleted');
  }

  $: incompleteTasks = tasks.filter(t => !t.completed);
  $: completedTasks = tasks.filter(t => t.completed);
  $: isEmpty = tasks.length === 0;
  $: allCompleted = tasks.length > 0 && incompleteTasks.length === 0;
  $: hasCompleted = completedTasks.length > 0;
  $: hasYesterday = yesterdayTasks.length > 0;
</script>

<div class="space-y-2">
  {#if isEmpty && !hasYesterday}
    <EmptyState type="empty" />
  {:else}
    <!-- 此前遗留区域 -->
    {#if hasYesterday}
      <div class="mb-4 p-4 bg-amber-50 rounded-2xl border border-amber-200/80">
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-medium text-amber-700">此前遗留</span>
          <div class="flex gap-2">
            <button
              on:click={handleMoveAllToToday}
              class="text-xs px-2 py-1 text-amber-600 hover:bg-amber-100 rounded"
            >
              全部移至今日
            </button>
            <button
              on:click={handleClearYesterday}
              class="text-xs px-2 py-1 text-gray-500 hover:bg-amber-100 rounded"
            >
              清理
            </button>
          </div>
        </div>
        {#each yesterdayTasks as task (task.id)}
          <div animate:flip={{ duration: flipDurationMs }} class="mb-2 last:mb-0">
            <DailyItem {task}
              on:toggle={handleToggle}
              on:delete={handleDelete}
              on:update={handleUpdate}
              on:move={handleMove}
              on:moveToToday={handleMoveToToday}
            />
          </div>
        {/each}
      </div>
    {/if}

    <!-- 未完成区域 -->
    {#each incompleteTasks as task (task.id)}
      <div animate:flip={{ duration: flipDurationMs }}>
        <DailyItem {task}
          on:toggle={handleToggle}
          on:delete={handleDelete}
          on:update={handleUpdate}
          on:move={handleMove}
        />
      </div>
    {/each}

    <!-- 已完成区域 -->
    {#if hasCompleted}
      <div class="mt-5 pt-4 border-t border-slate-200/80">
        <button
          type="button"
          class="mb-2 flex w-full items-center justify-between rounded-xl px-2 py-2 text-sm font-medium text-slate-500 hover:bg-white/70"
          on:click={toggleCompleted}
          aria-expanded={!completedCollapsed}
        >
          <span>{completedTasks.length} 项已完成</span>
          <svg class="h-4 w-4 transition-transform {completedCollapsed ? '' : 'rotate-180'}" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {#if !completedCollapsed}
          {#each completedTasks as task (task.id)}
            <div animate:flip={{ duration: flipDurationMs }}>
              <DailyItem {task}
                on:toggle={handleToggle}
                on:delete={handleDelete}
                on:update={handleUpdate}
                on:move={handleMove}
              />
            </div>
          {/each}

          {#if !allCompleted}
            <button
              on:click={requestClear}
              class="w-full mt-3 py-2 text-sm text-gray-400
                     hover:text-gray-600 hover:bg-white/70
                     rounded-lg transition-colors duration-200"
            >
              {clearConfirm ? '再次点击确认清空' : '清空已完成'}
            </button>
          {/if}
        {/if}
      </div>
    {/if}

    {#if allCompleted && !hasYesterday}
      <EmptyState type="all-completed" />
    {/if}
  {/if}
</div>
