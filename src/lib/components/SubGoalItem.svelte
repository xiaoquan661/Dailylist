<script>
  import { createEventDispatcher } from 'svelte';

  export let subGoal;
  export let path = [];
  export let depth = 0;

  const dispatch = createEventDispatcher();

  let isEditing = false;
  let editText = '';
  let newChildText = '';
  let showAddChild = false;
  let isExpanded = true;

  // 日期区间相关状态
  let showDateRangePicker = false;
  let rangeStartDate = '';
  let rangeEndDate = '';

  // 层级样式：深度越大，字号越小、颜色越淡
  $: depthStyles = getDepthStyles(depth);

  function getDepthStyles(d) {
    const base = {
      fontSize: Math.max(12, 14 - d * 1.5) + 'px',
      indent: d * 20,
      opacity: Math.max(0.6, 1 - d * 0.1),
      showProgress: d < 2
    };
    return base;
  }

  $: currentPath = [...path, subGoal.id];
  $: hasChildren = subGoal.children && subGoal.children.length > 0;
  $: totalCount = countSubGoals(subGoal).total;
  $: completedCount = countSubGoals(subGoal).completed;
  $: progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // 二级子目标判断（depth === 1）
  $: isLevel2 = depth === 1;

  // 日期区间进度计算
  $: dateRange = subGoal.dateRange || null;
  $: dateProgressText = dateRange ? `${dateRange.completedDays}/${dateRange.totalDays}天` : '';

  function countSubGoals(node) {
    if (!node.children || node.children.length === 0) {
      return { total: 1, completed: node.completed ? 1 : 0 };
    }
    return node.children.reduce((acc, child) => {
      const childCount = countSubGoals(child);
      return {
        total: acc.total + childCount.total,
        completed: acc.completed + childCount.completed
      };
    }, { total: 0, completed: 0 });
  }

  function handleToggle() {
    dispatch('toggle', { path: currentPath });
  }

  function handleDelete() {
    dispatch('delete', { path: currentPath });
  }

  function startEdit() {
    isEditing = true;
    editText = subGoal.text;
  }

  function saveEdit() {
    if (editText.trim()) {
      dispatch('update', { path: currentPath, text: editText.trim() });
    }
    isEditing = false;
  }

  function cancelEdit() {
    isEditing = false;
    editText = subGoal.text;
  }

  function handleKeydown(e) {
    if (e.key === 'Enter') {
      saveEdit();
    } else if (e.key === 'Escape') {
      cancelEdit();
    }
  }

  function toggleExpand() {
    isExpanded = !isExpanded;
  }

  function handleAddChild() {
    if (newChildText.trim()) {
      dispatch('add', { path: currentPath, text: newChildText.trim() });
      newChildText = '';
      showAddChild = false;
    }
  }

  function handleChildKeydown(e) {
    if (e.key === 'Enter') {
      handleAddChild();
    } else if (e.key === 'Escape') {
      newChildText = '';
      showAddChild = false;
    }
  }

  // 日期区间相关处理
  function openDateRangePicker() {
    showDateRangePicker = true;
    const today = new Date();
    rangeStartDate = today.toISOString().split('T')[0];
    rangeEndDate = today.toISOString().split('T')[0];
  }

  function closeDateRangePicker() {
    showDateRangePicker = false;
    rangeStartDate = '';
    rangeEndDate = '';
  }

  function handleAddDateRange() {
    if (rangeStartDate && rangeEndDate) {
      dispatch('addDateRange', { path: currentPath, startDate: rangeStartDate, endDate: rangeEndDate });
      closeDateRangePicker();
    }
  }

  function handleDateRangeKeydown(e) {
    if (e.key === 'Enter') {
      handleAddDateRange();
    } else if (e.key === 'Escape') {
      closeDateRangePicker();
    }
  }

  function handleRemoveDateRange() {
    dispatch('removeDateRange', { path: currentPath });
  }

  function formatDateDisplay(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const month = d.getMonth() + 1;
    const day = d.getDate();
    return `${month}月${day}日`;
  }
</script>

<div class="subgoal-item">
  <!-- 树形连接线 -->
  {#if depth > 0}
    <div class="tree-line" style="left: {depthStyles.indent - 12}px"></div>
  {/if}

  <div
    class="subgoal-row"
    style="padding-left: {depthStyles.indent}px"
  >
    <!-- 展开/折叠箭头 -->
    <button
      on:click={toggleExpand}
      class="expand-btn"
      aria-label={isExpanded ? '折叠' : '展开'}
      style="opacity: {depthStyles.opacity}"
    >
      {#if hasChildren}
        <svg
          class="w-3 h-3 transition-transform duration-200 {isExpanded ? 'rotate-90' : ''}"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
      {:else}
        <span class="w-3 h-3"></span>
      {/if}
    </button>

    <!-- 复选框 -->
    <button
      on:click={handleToggle}
      class="checkbox"
      class:completed={subGoal.completed}
      class:completed-today={isLevel2 && subGoal.completedToday && !subGoal.completed}
      aria-label={subGoal.completed ? '标记为未完成' : '标记为完成'}
    >
      {#if subGoal.completed || (isLevel2 && subGoal.completedToday)}
        <svg class="w-3 h-3 checkmark" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
        </svg>
      {/if}
    </button>

    <!-- 文本 -->
    {#if isEditing}
      <input
        bind:value={editText}
        on:keydown={handleKeydown}
        on:blur={saveEdit}
        type="text"
        class="edit-input"
        autofocus
      />
    {:else}
      <span
        class="subgoal-text"
        class:completed={subGoal.completed}
        style="font-size: {depthStyles.fontSize}"
        on:dblclick={startEdit}
        role="button"
        tabindex="0"
        on:keydown={(e) => e.key === 'Enter' && startEdit()}
      >
        {subGoal.text}
      </span>
    {/if}

    <!-- 进度 -->
    {#if hasChildren && depthStyles.showProgress}
      <span class="progress-badge" class:all-done={completedCount === totalCount}>
        {completedCount}/{totalCount}
      </span>
    {/if}

    <!-- 日期区间进度（二级子目标） -->
    {#if isLevel2 && dateRange}
      <span class="date-progress-badge" class:all-done={dateRange.completedDays === dateRange.totalDays}>
        {dateProgressText}
      </span>
    {/if}

    <!-- 操作按钮 -->
    <div class="actions">
      <!-- Edit button -->
      <button
        on:click={startEdit}
        class="action-btn edit-btn"
        title="编辑"
      >
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      </button>
      {#if isLevel2}
        <button
          type="button"
          on:click|stopPropagation={openDateRangePicker}
          class="action-btn add-btn"
          title="设置日期区间"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </button>
      {/if}
      {#if !isLevel2}
        <button
          on:click={() => showAddChild = true}
          class="action-btn add-btn"
          title="添加子目标"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      {/if}
      <button
        on:click={handleDelete}
        class="action-btn delete-btn"
        title="删除"
      >
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  </div>

  <!-- 添加子目标输入框 -->
  {#if showAddChild}
    <div class="add-child-row" style="padding-left: {depthStyles.indent + 20}px">
      <span class="add-child-bullet">└</span>
      <input
        bind:value={newChildText}
        on:keydown={handleChildKeydown}
        on:blur={() => {
          if (newChildText.trim()) {
            handleAddChild();
          } else {
            showAddChild = false;
          }
        }}
        type="text"
        placeholder="输入子目标，回车提交..."
        class="add-child-input"
        autofocus
      />
    </div>
  {/if}

  <!-- 日期区间选择器（二级子目标） -->
  {#if showDateRangePicker}
    <div class="date-range-picker-row" style="padding-left: {depthStyles.indent + 20}px">
      <input
        bind:value={rangeStartDate}
        on:keydown={handleDateRangeKeydown}
        type="date"
        class="date-input"
      />
      <span class="text-gray-400 text-xs">至</span>
      <input
        bind:value={rangeEndDate}
        on:keydown={handleDateRangeKeydown}
        type="date"
        class="date-input"
      />
      <button on:click={handleAddDateRange} class="date-confirm-btn">设置</button>
      <button on:click={closeDateRangePicker} class="date-cancel-btn">取消</button>
    </div>
  {/if}

  <!-- 日期区间显示（二级子目标） -->
  {#if isLevel2 && dateRange}
    <div class="date-range-display" style="padding-left: {depthStyles.indent + 20}px">
      <span class="date-range-text">
        {formatDateDisplay(dateRange.startDate)} - {formatDateDisplay(dateRange.endDate)}
      </span>
      <button
        on:click={handleRemoveDateRange}
        class="date-remove-btn"
        title="清除日期区间"
      >
        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  {/if}

  <!-- 子节点 -->
  {#if hasChildren && isExpanded}
    <div class="children">
      {#each subGoal.children as child (child.id)}
        <svelte:self
          subGoal={child}
          path={currentPath}
          depth={depth + 1}
          on:toggle
          on:delete
          on:update
          on:add
          on:addDateRange
          on:removeDateRange
        />
      {/each}
    </div>
  {/if}
</div>

<style>
  .subgoal-item {
    position: relative;
  }

  .tree-line {
    position: absolute;
    top: 0;
    width: 12px;
    height: 100%;
    border-left: 1px dashed #d1d5db;
    pointer-events: none;
  }

  .subgoal-row {
    display: flex;
    align-items: center;
    gap: 6px;
    padding-top: 6px;
    padding-bottom: 6px;
    padding-right: 8px;
    border-radius: 6px;
    transition: background-color 0.15s;
  }

  .subgoal-row:hover {
    background-color: #f9fafb;
  }

  .expand-btn {
    width: 16px;
    height: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #9ca3af;
    transition: color 0.15s, transform 0.2s;
    flex-shrink: 0;
  }

  .expand-btn:hover {
    color: #6b7280;
  }

  .checkbox {
    width: 20px;
    height: 20px;
    min-width: 20px;
    min-height: 20px;
    border-radius: 4px;
    border: 1.5px solid #d1d5db;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
    flex-shrink: 0;
    background: white;
    padding: 0;
    margin: 0;
  }

  .checkbox:hover {
    border-color: #3b82f6;
    transform: scale(1.1);
  }

  .checkbox.completed {
    background-color: #22c55e;
    border-color: #22c55e;
    color: white;
    animation: subgoal-complete 0.6s ease-out;
  }

  .checkbox.completed-today {
    background-color: #f59e0b;
    border-color: #f59e0b;
    color: white;
    animation: subgoal-complete 0.6s ease-out;
  }

  .checkbox .checkmark {
    animation: checkmark-pop 0.5s ease-out forwards;
  }

  .subgoal-text {
    flex: 1;
    word-break: break-word;
    color: #374151;
    cursor: pointer;
    transition: color 0.15s;
  }

  .subgoal-text:hover {
    color: #3b82f6;
  }

  .subgoal-text.completed {
    text-decoration: line-through;
    color: #9ca3af;
  }

  .progress-badge {
    font-size: 11px;
    padding: 1px 6px;
    border-radius: 10px;
    background-color: #e5e7eb;
    color: #6b7280;
    flex-shrink: 0;
  }

  .progress-badge.all-done {
    background-color: #dcfce7;
    color: #16a34a;
  }

  .actions {
    display: flex;
    gap: 2px;
    opacity: 0.4;
    transition: opacity 0.15s;
    flex-shrink: 0;
  }

  .subgoal-row:hover .actions,
  .subgoal-row:focus-within .actions {
    opacity: 1;
  }

  .action-btn {
    width: 22px;
    height: 22px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #9ca3af;
    transition: all 0.15s;
  }

  .action-btn:hover {
    background-color: #f3f4f6;
  }

  .add-btn:hover {
    color: #3b82f6;
  }

  .edit-btn:hover {
    color: #3b82f6;
  }

  .delete-btn:hover {
    color: #ef4444;
  }

  .add-child-row {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 0;
  }

  .add-child-bullet {
    color: #9ca3af;
    font-size: 12px;
  }

  .add-child-input {
    flex: 1;
    padding: 4px 8px;
    border: 1px solid #3b82f6;
    border-radius: 4px;
    font-size: 13px;
    outline: none;
  }

  .add-child-input:focus {
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
  }

  .date-progress-badge {
    font-size: 11px;
    padding: 1px 6px;
    border-radius: 10px;
    background-color: #dbeafe;
    color: #2563eb;
    flex-shrink: 0;
    max-width: 80px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .date-progress-badge.all-done {
    background-color: #dcfce7;
    color: #16a34a;
  }

  .date-input {
    padding: 4px 6px;
    border: 1px solid #d1d5db;
    border-radius: 4px;
    font-size: 12px;
    max-width: 110px;
  }

  @media (max-width: 380px) {
    .date-input {
      max-width: 90px;
      font-size: 11px;
      padding: 3px 4px;
    }
  }

  .date-input:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
  }

  .date-confirm-btn,
  .date-cancel-btn {
    padding: 4px 10px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 500;
  }

  .date-confirm-btn {
    background-color: #3b82f6;
    color: white;
  }

  .date-confirm-btn:hover {
    background-color: #2563eb;
  }

  .date-cancel-btn {
    background-color: #f3f4f6;
    color: #6b7280;
  }

  .date-cancel-btn:hover {
    background-color: #e5e7eb;
  }

  .date-range-picker-row {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 0;
    flex-wrap: wrap;
  }

  .date-range-display {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 8px;
    border-radius: 4px;
    background-color: #f0f9ff;
    font-size: 12px;
    margin-top: 4px;
  }

  .date-range-text {
    color: #2563eb;
  }

  .date-remove-btn {
    width: 18px;
    height: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #9ca3af;
    border-radius: 2px;
  }

  .date-remove-btn:hover {
    background-color: #fee2e2;
    color: #ef4444;
  }

  .children {
    position: relative;
  }

  .children::before {
    content: '';
    position: absolute;
    left: 8px;
    top: 0;
    bottom: 8px;
    width: 1px;
    background: #e5e7eb;
  }

  @keyframes checkmark-pop {
    0% {
      transform: scale(0);
      opacity: 0;
    }
    60% {
      transform: scale(1.4);
    }
    100% {
      transform: scale(1);
      opacity: 1;
    }
  }

  @keyframes subgoal-complete {
    0% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.25);
    }
    100% {
      transform: scale(1);
    }
  }
</style>
