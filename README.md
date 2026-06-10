# 年会抽奖系统

## How to Run

```bash
# 确保已安装 Docker 和 Docker Compose
docker-compose up --build -d
```

构建完成后访问：

| 服务 | 地址 |
|------|------|
| 用户端（抽奖页面） | http://localhost:8081 |

停止服务：

```bash
docker-compose down
```

## Services

| 服务名 | 目录 | 技术栈 | 端口 |
|--------|------|--------|------|
| frontend-user | `./frontend-user` | React + Three.js + TensorFlow.js + Tailwind CSS | 8081 |

## 项目结构

```
frontend-user/
├── Dockerfile
├── nginx.conf
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── public/
│   └── 示例名单.csv
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    ├── components/
    │   ├── ControlPanel.jsx
    │   ├── Sphere3D.jsx
    │   ├── InfoPanel.jsx
    │   ├── CameraView.jsx
    │   ├── WinnerModal.jsx
    │   ├── Toast.jsx
    │   ├── CustomModal.jsx
    │   ├── GestureGuide.jsx
    │   ├── LoadingScreen.jsx
    │   ├── AudioToggle.jsx
    │   ├── ThemeSelector.jsx
    │   └── NameListEditor.jsx
    ├── hooks/
    │   ├── useHandGesture.js
    │   ├── useLottery.js
    │   ├── useTheme.js
    │   └── useAudio.js
    └── utils/
        ├── fileParser.js
        ├── storage.js
        └── time.js
```

## 测试账号

本项目无需登录账号。打开页面即可使用。

内置 34 人演示名单，也可通过左侧控制面板导入 CSV/Excel 名单文件。


## 题目内容

### 项目概述

开发一个交互式年会抽奖网页应用，具有以下核心功能：

### 核心功能模块

#### 1. 数据管理

- 支持导入抽奖名单（CSV/Excel格式）
- 奖项管理：可自定义多个奖项（特等奖、一等奖等），设置每个奖项的中奖人数
- 历史记录：保存所有抽奖结果，可导出中奖名单

#### 2. 3D可视化抽奖界面

- 主界面显示动态旋转的3D球形名单
- 球形效果：
  - 名单文字均匀分布在球体表面
  - 平滑的旋转动画
  - 可调节的球体大小和旋转速度
  - 炫酷的灯光和材质效果

#### 3. 手势控制交互

通过摄像头实现手势识别控制：

- 张开五指 → 停止旋转，开始抽奖
- 握紧拳头 → 控制球体收缩/膨胀
- 移动拳头 → 加速球体旋转
- 挥手动作 → 重置/重新开始

#### 4. 抽奖流程

- 球体开始匀速旋转展示所有名单
- 检测到"张开五指"手势 → 球体减速停止
- 停止后随机高亮名单
- 3秒倒计时后弹出中奖者信息
- 显示中奖动画效果

### 技术实现建议

- 前端框架：Three.js + TensorFlow.js Handpose
- UI框架：React/Vue + Tailwind CSS
- 手势识别：使用预训练的手势识别模型
- 3D渲染：Three.js实现球体效果和动画
- 响应式设计：适配不同设备屏幕

### 界面布局建议

- 控制面板（左侧/顶部）：导入名单按钮、奖项设置区域、抽奖控制按钮（备用，以防摄像头故障）
- 3D展示区（中央）：全屏3D球体动画、实时摄像头画面小窗显示、手势状态提示
- 信息面板（右侧）：当前奖项信息、已中奖名单、剩余人数统计

### 额外增强功能

- 背景音乐和音效控制
- 全屏模式支持
- 中奖特效（烟花、闪光等）
- 多主题切换
- 离线存储支持

### 开发注意事项

- 提供备用控制方式（键盘/按钮）
- 优化摄像头权限处理
- 考虑弱网环境下的体验
- 添加使用说明和手势引导动画

---

## 项目介绍

交互式年会抽奖网页应用，基于 React + Three.js + TensorFlow.js Handpose 构建。

### 功能特性

- 3D 球体名单展示（黄金角分布算法，平滑旋转动画，粒子背景特效）
- 手势控制：通过摄像头实时识别手势（张开五指抽奖、握拳缩放球体、挥手重置）
- 奖项管理：自定义多个奖项，设置名称、颜色、中奖人数
- 名单导入：支持 CSV / Excel / TXT 文件导入，也可手动输入
- 抽奖流程：3 秒倒计时 + 烟花特效 + 中奖弹窗
- 键盘快捷键：空格（抽奖）、R（重置）、F（全屏）、↑↓（调速）
- 数据持久化：localStorage 离线存储名单、奖项、中奖记录
- 中奖名单导出：一键导出 CSV 文件
- 内置 34 人演示名单，开箱即用
