<script>
  import { createEventDispatcher } from 'svelte';

  export let currentTab = 'daily';

  const dispatch = createEventDispatcher();

  function switchTab(tab) {
    dispatch('change', { tab });
  }
</script>

<nav class="fixed inset-x-0 bottom-0 z-30 px-4 pt-2 backdrop-blur-xl md:bottom-auto md:top-5 md:px-0 md:pt-0 md:backdrop-blur-none" style="padding-bottom: calc(env(safe-area-inset-bottom) + 0.75rem);" aria-label="主导航">
  <div class="nav-panel mx-auto flex max-w-md rounded-[22px] border border-white/80 bg-white/90 p-1.5 shadow-xl shadow-slate-300/40">
    <button
      class="flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold transition-all duration-200
             {currentTab === 'daily' ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'text-slate-400'}"
      on:click={() => switchTab('daily')}
      aria-current={currentTab === 'daily' ? 'page' : undefined}
    >
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
      今日
    </button>

    <button
      class="flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold transition-all duration-200
             {currentTab === 'longterm' ? 'bg-violet-600 text-white shadow-md shadow-violet-200' : 'text-slate-400'}"
      on:click={() => switchTab('longterm')}
      aria-current={currentTab === 'longterm' ? 'page' : undefined}
    >
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3" />
      </svg>
      目标
    </button>
  </div>
</nav>
