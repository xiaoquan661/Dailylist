# DailyList

一个移动端优先的每日任务与长期目标管理应用，使用 Svelte、Vite、Tailwind CSS 和 Capacitor 构建。

## 功能

- 每日任务的新增、编辑、排序、完成与遗留处理
- 长期目标、任意层级子目标与日期区间进度
- 长期目标中的今日事项自动汇入每日清单
- 本地即时保存与上一版本地备份
- Web 与 Android 容器支持

## 本地开发

需要 Node.js 20.19+ 或 22.12+。

```bash
npm install
npm run dev
```

## 质量检查

```bash
npm test
npm run build
```

## 数据说明

任务默认保存在设备的 `localStorage` 中，不会自动上传到服务器。每次修改都会立即保存，并在本地保留上一个有效版本。

## Android

```bash
npm run build
npx cap sync android
```

APK 构建步骤见 [docs/apk-build-guide.md](docs/apk-build-guide.md)。
