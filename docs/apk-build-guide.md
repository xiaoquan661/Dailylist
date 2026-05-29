# APK 构建与调试指南

## 环境配置

### 必需工具
- Java JDK 17 或 21（Android Studio 自带 JBR）
- Android SDK
- Node.js

### 环境变量（可选，如遇 JAVA_HOME 相关错误时设置）

```bash
# Windows PowerShell
$env:JAVA_HOME="F:\android studio\jbr"

# macOS / Linux
export JAVA_HOME="/path/to/android studio/jbr"
```

### Android SDK 路径配置

首次构建需要创建 `android/local.properties`：

```properties
# Windows
sdk.dir=C:\\Users\\你的用户名\\AppData\\Local\\Android\\sdk

# macOS
sdk.dir=/Users/你的用户名/Library/Android/sdk
```

---

## 构建步骤

### 首次构建

```bash
# 1. 安装依赖
npm install

# 2. 构建 Web 资源
npm run build

# 3. 同步到 Android 项目
npx cap sync android

# 4. 复制资源到 Android
npx cap copy android

# 5. 使用 Android Studio JBR 构建 APK
cd android
JAVA_HOME="/f/android studio/jbr" ./gradlew assembleDebug
```

### 后续更新

```bash
# 修改代码后，重新执行这三步即可
npm run build
npx cap sync android
npx cap copy android

# 然后重编 APK
cd android
JAVA_HOME="/f/android studio/jbr" ./gradlew assembleDebug
```

### Gradle 加速（可选）

若下载 Gradle 慢，可使用国内镜像。编辑 `android/gradle/wrapper/gradle-wrapper.properties`：

```properties
# 腾讯镜像
distributionUrl=https\://mirrors.cloud.tencent.com/gradle/gradle-8.14.3-all.zip
networkTimeout=120000
```

---

## 输出路径

```
F:\Dailylist\android\app\build\outputs\apk\debug\app-debug.apk
```

---

## 安装 APK

1. **数据线传输**：复制 APK 到手机，直接安装
2. **手机助手**：通过 QQ、微信等应用传输到手机安装

---

## 真机调试

### 方式一：USB 调试

1. 手机开启开发者模式 → USB 调试
2. USB 连接电脑
3. Android Studio 识别到设备后，可直接运行安装

### 方式二：局域网访问（推荐用于频繁调试）

1. 电脑运行开发服务器：
   ```bash
   npm run dev -- --host
   ```
2. 查看电脑 IP 地址（确保手机和电脑在同一 WiFi）
3. 手机浏览器访问 `http://电脑IP:5173`
4. 代码修改后，浏览器自动热更新

---

## 常见问题

### JAVA_HOME not set
```bash
# Windows
$env:JAVA_HOME="F:\android studio\jbr"

# 再执行构建命令
```

### SDK location not found
在 `android/local.properties` 中添加 sdk.dir 路径（见上方配置）

### Gradle 下载超时
修改 `gradle-wrapper.properties` 使用腾讯镜像（见上方加速配置）
