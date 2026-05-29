# 极简每日清单 - Claude Code 开发指令

## 项目定位

Web 应用，目标用户为年轻用户（学生/职场新人）。
核心目标：零认知负担的任务管理，Daily 即时闭环 + 长期任务灵活跟踪。

## 技术栈建议（Claude Code 可自由选择）

| 层级   | 建议方案                                                      | 说明                        |
|:---- |:--------------------------------------------------------- |:------------------------- |
| 框架   | React / Vue / Svelte / 纯 HTML+JS                          | 按实现效率选择，推荐 React 或 Svelte |
| 样式   | Tailwind CSS / CSS Modules / 纯 CSS                        | 推荐 Tailwind 快速迭代          |
| 状态管理 | useState / useReducer / Pinia | 按复杂度选择                    |
| 存储   | LocalStorage（主）+ 可选 IndexedDB（大数据量）                       | 本阶段 LocalStorage 足够       |
| 构建   | Vite（推荐）/ 纯 HTML                                          | Vite 热更新快，适合开发            |
| 图标   | Lucide React / Heroicons / 纯 CSS                          | 避免图片资源                    |

## 硬性约束（效果导向）

| 约束    | 说明                              |
|:----- |:------------------------------- |
| 无后端   | 纯前端，LocalStorage 持久化            |
| 响应式   | 移动端优先，320px-1920px              |
| 离线可用  | 无网络依赖                           |
| 浏览器兼容 | Chrome/Firefox/Safari/Edge 最新2版 |

## 数据结构

```typescript
interface AppData {
  daily: DailyTask[];
  longterm: LongtermTask[];
  lastVisitDate: string; // "YYYY-MM-DD"
  weeklyCompleted: number;
  ui: {
    currentTab: "daily" | "longterm";
    currentLongtermView: "table" | "calendar";
    completedCollapsed: boolean; // 长期已完成区域折叠状态
  };
}

interface DailyTask {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

interface LongtermTask {
  id: string;
  text: string;
  completed: boolean;
  startDate: string | null;
  endDate: string | null;
  completedAt: string | null;
  createdAt: string;
}
