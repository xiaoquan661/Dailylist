# 极简每日清单 - 设计报告

## 1. 项目概述

### 1.1 项目定位
Web 应用，目标用户为年轻用户（学生/职场新人）。
核心目标：零认知负担的任务管理，Daily 即时闭环 + 长期任务灵活跟踪。

### 1.2 技术栈
| 层级 | 技术方案 |
|------|----------|
| 框架 | Svelte 5 + Svelte Store |
| 样式 | Tailwind CSS v4 |
| 构建 | Vite 8 |
| 存储 | LocalStorage |
| 移动端 | Capacitor 8 (Android) |

### 1.3 项目结构
```
src/
├── App.svelte                    # 主应用入口
├── lib/
│   ├── components/
│   │   ├── DailyView.svelte      # 每日任务视图
│   │   ├── DailyList.svelte      # 每日任务列表
│   │   ├── DailyItem.svelte      # 每日任务项
│   │   ├── DailyAdd.svelte       # 每日任务添加
│   │   ├── DailyInput.svelte     # 每日任务输入框
│   │   ├── LongtermView.svelte   # 长期任务视图（树形）
│   │   ├── TreeView.svelte       # 树形视图组件
│   │   ├── TaskItem.svelte       # 长期任务项
│   │   ├── TaskAdd.svelte        # 长期任务添加
│   │   ├── SubGoalItem.svelte    # 子目标递归组件
│   │   ├── BottomSwitch.svelte   # 底部导航切换
│   │   └── EmptyState.svelte     # 空状态占位
│   ├── stores/
│   │   └── appStore.js           # 核心状态管理
│   └── utils/
│       ├── storage.js            # LocalStorage 读写
│       └── color.js              # 随机颜色生成
└── index.css                     # 全局样式
```

---

## 2. 数据模型设计

### 2.1 应用状态结构
```javascript
{
  daily: [],           // 每日任务列表
  longterm: [],        // 长期任务列表
  lastVisitDate: "",   // 上次访问日期（跨天检测）
  weeklyCompleted: 0,   // 本周完成数
  ui: {
    currentTab: "daily" | "longterm",
    currentLongtermView: "table" | "calendar",
    completedCollapsed: false
  }
}
```

### 2.2 任务数据结构

**每日任务 (DailyTask)**
```javascript
{
  id: string,
  text: string,
  completed: boolean,
  createdAt: string,
  color: string,        // 随机边框颜色
  isYesterday: boolean   // 是否昨日任务
}
```

**长期任务 (LongtermTask)**
```javascript
{
  id: string,
  text: string,
  completed: boolean,
  startDate: string | null,
  endDate: string | null,
  completedAt: string | null,
  createdAt: string,
  subGoals: [],         // 子目标树
  priority: "high" | "medium" | "low" | null,
  notes: string | null
}
```

**子目标 (SubGoal)**
```javascript
{
  id: string,
  text: string,
  completed: boolean,
  completedToday: boolean,   // 今日完成状态（带日期区间的二级子目标）
  children: [],              // 递归子节点
  dateRange: {              // 二级子目标专用
    startDate: string,
    endDate: string,
    totalDays: number,
    completedDays: number,
    lastIncrementedDate: string | null
  } | null
}
```

---

## 3. 核心功能设计

### 3.1 每日任务模块
- **添加任务**：底部输入框，回车提交
- **完成任务**：点击圆形 checkbox 切换
- **滑动操作**：左滑删除，右滑完成
- **跨天逻辑**：新的一天，未完成的昨日任务标记 `isYesterday: true`

### 3.2 长期任务树形视图
- **任务项**：可展开/折叠，显示子目标树
- **子目标**：递归嵌套（支持多层）
- **操作**：编辑、添加子目标、删除、拖拽排序

### 3.3 日期区间二级子目标（核心创新）
针对习惯养成等场景，二级子目标可设置日期区间：

**数据结构**
```javascript
{
  dateRange: {
    startDate: "2026-05-01",
    endDate: "2026-05-31",
    totalDays: 31,
    completedDays: 5,        // 已完成天数
    lastIncrementedDate: "2026-05-15"  // 防重复打卡
  }
}
```

**完成逻辑**
- `completedToday: true` → 今日已打卡（橙色勾选）
- `completed: true` → 整个区间完成（绿色勾选）
- 进度增加：`completedDays++`，同时 `completedToday: true`
- 进度减少：点击取消，`completedDays--`，同时 `completedToday: false`
- 凌晨跨天：所有 `completedToday` 重置为 `false`

**UI 表现**
| 状态 | Checkbox 样式 | 说明 |
|------|----------------|------|
| 未完成 | 灰色空心圆 | 今日未打卡 |
| 今日完成 | 橙色实心圆 | 今日已打卡，区间未完成 |
| 全部完成 | 绿色实心圆 | 区间全部完成 |

---

## 4. 状态管理设计

### 4.1 Store 架构
使用 Svelte 5 的 `writable` + `derived` 构建响应式状态：
- `appStore`: 主状态，包含所有数据
- `dailyTasks`: 今日未完成任务（派生）
- `completedTasks`: 今日已完成任务（派生）
- `yesterdayTasks`: 昨日未完成任务（派生）
- `longtermTasks`: 未完成长期任务（派生）
- `completedLongtermTasks`: 已完成长期任务（派生）
- `todaySubGoals`: 今日相关的二级子目标（派生，用于同时显示在每日视图）

### 4.2 持久化策略
- 所有状态变更通过 `subscribe` 自动保存到 LocalStorage
- 页面加载时从 LocalStorage 恢复数据
- 迁移函数确保旧版本数据结构兼容

---

## 5. 响应式设计

### 5.1 移动端优先
- 最小宽度 320px，最大宽度 1920px
- 禁用水平滚动（`overflow-x-hidden`）
- 大触摸目标（checkbox 20x20px，按钮 22x22px）
- 折叠不必要元素节省空间

### 5.2 交互设计
- 双击编辑任务/子目标文字
- 滑动删除/完成任务
- 展开/折叠动画（200ms）
- 完成动画（checkbox 弹跳效果）

---

## 6. Android 打包

### 6.1 Capacitor 配置
- 平台：Android
- 构建：`vite build` → `cap sync android`
- APK 输出：`android/app/build/outputs/apk/debug/app-debug.apk`

### 6.2 环境要求
- JAVA_HOME：Android Studio 内置 JBR
- Android SDK：Android Studio 自动管理

---

## 7. 未来扩展方向

1. **数据导出/导入**：JSON 格式备份
2. **统计数据**：完成率、连续打卡天数
3. **提醒功能**：Push 通知
4. **多语言支持**：i18n