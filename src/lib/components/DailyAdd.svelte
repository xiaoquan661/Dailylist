<script>
  import { createEventDispatcher } from 'svelte';

  const dispatch = createEventDispatcher();

  let inputValue = '';
  let showInput = false;
  let inputEl;

  function toggleInput() {
    showInput = !showInput;
    if (showInput) {
      setTimeout(() => inputEl?.focus(), 50);
    } else {
      inputValue = '';
    }
  }

  function handleSubmit() {
    const text = inputValue.trim();
    if (!text) {
      toggleInput();
      return;
    }

    dispatch('add', { text });
    inputValue = '';
    setTimeout(() => inputEl?.focus(), 0);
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
</script>

{#if showInput}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4"
    on:click={handleBackdropClick}
    on:keydown={(e) => e.key === 'Escape' && toggleInput()}
    role="presentation"
  >
    <div
      class="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden"
      on:click|stopPropagation
      on:keydown|stopPropagation
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-dialog-title"
      tabindex="-1"
    >
      <div class="px-5 py-5">
        <h2 id="daily-dialog-title" class="text-lg font-medium text-gray-800 mb-2">添加新任务</h2>
        <p class="text-xs text-gray-400 mb-3">每行一条，回车添加多条</p>
        <textarea
          bind:this={inputEl}
          bind:value={inputValue}
          on:keydown={handleKeydown}
          placeholder="输入任务内容...（每行一条）"
          rows="4"
          class="w-full px-4 py-3 border border-gray-200 rounded-xl
                 focus:outline-none focus:ring-2 focus:ring-blue-500
                 text-base resize-none"
        ></textarea>
        <div class="flex gap-3 mt-4">
          <button
            on:click={toggleInput}
            class="flex-1 px-4 py-2.5 text-gray-600 rounded-xl hover:bg-gray-100 text-sm font-medium"
          >
            完成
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
           flex items-center justify-center"
    style="bottom: calc(6rem + env(safe-area-inset-bottom));"
    aria-label="添加任务"
  >
    +
  </button>
{/if}