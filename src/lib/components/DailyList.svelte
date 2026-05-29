<script>
  import { createEventDispatcher } from 'svelte';
  import { flip } from 'svelte/animate';
  import DailyItem from './DailyItem.svelte';
  import EmptyState from './EmptyState.svelte';

  export let tasks = [];
  export let yesterdayTasks = [];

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
    <!-- 昨日遗留区域 -->
    {#if hasYesterday}
      <div class="mb-4 p-3 bg-amber-50 rounded-xl border border-amber-200">
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-medium text-amber-700">昨日遗留</span>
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
      <div class="mt-4 pt-4 border-t border-gray-200">
        <div class="text-xs text-gray-400 mb-2 px-1">
          {completedTasks.length} 项已完成
        </div>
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
                   hover:text-gray-600 hover:bg-gray-50
                   rounded-lg transition-colors duration-200"
          >
            {clearConfirm ? '确认清空已完成？' : '清空已完成'}
          </button>
        {/if}
      </div>
    {/if}

    {#if allCompleted && !hasYesterday}
      <EmptyState type="all-completed" />
    {/if}
  {/if}
</div>
