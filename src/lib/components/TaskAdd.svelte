<script>
  import { createEventDispatcher } from 'svelte';

  const dispatch = createEventDispatcher();

  let showInput = false;
  let taskName = '';
  let startDate = '';
  let endDate = '';
  let priority = null;
  let notes = '';
  let subGoalInputs = [''];
  let inputEl;

  function toggleInput() {
    showInput = !showInput;
    if (showInput) {
      setTimeout(() => inputEl?.focus(), 50);
    } else {
      resetForm();
    }
  }

  function resetForm() {
    taskName = '';
    startDate = '';
    endDate = '';
    priority = null;
    notes = '';
    subGoalInputs = [''];
  }

  function addSubGoalInput() {
    subGoalInputs = [...subGoalInputs, ''];
  }

  function removeSubGoalInput(index) {
    subGoalInputs = subGoalInputs.filter((_, i) => i !== index);
  }

  function handleSubmit() {
    const text = taskName.trim();
    if (!text) {
      toggleInput();
      return;
    }

    const subGoals = subGoalInputs
      .map(sg => sg.trim())
      .filter(sg => sg.length > 0)
      .map(sg => ({ text: sg }));

    dispatch('add', {
      text,
      startDate: startDate || null,
      endDate: endDate || null,
      subGoals,
      priority,
      notes: notes.trim() || null
    });

    resetForm();
    showInput = false;
  }

  function handleKeydown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === 'Escape') {
      toggleInput();
    }
  }

  function handleBackdropClick(e) {
    if (e.target === e.currentTarget) {
      toggleInput();
    }
  }

  function formatDateDisplay(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const month = d.getMonth() + 1;
    const day = d.getDate();
    return `${month}/${day}`;
  }
</script>

{#if showInput}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
    on:click={handleBackdropClick}
    on:keydown={(e) => e.key === 'Escape' && toggleInput()}
    role="presentation"
  >
    <div
      class="bg-white rounded-2xl shadow-2xl w-[90%] max-w-md mx-4 overflow-hidden max-h-[85vh] flex flex-col"
      on:click|stopPropagation
      on:keydown|stopPropagation
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
      tabindex="-1"
    >
      <div class="px-5 py-5 overflow-y-auto flex-1">
        <h2 id="dialog-title" class="text-lg font-medium text-gray-800 mb-4">添加任务</h2>

        <div class="mb-4">
          <input
            bind:this={inputEl}
            bind:value={taskName}
            on:keydown={handleKeydown}
            type="text"
            placeholder="任务名称..."
            class="w-full px-4 py-3 border border-gray-200 rounded-xl
                   focus:outline-none focus:ring-2 focus:ring-blue-500
                   text-base mb-3"
          />

          <div class="flex gap-3 mb-3">
            <div class="flex-1">
              <label for="start-date" class="text-xs text-gray-500 mb-1 block">开始日期</label>
              <input
                id="start-date"
                bind:value={startDate}
                type="date"
                class="w-full px-3 py-2 border border-gray-200 rounded-xl
                       focus:outline-none focus:ring-2 focus:ring-blue-500
                       text-sm"
              />
            </div>
            <div class="flex-1">
              <label for="end-date" class="text-xs text-gray-500 mb-1 block">截止日期</label>
              <input
                id="end-date"
                bind:value={endDate}
                type="date"
                class="w-full px-3 py-2 border border-gray-200 rounded-xl
                       focus:outline-none focus:ring-2 focus:ring-blue-500
                       text-sm"
              />
            </div>
          </div>

          {#if startDate && endDate}
            <p class="text-xs text-gray-400 mb-3">
              {formatDateDisplay(startDate)} - {formatDateDisplay(endDate)}
            </p>
          {/if}

          <!-- Priority selector -->
          <div class="mb-3">
            <span class="text-xs text-gray-500 mb-2 block">优先级</span>
            <div class="flex gap-2" role="group" aria-label="选择优先级">
              <button
                type="button"
                on:click={() => priority = priority === 'high' ? null : 'high'}
                class="px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                       {priority === 'high'
                         ? 'bg-red-100 text-red-600 border border-red-300'
                         : 'bg-gray-50 text-gray-500 border border-gray-200 hover:bg-gray-100'}"
              >
                高
              </button>
              <button
                type="button"
                on:click={() => priority = priority === 'medium' ? null : 'medium'}
                class="px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                       {priority === 'medium'
                         ? 'bg-yellow-100 text-yellow-600 border border-yellow-300'
                         : 'bg-gray-50 text-gray-500 border border-gray-200 hover:bg-gray-100'}"
              >
                中
              </button>
              <button
                type="button"
                on:click={() => priority = priority === 'low' ? null : 'low'}
                class="px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                       {priority === 'low'
                         ? 'bg-green-100 text-green-600 border border-green-300'
                         : 'bg-gray-50 text-gray-500 border border-gray-200 hover:bg-gray-100'}"
              >
                低
              </button>
            </div>
          </div>

          <!-- Notes -->
          <div class="mb-3">
            <label for="notes" class="text-xs text-gray-500 mb-1 block">备注</label>
            <textarea
              id="notes"
              bind:value={notes}
              rows="2"
              placeholder="添加备注..."
              class="w-full px-3 py-2 border border-gray-200 rounded-xl
                     focus:outline-none focus:ring-2 focus:ring-blue-500
                     text-sm resize-none"
            ></textarea>
          </div>
        </div>

        <!-- Sub-goals section -->
        <div class="border-t border-gray-100 pt-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm font-medium text-gray-600">子目标</span>
            <button
              on:click={addSubGoalInput}
              class="text-xs text-blue-500 hover:text-blue-600 font-medium"
            >
              + 添加子目标
            </button>
          </div>

          <div class="space-y-2">
            {#each subGoalInputs as _, index}
              <div class="flex items-center gap-2">
                <input
                  bind:value={subGoalInputs[index]}
                  type="text"
                  placeholder="子目标 {index + 1}..."
                  class="flex-1 px-3 py-2 border border-gray-200 rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-blue-500
                         text-sm"
                  on:keydown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (index === subGoalInputs.length - 1) {
                        addSubGoalInput();
                      }
                    }
                  }}
                />
                {#if subGoalInputs.length > 1}
                  <button
                    on:click={() => removeSubGoalInput(index)}
                    class="w-7 h-7 rounded flex items-center justify-center
                           text-gray-400 hover:text-red-500 hover:bg-red-50"
                    aria-label="删除子目标"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                {/if}
              </div>
            {/each}
          </div>

          {#if subGoalInputs.some(sg => sg.trim())}
            <p class="text-xs text-gray-400 mt-2">
              共 {subGoalInputs.filter(sg => sg.trim()).length} 个子目标
            </p>
          {/if}
        </div>
      </div>

      <div class="px-5 py-4 bg-gray-50 border-t border-gray-100">
        <div class="flex gap-3">
          <button
            on:click={toggleInput}
            class="flex-1 px-4 py-2.5 text-gray-600 rounded-xl hover:bg-gray-200 text-sm font-medium"
          >
            取消
          </button>
          <button
            on:click={handleSubmit}
            class="flex-1 px-4 py-2.5 bg-blue-500 text-white rounded-xl hover:bg-blue-600 text-sm font-medium"
          >
            添加
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}

{#if !showInput}
  <button
    on:click={toggleInput}
    class="fixed bottom-24 right-6 z-40
           w-14 h-14 rounded-full
           bg-blue-500 text-white text-3xl font-light
           shadow-lg hover:shadow-xl
           transform hover:scale-105 active:scale-95
           transition-all duration-200
           flex items-center justify-center
           mobile-bottom"
    aria-label="添加任务"
  >
    +
  </button>
{/if}

<style>
  .mobile-bottom {
    bottom: calc(6rem + env(safe-area-inset-bottom));
  }
  @supports (padding-bottom: env(safe-area-inset-bottom)) {
    .mobile-bottom {
      bottom: calc(6rem + env(safe-area-inset-bottom));
    }
  }
</style>
