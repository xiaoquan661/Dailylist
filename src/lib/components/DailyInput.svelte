<script>
  import { createEventDispatcher } from 'svelte';

  const dispatch = createEventDispatcher();

  let inputValue = '';
  let inputEl;

  function handleSubmit() {
    const text = inputValue.trim();
    if (!text) return;

    dispatch('add', { text });
    inputValue = '';
    inputEl?.focus();
  }

  function handleKeydown(e) {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  }
</script>

<div class="relative">
  <input
    bind:this={inputEl}
    bind:value={inputValue}
    on:keydown={handleKeydown}
    type="text"
    placeholder="添加新任务..."
    class="w-full px-4 py-3 pr-12 border border-gray-200 rounded-xl
           focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
           transition-shadow duration-200 text-base"
  />
</div>
