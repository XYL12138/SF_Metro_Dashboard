# SF Metro Dashboard

`SF Metro Dashboard` 是一个面向城市货运调度场景的前端驾驶舱项目，当前版本基于 `React + Vite + Recharts` 实现，聚焦展示实时吞吐、网络热区、告警、需求预测、运力热力和调度队列等核心信息。

当前仓库仍以前端原型为主，页面使用本地 mock 数据驱动，尚未正式接入后端接口。本文档用于帮助前端、后端和联调同学快速理解项目现状、启动方式和后续衔接入口。

## 功能概览

- 运行总览：展示实时吞吐、在线车组、响应时延和关键 KPI。
- 告警中心：展示按等级排序的实时告警和建议动作。
- 网络热区：以示意线路图展示核心节点负载、吞吐和 ETA。
- 需求预测：支持按近 7 天、高峰段、夜间三个维度切换。
- 运力热力：按线路与周维度呈现热力矩阵。
- 走廊效率：展示各走廊的准点率/效率排名。
- 调度队列：展示调度任务状态、优先级与时间信息。

## 技术栈

- `React 18`
- `Vite 5`
- `Recharts`
- 纯 CSS 样式系统，无额外 UI 框架

## 本地启动

### 环境要求

- `Node.js >= 20`
- `npm >= 10`

### 安装依赖

```bash
npm install
```

### 启动开发环境

```bash
npm run dev
```

默认开发地址：

```text
http://127.0.0.1:4173/
```

### 生产构建

```bash
npm run build
```

### 本地预览构建结果

```bash
npm run preview -- --host 127.0.0.1 --port 4173
```

## 目录结构

```text
sf_metro_dashboard/
├─ index.html
├─ package.json
├─ vite.config.js
├─ sf_metro_dashboard.jsx   # 当前主页面组件与 mock 数据
├─ src/
│  ├─ main.jsx             # 应用入口
│  └─ styles.css           # 全局样式与响应式布局
└─ docs/
   ├─ project-description.md
   └─ backend-integration-rules.md
```

## 当前工程状态

- 当前页面逻辑集中在 `sf_metro_dashboard.jsx` 中，便于快速迭代视觉与交互。
- 当前数据源全部为前端 mock 数据，尚未抽离 API 层。
- 当前布局已经具备基础响应式能力，适用于大屏和常规桌面浏览。
- 当前构建可用，已验证 `npm run build` 正常通过。

## 推荐的下一步工程化方向

- 将 `sf_metro_dashboard.jsx` 拆分为 `features/dashboard/components`、`services`、`adapters` 等目录。
- 引入统一的数据请求层，避免组件直接依赖后端返回结构。
- 将 mock 数据替换为真实接口，并为接口数据添加适配和兜底策略。
- 为告警和实时指标补充 WebSocket 或 SSE 推送通道。

## 文档索引

- 工程描述见 [docs/project-description.md](./docs/project-description.md)
- 后端衔接规则见 [docs/backend-integration-rules.md](./docs/backend-integration-rules.md)

## 联调前注意事项

- 后端不要直接返回带单位的展示文案，例如不要返回 `"28,460T"`，应返回纯数值，单位由前端负责格式化。
- 涉及时间的字段统一使用可解析时间字符串，推荐 ISO 8601。
- 节点、线路、告警等级等枚举请按文档中的约定返回稳定 ID，而不是仅返回中文名称。
