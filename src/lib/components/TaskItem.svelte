<script>
  import { createEventDispatcher } from 'svelte';
  import SubGoalItem from './SubGoalItem.svelte';

  export let task;

  const dispatch = createEventDispatcher();

  let isEditing = false;
  let editText = '';
  let editStartDate = '';
  let editEndDate = '';
  let inputEl;

  let showAddSubGoal = false;
  let newSubGoalText = '';
  let showDeleteConfirm = false;

  // Swipe detection
  let touchStartX = 0;
  let touchCurrentX = 0;
  let swipeOffset = 0;
  let isSwiping = false;

  function handleTouchStart(e) {
    touchStartX = e.touches[0].clientX;
    touchCurrentX = touchStartX;
    isSwiping = true;
  }

  function handleTouchMove(e) {
    if (!isSwiping) return;
    touchCurrentX = e.touches[0].clientX;
    const diff = touchCurrentX - touchStartX;
    swipeOffset = Math.max(-80, Math.min(80, diff));
  }

  function handleTouchEnd() {
    if (!isSwiping) return;
    isSwiping = false;

    const diff = touchCurrentX - touchStartX;

    if (diff < -50) {
      showDeleteConfirm = true;
    } else if (diff > 50) {
      dispatch('toggle', { id: task.id });
    }

    swipeOffset = 0;
  }

  function startEdit() {
    isEditing = true;
    editText = task.text;
    editStartDate = task.startDate || '';
    editEndDate = task.endDate || '';
    setTimeout(() => inputEl?.focus(), 0);
  }

  function saveEdit() {
    const text = editText.trim();
    if (text) {
      dispatch('update', {
        id: task.id,
        text,
        startDate: editStartDate || null,
        endDate: editEndDate || null
      });
    }
    isEditing = false;
  }

  function cancelEdit() {
    isEditing = false;
    editText = task.text;
    editStartDate = task.startDate || '';
    editEndDate = task.endDate || '';
  }

  function handleKeydown(e) {
    if (e.key === 'Enter') {
      saveEdit();
    } else if (e.key === 'Escape') {
      cancelEdit();
    }
  }

  function handleToggle() {
    if (!isEditing) {
      dispatch('toggle', { id: task.id });
    }
  }

  function handleDelete(e) {
    e.stopPropagation();
    showDeleteConfirm = true;
  }

  function confirmDelete() {
    dispatch('delete', { id: task.id });
    showDeleteConfirm = false;
  }

  function cancelDelete() {
    showDeleteConfirm = false;
  }

  function handleAddSubGoal() {
    if (newSubGoalText.trim()) {
      dispatch('addSubGoal', { taskId: task.id, text: newSubGoalText.trim(), path: [] });
      newSubGoalText = '';
      showAddSubGoal = false;
    }
  }

  // Pass-through handlers for SubGoalItem events
  function handleSubGoalToggle(event) {
    dispatch('toggleSubGoal', { taskId: task.id, path: event.detail.path });
  }

  function handleSubGoalDelete(event) {
    dispatch('deleteSubGoal', { taskId: task.id, path: event.detail.path });
  }

  function handleSubGoalUpdate(event) {
    dispatch('updateSubGoal', { taskId: task.id, path: event.detail.path, text: event.detail.text });
  }

  function handleSubGoalAdd(event) {
    dispatch('addSubGoal', { taskId: task.id, text: event.detail.text, path: event.detail.path });
  }

  function handleSubGoalAddDateRange(event) {
    dispatch('addDateRange', { taskId: task.id, path: event.detail.path, startDate: event.detail.startDate, endDate: event.detail.endDate });
  }

  function handleSubGoalRemoveDateRange(event) {
    dispatch('removeDateRange', { taskId: task.id, path: event.detail.path });
  }

  function handleSubGoalKeydown(e) {
    if (e.key === 'Enter') {
      handleAddSubGoal();
    } else if (e.key === 'Escape') {
      newSubGoalText = '';
      showAddSubGoal = false;
    }
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const month = d.getMonth() + 1;
    const day = d.getDate();
    return `${month}/${day}`;
  }

  function formatCompletedDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const month = d.getMonth() + 1;
    const day = d.getDate();
    return `${month}月${day}日`;
  }

  // Count total and completed subGoals recursively
  function countSubGoals(node) {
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

  $: swipeStyle = swipeOffset !== 0
    ? `transform: translateX(${swipeOffset}px)`
    : '';
  $: dateRange = task.startDate || task.endDate
    ? `${formatDate(task.startDate)}${task.startDate && task.endDate ? ' - ' : ''}${formatDate(task.endDate)}`
    : '';
  $: subGoalStats = (() => {
    if (!task.subGoals || task.subGoals.length === 0) {
      return { total: 0, completed: 0 };
    }
    return task.subGoals.reduce((acc, sg) => {
      const count = countSubGoals(sg);
      return {
        total: acc.total + count.total,
        completed: acc.completed + count.completed
      };
    }, { total: 0, completed: 0 });
  })();
  $: progress = subGoalStats.total > 0 ? (subGoalStats.completed / subGoalStats.total) * 100 : 0;
</script>

<div
  class="relative rounded-xl border border-gray-200 overflow-hidden
         {task.completed ? 'opacity-60' : ''}
         transition-all duration-200"
  role="listitem"
  on:touchstart={handleTouchStart}
  on:touchmove={handleTouchMove}
  on:touchend={handleTouchEnd}
>
  <!-- Background indicators for swipe -->
  {#if swipeOffset < 0}
    <div class="absolute inset-0 bg-red-100 flex items-center justify-end pr-4">
      <svg class="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
    </div>
  {:else if swipeOffset > 0}
    <div class="absolute inset-0 bg-green-100 flex items-center justify-start pl-4">
      <svg class="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
      </svg>
    </div>
  {/if}

  <!-- Swipeable content -->
  <div
    class="relative bg-white"
    style={swipeStyle}
  >
    <!-- Main task header -->
    <div
      class="flex items-center gap-3 py-3 px-3
             hover:bg-gray-50 transition-colors duration-150
             cursor-pointer group"
    >
      <button
        on:click={handleToggle}
        class="w-5 h-5 rounded-full border-2 flex-shrink-0
               flex items-center justify-center transition-all duration-200
               {task.completed
                 ? 'bg-green-500 border-green-500 text-white animate-complete'
                 : 'border-gray-300 hover:border-blue-400 hover:scale-110'}
               {!task.completed ? 'hover:scale-110' : ''}"
        class:animate-complete={task.completed}
        aria-label={task.completed ? '标记为未完成' : '标记为完成'}
      >
        {#if task.completed}
          <svg class="w-3 h-3 animate-checkmark" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
          </svg>
        {/if}
      </button>

      {#if isEditing}
        <div class="flex-1 space-y-2">
          <input
            bind:this={inputEl}
            bind:value={editText}
            on:keydown={handleKeydown}
            type="text"
            class="w-full px-2 py-1 border border-blue-400 rounded
                   focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
          <div class="flex gap-2">
            <input
              bind:value={editStartDate}
              type="date"
              class="flex-1 px-2 py-1 border border-gray-200 rounded text-xs"
            />
            <input
              bind:value={editEndDate}
              type="date"
              class="flex-1 px-2 py-1 border border-gray-200 rounded text-xs"
            />
          </div>
        </div>
      {:else}
        <div class="flex-1 min-w-0" on:dblclick={startEdit} on:keydown={(e) => e.key === 'Enter' && startEdit()} role="button" tabindex="0">
          <div class="flex items-center gap-2 flex-wrap">
            <p class="text-base font-medium break-words
                      {task.completed
                        ? 'text-gray-400 line-through'
                        : 'text-gray-900'}">
              {task.text}
            </p>
            {#if task.priority}
              <span class="priority-badge priority-{task.priority}">
                {task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}
              </span>
            {/if}
          </div>
          {#if dateRange}
            <p class="text-xs text-gray-400 mt-0.5">
              {dateRange}
            </p>
          {/if}
          {#if task.notes}
            <p class="text-xs text-gray-500 mt-1 italic">
              {task.notes}
            </p>
          {/if}
        </div>

        <!-- Edit button (always visible) -->
        <button
          on:click={startEdit}
          class="w-7 h-7 rounded flex-shrink-0 flex items-center justify-center
                 text-gray-300 hover:text-blue-500 hover:bg-blue-50
                 transition-all duration-150 opacity-40 hover:opacity-100"
          title="编辑任务"
          aria-label="编辑任务"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>

        <!-- Delete button -->
        <button
          on:click={handleDelete}
          class="w-7 h-7 rounded flex-shrink-0 flex items-center justify-center
                 text-gray-300 hover:text-red-500 hover:bg-red-50
                 transition-all duration-150 opacity-40 hover:opacity-100"
          aria-label="删除任务"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      {/if}
    </div>

    <!-- SubGoals section -->
    <div class="px-3 pb-3 pl-6">
      <!-- Progress bar -->
      {#if subGoalStats.total > 0}
        <div class="flex items-center gap-2 mb-2">
          <div class="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              class="h-full bg-blue-500 rounded-full transition-all duration-300"
              style="width: {progress}%"
            ></div>
          </div>
          <span class="text-xs text-gray-400">
            {subGoalStats.completed}/{subGoalStats.total}
          </span>
        </div>
      {/if}

      <!-- SubGoal tree -->
      <div class="space-y-0.5">
        {#each task.subGoals || [] as subGoal (subGoal.id)}
          <SubGoalItem
            {subGoal}
            path={[]}
            depth={0}
            on:toggle={handleSubGoalToggle}
            on:delete={handleSubGoalDelete}
            on:update={handleSubGoalUpdate}
            on:add={handleSubGoalAdd}
            on:addDateRange={handleSubGoalAddDateRange}
            on:removeDateRange={handleSubGoalRemoveDateRange}
          />
        {/each}
      </div>

      <!-- Add subGoal input -->
      {#if showAddSubGoal}
        <div class="flex items-center gap-2 py-1">
          <input
            bind:value={newSubGoalText}
            on:keydown={handleSubGoalKeydown}
            on:blur={() => {
              if (newSubGoalText.trim()) {
                handleAddSubGoal();
              } else {
                showAddSubGoal = false;
              }
            }}
            type="text"
            placeholder="输入子目标，回车提交..."
            class="flex-1 px-2 py-1 border border-blue-400 rounded text-sm
                   focus:outline-none focus:ring-2 focus:ring-blue-500"
            autofocus
          />
        </div>
      {/if}

      <!-- Add subGoal button -->
      {#if !showAddSubGoal}
        <button
          on:click={() => showAddSubGoal = true}
          class="mt-2 text-xs text-blue-500 hover:text-blue-600 font-medium"
        >
          + 添加子目标
        </button>
      {/if}
    </div>

    {#if task.completed && task.completedAt}
      <div class="px-3 pb-2 pl-10">
        <p class="text-xs text-green-500">
          完成于 {formatCompletedDate(task.completedAt)}
        </p>
      </div>
    {/if}

    <!-- Delete confirmation dialog -->
    {#if showDeleteConfirm}
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
        <div class="bg-white rounded-xl shadow-2xl p-5 mx-4 w-[280px]">
          <h3 class="text-base font-medium text-gray-800 mb-2">确认删除</h3>
          <p class="text-sm text-gray-500 mb-4">
            确定要删除任务"<span class="font-medium">{task.text}</span>"吗？此操作不可撤销。
          </p>
          <div class="flex gap-3">
            <button
              on:click={cancelDelete}
              class="flex-1 px-4 py-2 text-gray-600 rounded-lg hover:bg-gray-100 text-sm font-medium"
            >
              取消
            </button>
            <button
              on:click={confirmDelete}
              class="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm font-medium"
            >
              删除
            </button>
          </div>
        </div>
      </div>
    {/if}
  </div>
</div>

<style>
  .priority-badge {
    display: inline-block;
    padding: 1px 6px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 500;
  }

  .priority-high {
    background-color: #fef2f2;
    color: #dc2626;
    border: 1px solid #fecaca;
  }

  .priority-medium {
    background-color: #fefce8;
    color: #ca8a04;
    border: 1px solid #fef08a;
  }

  .priority-low {
    background-color: #f0fdf4;
    color: #16a34a;
    border: 1px solid #bbf7d0;
  }

  @keyframes checkmark-pop {
    0% {
      transform: scale(0);
      opacity: 0;
    }
    60% {
      transform: scale(1.4);
    }
    100% {
      transform: scale(1);
      opacity: 1;
    }
  }

  @keyframes complete-pulse {
    0% {
      box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.5);
    }
    50% {
      box-shadow: 0 0 0 12px rgba(34, 197, 94, 0);
    }
    100% {
      box-shadow: 0 0 0 0 rgba(34, 197, 94, 0);
    }
  }

  .animate-checkmark {
    animation: checkmark-pop 0.5s ease-out forwards;
  }

  .animate-complete {
    animation: complete-pulse 1s ease-out;
  }
</style>
