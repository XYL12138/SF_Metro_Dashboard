import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const palette = {
  cyan: "#57d9ff",
  mint: "#75f0bf",
  lime: "#c7f36b",
  amber: "#ffbe5c",
  coral: "#ff7b72",
  textPrimary: "#f4fbff",
  textSecondary: "rgba(225, 240, 255, 0.74)",
  textMuted: "rgba(180, 204, 227, 0.5)",
  border: "rgba(140, 198, 234, 0.16)",
};

const hourlyFlow = [
  { time: "06:00", inbound: 118, outbound: 96, transfer: 54 },
  { time: "08:00", inbound: 156, outbound: 121, transfer: 68 },
  { time: "10:00", inbound: 172, outbound: 138, transfer: 74 },
  { time: "12:00", inbound: 188, outbound: 152, transfer: 81 },
  { time: "14:00", inbound: 201, outbound: 163, transfer: 86 },
  { time: "16:00", inbound: 224, outbound: 174, transfer: 94 },
  { time: "18:00", inbound: 246, outbound: 190, transfer: 102 },
  { time: "20:00", inbound: 229, outbound: 177, transfer: 92 },
  { time: "22:00", inbound: 183, outbound: 143, transfer: 71 },
];

const forecastSets = {
  week: [
    { label: "周二", demand: 182, capacity: 215, risk: 58 },
    { label: "周三", demand: 194, capacity: 215, risk: 64 },
    { label: "周四", demand: 206, capacity: 218, risk: 72 },
    { label: "周五", demand: 228, capacity: 220, risk: 88 },
    { label: "周六", demand: 174, capacity: 205, risk: 44 },
    { label: "周日", demand: 162, capacity: 198, risk: 38 },
    { label: "周一", demand: 212, capacity: 222, risk: 80 },
  ],
  peak: [
    { label: "07:00", demand: 132, capacity: 185, risk: 42 },
    { label: "09:00", demand: 176, capacity: 188, risk: 69 },
    { label: "11:00", demand: 158, capacity: 190, risk: 48 },
    { label: "13:00", demand: 171, capacity: 193, risk: 57 },
    { label: "15:00", demand: 198, capacity: 195, risk: 79 },
    { label: "17:00", demand: 223, capacity: 196, risk: 90 },
    { label: "19:00", demand: 214, capacity: 193, risk: 84 },
  ],
  night: [
    { label: "20:00", demand: 172, capacity: 210, risk: 48 },
    { label: "21:00", demand: 167, capacity: 210, risk: 44 },
    { label: "22:00", demand: 159, capacity: 208, risk: 41 },
    { label: "23:00", demand: 144, capacity: 205, risk: 35 },
    { label: "00:00", demand: 118, capacity: 196, risk: 26 },
    { label: "01:00", demand: 92, capacity: 186, risk: 18 },
    { label: "02:00", demand: 78, capacity: 176, risk: 15 },
  ],
};

const districtNodes = [
  { id: "north", name: "北环联运港", short: "NH", x: 198, y: 132, tonnage: 4120, load: 81, eta: "5.8 分钟", trend: "+9%" },
  { id: "west", name: "西区综合仓", short: "WZ", x: 168, y: 302, tonnage: 3260, load: 67, eta: "7.1 分钟", trend: "+4%" },
  { id: "central", name: "中央分拨核", short: "CT", x: 404, y: 242, tonnage: 5380, load: 93, eta: "3.4 分钟", trend: "+15%" },
  { id: "airport", name: "机场快运口岸", short: "AP", x: 642, y: 126, tonnage: 4680, load: 76, eta: "4.9 分钟", trend: "+6%" },
  { id: "east", name: "东岸即时达", short: "EA", x: 748, y: 268, tonnage: 4890, load: 88, eta: "5.2 分钟", trend: "+11%" },
  { id: "south", name: "南城冷链仓", short: "SC", x: 492, y: 414, tonnage: 2910, load: 58, eta: "8.3 分钟", trend: "-2%" },
];

const corridorLoad = [
  { name: "北环线", value: 94, color: palette.cyan },
  { name: "中轴线", value: 88, color: palette.mint },
  { name: "机场线", value: 81, color: palette.amber },
  { name: "东港线", value: 92, color: palette.lime },
  { name: "南城线", value: 73, color: palette.coral },
];

const heatmapRows = [
  { name: "北环线", mon: 72, tue: 78, wed: 81, thu: 83, fri: 96, sat: 62, sun: 54 },
  { name: "中轴线", mon: 84, tue: 88, wed: 85, thu: 90, fri: 94, sat: 69, sun: 60 },
  { name: "东港线", mon: 65, tue: 74, wed: 77, thu: 82, fri: 87, sat: 71, sun: 64 },
  { name: "机场线", mon: 58, tue: 61, wed: 66, thu: 72, fri: 80, sat: 76, sun: 70 },
  { name: "南城线", mon: 44, tue: 52, wed: 56, thu: 60, fri: 66, sat: 57, sun: 48 },
];

const alerts = [
  { id: "AL-211", level: "critical", title: "中央分拨核待转运队列接近阈值", detail: "17:40 前建议向北环线分流 2 组快运列车。", time: "09:28" },
  { id: "AL-184", level: "warning", title: "东岸即时达换装区效率下降", detail: "设备检修窗口将在 10:10 开始，预计影响 18 分钟。", time: "09:13" },
  { id: "AL-176", level: "info", title: "机场快运口岸需求预测已更新", detail: "航空件峰值上修 6.4%，夜间容量仍有余量。", time: "08:57" },
];

const dispatchQueue = [
  { task: "D-1024", route: "北环联运港 -> 中央分拨核", cargo: "快运普货 12.4T", priority: "高优先级", eta: "10:06 发车", status: "调度锁定" },
  { task: "D-1031", route: "机场快运口岸 -> 东岸即时达", cargo: "时效航空件 8.1T", priority: "限时达", eta: "10:18 入站", status: "待分配车组" },
  { task: "D-1036", route: "南城冷链仓 -> 中央分拨核", cargo: "冷链生鲜 6.7T", priority: "温控监护", eta: "10:22 抵达", status: "绿色通道" },
];

const kpis = [
  { label: "实时吞吐", value: "28,460", unit: "T", delta: "+6.8%", tone: "cyan" },
  { label: "在线车组", value: "47", unit: "列", delta: "+3", tone: "mint" },
  { label: "准点率", value: "97.8", unit: "%", delta: "+1.2%", tone: "lime" },
  { label: "预警事件", value: "3", unit: "条", delta: "-2", tone: "coral" },
];

const navItems = [
  { id: "overview", label: "运行总览", code: "01" },
  { id: "network", label: "网络热区", code: "02" },
  { id: "forecast", label: "需求预测", code: "03" },
  { id: "capacity", label: "运力热力", code: "04" },
  { id: "dispatch", label: "调度队列", code: "05" },
  { id: "alerts", label: "告警中心", code: "06" },
];

const levelMeta = {
  critical: { label: "Critical", color: palette.coral },
  warning: { label: "Warning", color: palette.amber },
  info: { label: "Info", color: palette.cyan },
};

const tooltipStyle = {
  background: "rgba(7, 18, 34, 0.96)",
  border: `1px solid ${palette.border}`,
  borderRadius: 14,
  color: palette.textPrimary,
  fontSize: 12,
  boxShadow: "0 12px 30px rgba(0, 0, 0, 0.28)",
};

function Panel({ id, title, subtitle, action, span = 12, children, className = "" }) {
  return (
    <section id={id} className={`panel span-${span} ${className}`.trim()}>
      <div className="panel-head">
        <div>
          <div className="eyebrow">SF Metro</div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        {action ? <div className="panel-action">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

function MetricCard({ label, value, unit, delta, tone }) {
  return (
    <div className={`metric-card tone-${tone}`}>
      <div className="metric-label">{label}</div>
      <div className="metric-value">
        <span>{value}</span>
        <small>{unit}</small>
      </div>
      <div className="metric-delta">{delta} 较昨日</div>
    </div>
  );
}

function getHeatCellStyle(value) {
  if (value >= 90) {
    return { background: "rgba(255, 123, 114, 0.32)", borderColor: "rgba(255, 123, 114, 0.4)", color: "#fff3ef" };
  }
  if (value >= 75) {
    return { background: "rgba(255, 190, 92, 0.25)", borderColor: "rgba(255, 190, 92, 0.35)", color: "#fff5df" };
  }
  if (value >= 60) {
    return { background: "rgba(117, 240, 191, 0.18)", borderColor: "rgba(117, 240, 191, 0.3)", color: "#effff8" };
  }
  return { background: "rgba(87, 217, 255, 0.12)", borderColor: "rgba(87, 217, 255, 0.22)", color: palette.textSecondary };
}

function formatClock(date) {
  return new Intl.DateTimeFormat("zh-CN", {
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

export default function App() {
  const [currentTime, setCurrentTime] = useState(() => formatClock(new Date()));
  const [liveStats, setLiveStats] = useState({ throughput: 286, trains: 47, response: 1.8, overflow: 2 });
  const [selectedRange, setSelectedRange] = useState("week");
  const [activeNode, setActiveNode] = useState(districtNodes[2]);
  const [activeNav, setActiveNav] = useState("overview");

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTime(formatClock(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLiveStats((prev) => ({
        throughput: Math.max(248, Math.min(318, Math.round(prev.throughput + (Math.random() - 0.48) * 12))),
        trains: Math.max(44, Math.min(51, prev.trains + (Math.random() > 0.65 ? 1 : Math.random() < 0.2 ? -1 : 0))),
        response: Math.max(1.4, Math.min(2.3, Number((prev.response + (Math.random() - 0.52) * 0.12).toFixed(1)))),
        overflow: Math.max(0, Math.min(4, prev.overflow + (Math.random() > 0.72 ? 1 : Math.random() < 0.24 ? -1 : 0))),
      }));
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  const forecastData = forecastSets[selectedRange];

  function jumpToSection(id) {
    setActiveNav(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <div className="dashboard-app">
      <div className="ambient-grid" />
      <div className="ambient-orb ambient-orb-a" />
      <div className="ambient-orb ambient-orb-b" />

      <header className="app-header">
        <div className="brand">
          <div className="brand-mark">SF</div>
          <div>
            <div className="brand-kicker">Urban Freight Command</div>
            <h1>SF Metro 时空运力调度驾驶舱</h1>
          </div>
        </div>

        <div className="header-status">
          <div className="status-chip">
            <span className="chip-label">调度模式</span>
            <strong>峰值联运</strong>
          </div>
          <div className="status-chip">
            <span className="chip-label">响应时延</span>
            <strong>{liveStats.response} min</strong>
          </div>
          <div className="status-chip live-chip">
            <span className="live-dot" />
            <strong>{currentTime}</strong>
          </div>
        </div>
      </header>

      <div className="app-shell">
        <aside className="side-nav">
          <div className="side-label">NAV</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={item.id === activeNav ? "nav-button active" : "nav-button"}
              onClick={() => jumpToSection(item.id)}
            >
              <span className="nav-code">{item.code}</span>
              <span className="nav-text">{item.label}</span>
            </button>
          ))}
        </aside>

        <main className="content">
          <Panel
            id="overview"
            title="运行总览"
            subtitle="用更清晰的层次展示吞吐、车组、告警与峰值走势，方便在一个视图里完成总览判断。"
            action={<div className="panel-badge">Live sync</div>}
            span={8}
            className="hero-panel"
          >
            <div className="hero-grid">
              <div className="hero-copy">
                <div className="hero-kicker">Metro demand pulse</div>
                <div className="hero-main">
                  <div>
                    <div className="hero-big-number">{liveStats.throughput}</div>
                    <div className="hero-big-unit">T / hour</div>
                  </div>
                  <div className="hero-stat-list">
                    <div>
                      <span>在线车组</span>
                      <strong>{liveStats.trains} 列</strong>
                    </div>
                    <div>
                      <span>待处置拥塞点</span>
                      <strong>{liveStats.overflow} 处</strong>
                    </div>
                  </div>
                </div>
                <div className="hero-notes">
                  <div className="note-card">
                    <strong>AI 建议</strong>
                    <p>17:00-19:00 建议提前向东港线预置 2 组短编列车，削峰幅度预计 11%。</p>
                  </div>
                  <div className="note-card">
                    <strong>运力观察</strong>
                    <p>中央分拨核的进站效率仍是关键变量，当前比基准线快 0.7 分钟。</p>
                  </div>
                </div>
              </div>

              <div className="hero-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={hourlyFlow} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="inboundGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={palette.cyan} stopOpacity={0.45} />
                        <stop offset="95%" stopColor={palette.cyan} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="outboundGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={palette.mint} stopOpacity={0.28} />
                        <stop offset="95%" stopColor={palette.mint} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="4 4" stroke="rgba(158, 205, 236, 0.09)" />
                    <XAxis dataKey="time" tick={{ fill: palette.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: palette.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area type="monotone" dataKey="inbound" stroke={palette.cyan} fill="url(#inboundGrad)" strokeWidth={2.2} />
                    <Area type="monotone" dataKey="outbound" stroke={palette.mint} fill="url(#outboundGrad)" strokeWidth={1.8} />
                    <Line type="monotone" dataKey="transfer" stroke={palette.amber} strokeWidth={2} dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="metric-grid">
              {kpis.map((item) => (
                <MetricCard key={item.label} {...item} />
              ))}
            </div>
          </Panel>

          <Panel
            id="alerts"
            title="告警中心"
            subtitle="把高优先级事件与建议动作直接摆在右侧，减少在多个模块之间来回切换。"
            action={<div className="panel-badge accent-coral">{alerts.length} 条事件</div>}
            span={4}
          >
            <div className="alert-stack">
              {alerts.map((item) => {
                const meta = levelMeta[item.level];
                return (
                  <article key={item.id} className="alert-card" style={{ "--alert-color": meta.color }}>
                    <div className="alert-topline">
                      <span className="alert-level">{meta.label}</span>
                      <span className="alert-time">{item.time}</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.detail}</p>
                    <div className="alert-footer">
                      <span>{item.id}</span>
                      <button type="button">查看处理流</button>
                    </div>
                  </article>
                );
              })}
            </div>
          </Panel>

          <Panel
            id="network"
            title="网络热区"
            subtitle="通过线路骨架和枢纽节点表达热区分布，鼠标悬停即可查看吞吐、负载和 ETA。"
            action={<div className="panel-badge">6 个核心节点</div>}
            span={7}
            className="network-panel"
          >
            <div className="network-layout">
              <div className="network-stage">
                <svg viewBox="0 0 860 520" className="network-svg" role="img" aria-label="SF Metro 网络热区图">
                  <defs>
                    <linearGradient id="lineA" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="rgba(87, 217, 255, 0.1)" />
                      <stop offset="50%" stopColor={palette.cyan} />
                      <stop offset="100%" stopColor="rgba(87, 217, 255, 0.1)" />
                    </linearGradient>
                    <linearGradient id="lineB" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="rgba(117, 240, 191, 0.12)" />
                      <stop offset="50%" stopColor={palette.mint} />
                      <stop offset="100%" stopColor="rgba(117, 240, 191, 0.12)" />
                    </linearGradient>
                    <linearGradient id="lineC" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="rgba(255, 190, 92, 0.12)" />
                      <stop offset="50%" stopColor={palette.amber} />
                      <stop offset="100%" stopColor="rgba(255, 190, 92, 0.12)" />
                    </linearGradient>
                  </defs>

                  <path d="M150 300 C220 248, 288 238, 404 242 S620 256, 742 270" className="network-line" stroke="url(#lineA)" />
                  <path d="M194 134 C255 180, 317 214, 404 242 S585 248, 644 128" className="network-line" stroke="url(#lineB)" />
                  <path d="M404 242 C426 292, 462 358, 492 414" className="network-line" stroke="url(#lineC)" />
                  <path d="M644 128 C681 160, 716 205, 748 268" className="network-line" stroke="url(#lineB)" />

                  {districtNodes.map((node) => {
                    const active = activeNode.id === node.id;
                    return (
                      <g key={node.id} onMouseEnter={() => setActiveNode(node)} className={active ? "map-node active" : "map-node"}>
                        <circle cx={node.x} cy={node.y} r="34" className="map-node-ring" />
                        <circle cx={node.x} cy={node.y} r="16" className="map-node-core" />
                        <text x={node.x} y={node.y + 4} textAnchor="middle" className="map-node-text">
                          {node.short}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="network-aside">
                <div className="node-focus">
                  <div className="eyebrow">Active node</div>
                  <h3>{activeNode.name}</h3>
                  <div className="node-metrics">
                    <div>
                      <span>当前吞吐</span>
                      <strong>{activeNode.tonnage} T</strong>
                    </div>
                    <div>
                      <span>负载率</span>
                      <strong>{activeNode.load}%</strong>
                    </div>
                    <div>
                      <span>平均 ETA</span>
                      <strong>{activeNode.eta}</strong>
                    </div>
                  </div>
                  <div className="node-trend">{activeNode.trend} 相较上个整点</div>
                </div>

                <div className="rank-list">
                  {districtNodes
                    .slice()
                    .sort((a, b) => b.load - a.load)
                    .map((node, index) => (
                      <div key={node.id} className="rank-row">
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <strong>{node.name}</strong>
                        <em>{node.load}%</em>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </Panel>

          <Panel
            id="forecast"
            title="需求预测"
            subtitle="增加时间维度切换，把未来需求、可用运力与风险指数放在同一条阅读路径上。"
            action={
              <div className="range-switch">
                <button type="button" className={selectedRange === "week" ? "active" : ""} onClick={() => setSelectedRange("week")}>
                  近 7 天
                </button>
                <button type="button" className={selectedRange === "peak" ? "active" : ""} onClick={() => setSelectedRange("peak")}>
                  高峰段
                </button>
                <button type="button" className={selectedRange === "night" ? "active" : ""} onClick={() => setSelectedRange("night")}>
                  夜间
                </button>
              </div>
            }
            span={5}
          >
            <div className="forecast-summary">
              <div>
                <span>峰值需求</span>
                <strong>{Math.max(...forecastData.map((item) => item.demand))} T/h</strong>
              </div>
              <div>
                <span>最紧张容量差</span>
                <strong>{Math.min(...forecastData.map((item) => item.capacity - item.demand))} T/h</strong>
              </div>
              <div>
                <span>最高风险指数</span>
                <strong>{Math.max(...forecastData.map((item) => item.risk))}</strong>
              </div>
            </div>

            <div className="chart-block tall">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={forecastData} margin={{ top: 10, right: 0, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke="rgba(158, 205, 236, 0.09)" />
                  <XAxis dataKey="label" tick={{ fill: palette.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: palette.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="demand" stroke={palette.cyan} strokeWidth={2.6} dot={{ r: 4, fill: palette.cyan }} />
                  <Line type="monotone" dataKey="capacity" stroke={palette.mint} strokeWidth={2.2} dot={false} />
                  <Line type="monotone" dataKey="risk" stroke={palette.amber} strokeWidth={2} strokeDasharray="5 5" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel
            id="capacity"
            title="运力热力"
            subtitle="热力表保留了周内节奏，同时增强配色和边界，让拥塞区更容易被肉眼识别。"
            action={<div className="panel-badge">日维度 x 周维度</div>}
            span={7}
          >
            <div className="heatmap-table">
              <div className="heatmap-row heatmap-head">
                <div>线路</div>
                <div>周一</div>
                <div>周二</div>
                <div>周三</div>
                <div>周四</div>
                <div>周五</div>
                <div>周六</div>
                <div>周日</div>
              </div>
              {heatmapRows.map((row) => (
                <div className="heatmap-row" key={row.name}>
                  <div className="heatmap-label">{row.name}</div>
                  {["mon", "tue", "wed", "thu", "fri", "sat", "sun"].map((key) => {
                    const style = getHeatCellStyle(row[key]);
                    return (
                      <div key={key} className="heatmap-cell" style={style}>
                        {row[key]}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </Panel>

          <Panel
            id="efficiency"
            title="走廊效率"
            subtitle="用排名条形图补足横向比较，帮助快速判断哪些线路应优先补充运力。"
            action={<div className="panel-badge">P95 准点率</div>}
            span={5}
          >
            <div className="chart-block">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={corridorLoad} margin={{ top: 10, right: 0, left: -20, bottom: 0 }} barSize={18}>
                  <CartesianGrid strokeDasharray="4 4" stroke="rgba(158, 205, 236, 0.09)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: palette.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: palette.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(value) => [`${value}%`, "准点率"]} />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {corridorLoad.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="efficiency-footnote">
              机场线和南城线的波动仍然偏大，适合在午后和夜间预留更宽松的回转窗口。
            </div>
          </Panel>

          <Panel
            id="dispatch"
            title="调度队列"
            subtitle="增加任务卡片和状态标签，方便在大屏下快速完成任务确认与优先级判断。"
            action={<div className="panel-badge">今日排队 14 单</div>}
            span={12}
          >
            <div className="dispatch-grid">
              {dispatchQueue.map((item) => (
                <article key={item.task} className="dispatch-card">
                  <div className="dispatch-top">
                    <div>
                      <div className="eyebrow">Task {item.task}</div>
                      <h3>{item.route}</h3>
                    </div>
                    <span className="dispatch-status">{item.status}</span>
                  </div>
                  <div className="dispatch-meta">
                    <span>{item.cargo}</span>
                    <span>{item.priority}</span>
                    <span>{item.eta}</span>
                  </div>
                  <div className="dispatch-progress">
                    <div className="dispatch-progress-bar" />
                  </div>
                </article>
              ))}
            </div>
          </Panel>
        </main>
      </div>
    </div>
  );
}
