<script>
  import { onMount } from 'svelte';
  import { appStore } from './lib/stores/appStore.js';
  import DailyView from './lib/components/DailyView.svelte';
  import TreeView from './lib/components/TreeView.svelte';
  import DailyAdd from './lib/components/DailyAdd.svelte';
  import BottomSwitch from './lib/components/BottomSwitch.svelte';

  $: currentTab = $appStore.ui.currentTab;

  function handleSwitch(event) {
    appStore.setCurrentTab(event.detail.tab);
  }

  function handleAdd(event) {
    appStore.addDailyTask(event.detail.text);
  }

  let now = new Date();

  function getDateInfo(currentDate) {
    const now = currentDate;
    const month = now.getMonth() + 1;
    const date = now.getDate();
    const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const day = dayNames[now.getDay()];
    return { month, date, day };
  }

  $: dateInfo = getDateInfo(now);

  onMount(() => {
    const timer = setInterval(() => {
      now = new Date();
      appStore.rolloverDay();
    }, 60_000);
    return () => clearInterval(timer);
  });
</script>

<div class="app-shell min-h-[100dvh] flex flex-col">
  <header class="px-5 pb-5 safe-top">
    <div class="mx-auto flex w-full max-w-6xl items-end justify-between gap-4 md:pr-80">
      {#if currentTab === 'daily'}
        <div>
          <p class="text-sm font-medium text-blue-600 mb-1">
            {dateInfo.month}月{dateInfo.date}日 {dateInfo.day}
          </p>
          <h1 class="text-[28px] leading-tight font-bold tracking-tight text-slate-900">今天</h1>
        </div>
        <div class="w-11 h-11 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      {:else}
        <div>
          <p class="text-sm font-medium text-violet-600 mb-1">长期项目与目标</p>
          <h1 class="text-[28px] leading-tight font-bold tracking-tight text-slate-900">目标</h1>
        </div>
        <div class="w-11 h-11 rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
        </div>
      {/if}
    </div>
  </header>

  <main class="mx-auto w-full max-w-6xl flex-1 px-4 pb-32 md:px-8 md:pb-12">
    {#if currentTab === 'daily'}
      <DailyView />
    {:else}
      <TreeView />
    {/if}
  </main>

  {#if currentTab === 'daily'}
    <DailyAdd on:add={handleAdd} />
  {/if}

  <BottomSwitch {currentTab} on:change={handleSwitch} />
</div>
