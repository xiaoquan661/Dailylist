<script>
  import { appStore, dailyTasks, completedTasks, yesterdayTasks, todaySubGoals } from '../stores/appStore.js';
  import DailyList from './DailyList.svelte';

  function handleToggle(event) {
    appStore.toggleDailyTask(event.detail.id);
  }

  function handleDelete(event) {
    appStore.deleteDailyTask(event.detail.id);
  }

  function handleUpdate(event) {
    appStore.updateDailyTask(event.detail.id, event.detail.text);
  }

  function handleMove(event) {
    appStore.moveDailyTask(event.detail.id, event.detail.direction);
  }

  function handleClearCompleted() {
    appStore.clearCompletedDaily();
  }

  function handleMoveToToday(event) {
    appStore.moveToToday(event.detail.id);
  }

  function handleMoveAllToToday() {
    appStore.moveAllToToday();
  }

  function handleClearYesterday() {
    appStore.clearYesterday();
  }

  function handleToggleCompleted() {
    appStore.toggleCompletedCollapsed();
  }

  // 处理今日二级子目标的完成切换
  function handleToggleTodaySubGoal(event, item) {
    // toggleSubGoal 内部已经处理了日期区间的进度增减，不需要额外调用
    appStore.toggleSubGoal(item.taskId, item.path);
  }

  $: allTasks = [...$dailyTasks, ...$completedTasks];
  $: relatedCompleted = $todaySubGoals.filter(item => item.subGoal.completed || item.subGoal.completedToday).length;
  $: totalCount = allTasks.length + $todaySubGoals.length;
  $: completedCount = $completedTasks.length + relatedCompleted;
  $: progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  $: pendingCount = Math.max(totalCount - completedCount, 0);
</script>

<div class="md:grid md:grid-cols-[minmax(240px,320px)_minmax(0,1fr)] md:items-start md:gap-8">
<aside class="md:sticky md:top-6">
<section class="mb-6 rounded-[26px] bg-gradient-to-br from-blue-600 to-indigo-600 p-5 text-white shadow-lg shadow-blue-200/60 md:p-6">
  <div class="flex items-start justify-between gap-4">
    <div>
      <p class="text-sm font-medium text-blue-100">今日进度</p>
      <p class="mt-1 text-3xl font-bold tracking-tight">{completedCount}<span class="text-lg font-medium text-blue-200"> / {totalCount}</span></p>
    </div>
    <div class="rounded-2xl bg-white/15 px-3 py-2 text-right backdrop-blur-sm">
      <p class="text-xl font-bold">{progress}%</p>
      <p class="text-[11px] text-blue-100">完成率</p>
    </div>
  </div>
  <div class="mt-4 h-2 overflow-hidden rounded-full bg-white/20">
    <div class="h-full rounded-full bg-white transition-all duration-500" style="width: {progress}%"></div>
  </div>
  <p class="mt-3 text-xs text-blue-100">
    {totalCount === 0 ? '从一件小事开始安排今天' : pendingCount === 0 ? '今天的计划全部完成了' : `还有 ${pendingCount} 项等待完成`}
  </p>
</section>
</aside>

<section class="min-w-0">

<div class="mb-3 flex items-center justify-between px-1">
  <h2 class="text-base font-bold text-slate-800">今日待办</h2>
  {#if allTasks.length > 0}
    <span class="rounded-full bg-slate-200/70 px-2.5 py-1 text-xs font-semibold text-slate-500">{allTasks.length} 项</span>
  {/if}
</div>

<!-- 每日任务列表 -->
<DailyList
  tasks={allTasks}
  yesterdayTasks={$yesterdayTasks}
  completedCollapsed={$appStore.ui.completedCollapsed}
  on:toggle={handleToggle}
  on:delete={handleDelete}
  on:update={handleUpdate}
  on:move={handleMove}
  on:clearCompleted={handleClearCompleted}
  on:moveToToday={handleMoveToToday}
  on:moveAllToToday={handleMoveAllToToday}
  on:clearYesterday={handleClearYesterday}
  on:toggleCompleted={handleToggleCompleted}
/>

<!-- 今日相关的二级子目标（来自长期任务） -->
{#if $todaySubGoals.length > 0}
  <div class="mt-7">
    <div class="flex items-center gap-2 mb-3 px-1">
      <svg class="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
      <span class="text-sm font-bold text-slate-700">目标中的今日行动</span>
      <span class="text-xs text-gray-400">({$todaySubGoals.length})</span>
    </div>
    <div class="space-y-2">
      {#each $todaySubGoals as item (item.taskId + '-' + item.subGoal.id)}
        <div
          class="flex items-center gap-3 py-3.5 px-4 bg-white rounded-2xl border border-slate-100
                 shadow-sm hover:border-purple-200 transition-all duration-200"
        >
          <button
            on:click={(e) => handleToggleTodaySubGoal(e, item)}
            class="w-5 h-5 rounded-full border-2 flex-shrink-0
                   flex items-center justify-center transition-all duration-200
                   {item.subGoal.completed
                     ? 'bg-green-500 border-green-500 text-white'
                     : item.subGoal.completedToday
                       ? 'bg-amber-500 border-amber-500 text-white'
                       : 'border-gray-300 hover:border-purple-400'}"
            aria-label={item.subGoal.completed ? '标记为未完成' : '标记为完成'}
          >
            {#if item.subGoal.completed || item.subGoal.completedToday}
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
              </svg>
            {/if}
          </button>

          <!-- 父任务标签 -->
          <span class="px-2 py-0.5 text-xs bg-purple-50 text-purple-600 rounded truncate max-w-[80px] font-medium" title={item.parentTask.text}>
            {item.parentTask.text}
          </span>

          <!-- 二级子目标文字 -->
          <span
            class="flex-1 text-sm break-words
                   {(item.subGoal.completed || item.subGoal.completedToday)
                     ? 'text-gray-400 line-through'
                     : 'text-gray-700'}"
          >
            {item.subGoal.text}
          </span>

          <!-- 日期进度 -->
          {#if item.subGoal.dateRange}
            <span class="text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full font-medium">
              {item.subGoal.dateRange.completedDays}/{item.subGoal.dateRange.totalDays}天
            </span>
          {/if}
        </div>
      {/each}
    </div>
  </div>
{/if}
</section>
</div>
