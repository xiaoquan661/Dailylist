<script>
  import { appStore } from './lib/stores/appStore.js';
  import DailyView from './lib/components/DailyView.svelte';
  import LongtermView from './lib/components/LongtermView.svelte';
  import DailyAdd from './lib/components/DailyAdd.svelte';
  import BottomSwitch from './lib/components/BottomSwitch.svelte';

  $: currentTab = $appStore.ui.currentTab;

  function handleSwitch(event) {
    appStore.setCurrentTab(event.detail.tab);
  }

  function handleAdd(event) {
    appStore.addDailyTask(event.detail.text);
  }

  function getDateInfo() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const date = now.getDate();
    const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const day = dayNames[now.getDay()];
    return { month, date, day };
  }

  $: dateInfo = getDateInfo();
</script>

<div class="min-h-screen flex flex-col bg-white max-w-md mx-auto md:max-w-2xl lg:max-w-4xl">
  <header class="px-4 pt-4 pb-2">
    <div class="flex items-center gap-2">
      {#if currentTab === 'daily'}
        <svg class="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <div>
          <h1 class="text-xl font-semibold text-gray-900">
            To Do List
          </h1>
          <p class="text-sm text-gray-500">
            {dateInfo.month}月{dateInfo.date}日 {dateInfo.day}
          </p>
        </div>
      {:else}
        <svg class="w-6 h-6 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
        <div>
          <h1 class="text-xl font-semibold text-gray-900">
            Task
          </h1>
          <p class="text-sm text-gray-500">
            长期项目与目标
          </p>
        </div>
      {/if}
    </div>
  </header>

  <main class="flex-1 px-3 pb-32">
    {#if currentTab === 'daily'}
      <DailyView />
    {:else}
      <LongtermView />
    {/if}
  </main>

  {#if currentTab === 'daily'}
    <DailyAdd on:add={handleAdd} />
  {/if}

  <BottomSwitch {currentTab} on:change={handleSwitch} />
</div>
