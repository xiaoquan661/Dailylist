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
    class="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/35 backdrop-blur-sm"
    on:click={handleBackdropClick}
    on:keydown={(e) => e.key === 'Escape' && toggleInput()}
    role="presentation"
  >
    <div
      class="bg-white rounded-t-[28px] shadow-2xl w-full max-w-md overflow-hidden"
      on:click|stopPropagation
      on:keydown|stopPropagation
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-dialog-title"
      tabindex="-1"
    >
      <div class="px-5 pt-3 pb-5" style="padding-bottom: calc(env(safe-area-inset-bottom) + 1.25rem);">
        <div class="mx-auto mb-5 h-1.5 w-10 rounded-full bg-slate-200"></div>
        <h2 id="daily-dialog-title" class="text-xl font-bold text-slate-900 mb-1">添加今日任务</h2>
        <p class="text-sm text-slate-400 mb-4">按回车添加后，可以继续输入下一项</p>
        <textarea
          bind:this={inputEl}
          bind:value={inputValue}
          on:keydown={handleKeydown}
          placeholder="今天想完成什么？"
          rows="3"
          class="w-full px-4 py-3.5 border border-slate-200 bg-slate-50 rounded-2xl
                 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white
                 text-base resize-none"
        ></textarea>
        <div class="flex gap-3 mt-4">
          <button
            on:click={toggleInput}
            class="flex-1 px-4 py-3 text-slate-600 rounded-2xl bg-slate-100 text-sm font-semibold"
          >
            取消
          </button>
          <button
            on:click={handleSubmit}
            class="flex-1 px-4 py-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 text-sm font-semibold shadow-md shadow-blue-200"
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
    class="app-fab fixed right-5 z-40
           w-14 h-14 rounded-2xl
           bg-blue-600 text-white text-3xl font-light
           shadow-xl shadow-blue-300/60 hover:shadow-xl
           transform hover:scale-105 active:scale-95
           transition-all duration-200
           flex items-center justify-center"
    aria-label="添加任务"
  >
    +
  </button>
{/if}
