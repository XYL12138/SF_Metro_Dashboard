# 与后端衔接规则

## 1. 目标

本文档定义前端仪表盘与后端服务之间的接口边界、字段规则和联调约束，目标是减少以下问题：

- 后端返回字段不稳定
- 后端直接返回 UI 文案导致前端难以维护
- 实时数据和静态结构混用
- 列表排序、时间格式、空态处理不一致

## 2. 总原则

### 2.1 数据与展示分离

后端返回“业务数据”，前端负责“展示格式化”。

正确做法：

- 返回 `28460`
- 返回 `97.8`
- 返回 `2026-04-14T09:28:00+08:00`

不推荐：

- 返回 `"28,460T"`
- 返回 `"97.8%"`
- 返回 `"今天 09:28"`

### 2.2 统一字段风格

推荐后端统一返回 `camelCase` 字段名，例如：

- `onlineTrains`
- `responseMinutes`
- `riskLevel`

如果后端已有统一规范且必须使用 `snake_case`，则必须在前端 adapter 层统一转换，组件层不得直接消费原始结构。

### 2.3 统一时间格式

所有时间字段统一使用 ISO 8601 可解析字符串，例如：

```json
"2026-04-14T09:28:00+08:00"
```

### 2.4 统一 ID 规则

所有业务对象必须有稳定 ID，推荐字符串类型：

- 节点：`nodeId`
- 线路：`corridorId`
- 告警：`alertId`
- 调度任务：`taskId`

前端不应依赖中文名称作为唯一键。

### 2.5 数值字段规则

- 纯数量、百分比、吨位、分钟数，统一返回 `number`
- 无数据时优先返回 `null`
- 不要用空字符串表示无值

## 3. 接口组织建议

推荐统一挂在：

```text
/api/v1/dashboard/*
```

建议接口如下：

| 模块 | 方法 | 路径 | 用途 |
| --- | --- | --- | --- |
| 首屏聚合 | `GET` | `/api/v1/dashboard/bootstrap` | 首屏一次性获取大部分静态/半静态数据 |
| 实时状态 | `GET` | `/api/v1/dashboard/live-stats` | 获取实时吞吐、在线车组、响应时延等 |
| 流量趋势 | `GET` | `/api/v1/dashboard/flow` | 获取小时级吞吐走势 |
| 需求预测 | `GET` | `/api/v1/dashboard/forecast` | 获取预测数据 |
| 节点指标 | `GET` | `/api/v1/dashboard/nodes` | 获取节点动态指标 |
| 告警列表 | `GET` | `/api/v1/dashboard/alerts` | 获取告警列表 |
| 运力热力 | `GET` | `/api/v1/dashboard/capacity-heatmap` | 获取热力矩阵 |
| 走廊效率 | `GET` | `/api/v1/dashboard/corridors` | 获取走廊效率排序 |
| 调度队列 | `GET` | `/api/v1/dashboard/dispatch-queue` | 获取调度队列 |
| 实时推送 | `WS/SSE` | `/api/v1/dashboard/stream` | 推送实时状态与告警变更 |

## 4. 响应包裹格式

推荐所有 REST 接口使用统一响应包裹：

```json
{
  "code": 0,
  "message": "ok",
  "requestId": "8d0f4a2a-7f83-4d52-a1e9-3f68a9155eb0",
  "serverTime": "2026-04-14T09:28:00+08:00",
  "data": {}
}
```

约定：

- `code = 0` 表示成功
- 非 `0` 表示业务失败
- `requestId` 用于排障
- `serverTime` 作为前端显示时间和联调比对的参考值

## 5. 模块级数据契约

## 5.1 首屏聚合接口

### 建议用途

- 页面初始化时一次获取大部分基础数据
- 降低前端首屏串行请求压力

### 建议返回结构

```json
{
  "summary": {
    "throughputTph": 286,
    "onlineTrains": 47,
    "responseMinutes": 1.8,
    "overflowSites": 2,
    "kpis": {
      "todayTonnage": 28460,
      "activeTrainCount": 47,
      "punctualityRate": 97.8,
      "alertCount": 3
    }
  },
  "alerts": [],
  "corridors": [],
  "dispatchQueue": []
}
```

## 5.2 实时状态接口

### 字段建议

```json
{
  "throughputTph": 286,
  "onlineTrains": 47,
  "responseMinutes": 1.8,
  "overflowSites": 2
}
```

说明：

- 前端负责把 `286` 格式化为 `286 T / hour`
- 前端负责把 `1.8` 格式化为 `1.8 min`

## 5.3 流量趋势接口

### 请求参数

- `window`
  - 可选值：`day`

### 建议返回

```json
[
  {
    "bucketStart": "2026-04-14T06:00:00+08:00",
    "inbound": 118,
    "outbound": 96,
    "transfer": 54
  }
]
```

规则：

- 按时间正序返回
- 所有序列长度必须一致
- 不要缺字段

## 5.4 需求预测接口

### 请求参数

- `range`
  - `week`
  - `peak`
  - `night`

### 建议返回

```json
{
  "range": "week",
  "series": [
    {
      "bucketKey": "2026-04-15",
      "label": "周二",
      "demand": 182,
      "capacity": 215,
      "risk": 58
    }
  ]
}
```

规则：

- `risk` 统一使用 `0-100` 数值
- `label` 可选，但如果提供则由后端保证可直接展示
- `bucketKey` 必须稳定，便于前端追踪和缓存

## 5.5 节点指标接口

### 关键规则

当前网络图属于“前端固定拓扑 + 后端动态指标”模式，因此：

- 节点坐标 `x/y` 不由后端返回
- 线路连线关系不由后端返回
- 后端只返回节点业务指标

### 建议返回

```json
[
  {
    "nodeId": "central",
    "name": "中央分拨核",
    "tonnage": 5380,
    "load": 93,
    "etaMinutes": 3.4,
    "trendPercent": 15
  }
]
```

### 当前前端保留 ID

- `north`
- `west`
- `central`
- `airport`
- `east`
- `south`

如果后端节点体系不同，必须在前端 adapter 中做映射，不能在组件里临时判断。

## 5.6 告警列表接口

### 建议返回

```json
[
  {
    "alertId": "AL-211",
    "level": "critical",
    "title": "中央分拨核待转运队列接近阈值",
    "detail": "17:40 前建议向北环线分流 2 组快运列车。",
    "occurredAt": "2026-04-14T09:28:00+08:00",
    "status": "open"
  }
]
```

### 枚举约定

`level` 仅允许：

- `critical`
- `warning`
- `info`

`status` 建议：

- `open`
- `acknowledged`
- `resolved`

### 排序规则

- 默认按 `level` 优先级降序
- 同级内按 `occurredAt` 倒序

## 5.7 运力热力接口

### 建议返回

```json
[
  {
    "corridorId": "northRing",
    "name": "北环线",
    "mon": 72,
    "tue": 78,
    "wed": 81,
    "thu": 83,
    "fri": 96,
    "sat": 62,
    "sun": 54
  }
]
```

规则：

- 日维度固定为 `mon/tue/wed/thu/fri/sat/sun`
- 数值范围建议为 `0-100`
- 超出范围的业务含义必须提前约定

## 5.8 走廊效率接口

### 建议返回

```json
[
  {
    "corridorId": "northRing",
    "name": "北环线",
    "value": 94
  }
]
```

规则：

- 返回前建议已按 `value` 倒序排好
- `value` 当前默认解释为准点率或效率百分比
- 若语义变化，必须同步文档，不得仅修改接口字段说明

## 5.9 调度队列接口

### 建议返回

```json
[
  {
    "taskId": "D-1024",
    "route": "北环联运港 -> 中央分拨核",
    "cargo": "快运普货 12.4T",
    "priority": "high",
    "etaTime": "2026-04-14T10:06:00+08:00",
    "status": "locked"
  }
]
```

### 枚举建议

`priority`：

- `high`
- `express`
- `coldChain`
- `normal`

`status`：

- `locked`
- `pending`
- `inTransit`
- `greenChannel`
- `done`

前端根据枚举映射中文文案和视觉样式。

## 6. 推送与轮询规则

## 6.1 推荐策略

- 首屏初始化：调用 `bootstrap`
- 高频指标：优先使用 `WS/SSE` 推送
- 无推送能力时：使用轮询降级

## 6.2 建议刷新频率

- 实时状态：`3-5 秒`
- 告警列表：`10-15 秒` 或推送
- 调度队列：`15 秒`
- 流量趋势：`1 分钟`
- 预测、热力、效率：`5 分钟` 或按用户切换时刷新

## 6.3 推送事件建议

推送通道建议只推送增量事件，例如：

- `liveStatsUpdated`
- `alertCreated`
- `alertUpdated`
- `dispatchQueueUpdated`

不建议每次推送整页全部数据。

## 7. 空态、错误态和边界处理

### 7.1 空态

无数据时：

- 列表返回空数组 `[]`
- 单对象字段返回 `null`

不要：

- 返回字符串 `"--"`
- 返回 HTML
- 返回不完整对象

### 7.2 错误态

前端约定以下处理方式：

- 网络失败：展示“数据获取失败”
- 业务失败：展示接口 `message`
- 局部模块失败：仅该模块降级，不拖垮整页

### 7.3 排序责任

若后端声明“返回结果已排序”，前端默认直接渲染，不再二次排序。

建议由后端负责排序的模块：

- 告警列表
- 走廊效率
- 调度队列

## 8. 版本演进规则

- 接口统一加版本前缀，例如 `/api/v1`
- 非必要不做破坏性字段替换
- 新字段采用“向后兼容的新增”
- 删除字段前至少保留一个过渡版本

## 9. 联调实施建议

推荐按以下顺序联调：

1. `bootstrap`
2. `live-stats`
3. `alerts`
4. `nodes`
5. `forecast`
6. `capacity-heatmap`
7. `corridors`
8. `dispatch-queue`
9. `stream`

## 10. 前端接入落点建议

后续正式接入时，建议新增：

- `src/features/dashboard/services/dashboardApi.js`
- `src/features/dashboard/adapters/dashboardAdapter.js`
- `src/features/dashboard/hooks/useDashboardData.js`

约定：

- `services` 只负责请求
- `adapters` 只负责字段转换和兜底
- `hooks` 负责页面组装和刷新策略
- UI 组件只接收已经适配好的数据
