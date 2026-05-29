<script>
  import { createEventDispatcher } from 'svelte';

  export let currentTab = 'daily';

  const dispatch = createEventDispatcher();

  function switchTab(tab) {
    dispatch('change', { tab });
  }
</script>

<div class="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200
            flex"
     style="padding-bottom: env(safe-area-inset-bottom);"
>
  <button
    class="flex-1 py-3 text-base font-medium transition-colors duration-200
           flex items-center justify-center gap-2
           {currentTab === 'daily'
             ? 'text-blue-600'
             : 'text-gray-400 hover:text-gray-600'}"
    on:click={() => switchTab('daily')}
  >
    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
    Daily
  </button>

  <button
    class="flex-1 py-3 text-base font-medium transition-colors duration-200
           flex items-center justify-center gap-2
           {currentTab === 'longterm'
             ? 'text-blue-600'
             : 'text-gray-400 hover:text-gray-600'}"
    on:click={() => switchTab('longterm')}
  >
    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    </svg>
    Task
  </button>
</div>
