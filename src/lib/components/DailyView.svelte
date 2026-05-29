<script>
  import { appStore, dailyTasks, completedTasks, yesterdayTasks, todaySubGoals } from '../stores/appStore.js';
  import DailyList from './DailyList.svelte';

  // 追踪今天已经增加过进度的子目标（防止重复增加）- 现在由 store 层 lastIncrementedDate 控制
  let incrementedToday = new Set();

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

  function handleReorder(event) {
    appStore.reorderDaily(event.detail.tasks);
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

  // 处理今日二级子目标的完成切换
  function handleToggleTodaySubGoal(event, item) {
    // toggleSubGoal 内部已经处理了日期区间的进度增减，不需要额外调用
    appStore.toggleSubGoal(item.taskId, item.path);
  }

  // 处理今日二级子目标的删除
  function handleDeleteTodaySubGoal(event, item) {
    appStore.deleteSubGoal(item.taskId, item.path);
  }

  $: allTasks = [...$dailyTasks, ...$completedTasks];
</script>

<!-- 每日任务列表 -->
<DailyList
  tasks={allTasks}
  yesterdayTasks={$yesterdayTasks}
  on:toggle={handleToggle}
  on:delete={handleDelete}
  on:update={handleUpdate}
  on:move={handleMove}
  on:reorder={handleReorder}
  on:clearCompleted={handleClearCompleted}
  on:moveToToday={handleMoveToToday}
  on:moveAllToToday={handleMoveAllToToday}
  on:clearYesterday={handleClearYesterday}
/>

<!-- 今日相关的二级子目标（来自长期任务） -->
{#if $todaySubGoals.length > 0}
  <div class="mt-6 pt-5 border-t border-gray-100">
    <div class="flex items-center gap-2 mb-3 px-1">
      <svg class="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
      <span class="text-sm font-medium text-gray-500">今日相关</span>
      <span class="text-xs text-gray-400">({$todaySubGoals.length})</span>
    </div>
    <div class="space-y-2">
      {#each $todaySubGoals as item (item.taskId + '-' + item.subGoal.id)}
        <div
          class="flex items-center gap-3 py-2.5 px-3 bg-white rounded-xl border border-gray-100
                 hover:border-purple-200 hover:shadow-sm transition-all duration-200"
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
