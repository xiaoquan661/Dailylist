<script>
  import { createEventDispatcher } from 'svelte';

  export let task;

  const dispatch = createEventDispatcher();

  let isEditing = false;
  let editText = '';
  let inputEl;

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
      dispatch('delete', { id: task.id });
    } else if (diff > 50) {
      dispatch('toggle', { id: task.id });
    }

    swipeOffset = 0;
  }

  function startEdit() {
    isEditing = true;
    editText = task.text;
    setTimeout(() => inputEl?.focus(), 0);
  }

  function saveEdit() {
    const text = editText.trim();
    if (text && text !== task.text) {
      dispatch('update', { id: task.id, text });
    }
    isEditing = false;
  }

  function cancelEdit() {
    isEditing = false;
    editText = task.text;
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
    dispatch('delete', { id: task.id });
  }

  function moveUp(e) {
    e.stopPropagation();
    dispatch('move', { id: task.id, direction: 'up' });
  }

  function moveDown(e) {
    e.stopPropagation();
    dispatch('move', { id: task.id, direction: 'down' });
  }

  function handleMoveToToday(e) {
    e.stopPropagation();
    dispatch('moveToToday', { id: task.id });
  }
</script>

<div
  class="relative rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-sm
         {task.completed ? 'opacity-50' : ''}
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
    style="transform: translateX({swipeOffset}px)"
  >
    <div
      class="flex items-center gap-3 min-h-14 py-3 px-4
             hover:bg-gray-50 transition-colors duration-150
             cursor-pointer group"
    >
      <button
        on:click={handleToggle}
        class="w-5 h-5 rounded-full border-2 flex-shrink-0
               flex items-center justify-center transition-all duration-200
               {task.completed
                 ? 'bg-green-500 border-green-500 text-white'
                 : 'border-gray-300 hover:border-blue-400'}"
        aria-label={task.completed ? '标记为未完成' : '标记为完成'}
      >
        {#if task.completed}
          <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
          </svg>
        {/if}
      </button>

      {#if isEditing}
        <input
          bind:this={inputEl}
          bind:value={editText}
          on:keydown={handleKeydown}
          on:blur={saveEdit}
          type="text"
          class="flex-1 px-2 py-1 border border-blue-400 rounded
                 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div class="flex gap-1">
          <button
            on:click={moveUp}
            class="w-7 h-7 rounded flex items-center justify-center
                   text-gray-400 hover:text-blue-500 hover:bg-blue-50"
            title="上移"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" />
            </svg>
          </button>
          <button
            on:click={moveDown}
            class="w-7 h-7 rounded flex items-center justify-center
                   text-gray-400 hover:text-blue-500 hover:bg-blue-50"
            title="下移"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      {:else}
        <!-- 昨日标签 -->
        {#if task.isYesterday}
          <span class="px-1.5 py-0.5 text-xs bg-amber-100 text-amber-700 rounded">昨日</span>
        {/if}
        <!-- 来源子目标标签 -->
        {#if task.sourceSubGoal}
          <span class="px-1.5 py-0.5 text-xs bg-blue-100 text-blue-700 rounded">
            {task.sourceSubGoal.text}
          </span>
        {/if}
        <span
          role="button"
          tabindex="0"
          class="flex-1 text-base break-words min-w-0
                 {task.completed
                   ? 'text-gray-400 line-through'
                   : 'text-gray-900'}"
          on:dblclick={startEdit}
          on:keydown={(e) => e.key === 'Enter' && startEdit()}
        >
          {task.text}
        </span>

        <!-- Edit button (always visible on mobile) -->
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

        <!-- 移至今日 button -->
        {#if task.isYesterday}
          <button
            on:click={handleMoveToToday}
            class="w-7 h-7 rounded flex items-center justify-center
                   text-amber-500 hover:text-amber-700 hover:bg-amber-50
                   transition-all duration-150 opacity-60 hover:opacity-100"
            title="移至今日"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
          </button>
        {/if}
      {/if}
    </div>
  </div>
</div>
