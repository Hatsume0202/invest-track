# InvestTrack — 个人投资组合跟踪 Web 应用 设计文档

## 1. 概述

InvestTrack 是一个面向个人投资者的投资组合跟踪 Web 应用，支持持仓管理、收益计算、行情模拟和数据可视化。采用单页应用 + 标签切换架构，使用 React 18 + TypeScript + Vite 5 + Tailwind CSS 3 + Recharts 2 技术栈。

## 2. 架构设计

### 2.1 整体架构

```
┌─────────────────────────────────────────────────────┐
│                  App (PortfolioProvider)             │
├─────────────────────────────────────────────────────┤
│                  Layout (Header + TabBar)            │
├─────────────────────────────────────────────────────┤
│  ┌─────────┐  ┌──────────┐  ┌────────┐             │
│  │Dashboard│  │Portfolio │  │ Charts │             │
│  │  Tab    │  │   Tab    │  │  Tab   │             │
│  └─────────┘  └──────────┘  └────────┘             │
├─────────────────────────────────────────────────────┤
│              PortfolioContext (useReducer)           │
├─────────────────────────────────────────────────────┤
│              localStorage (数据持久化)               │
└─────────────────────────────────────────────────────┘
```

### 2.2 组件树

```
App
├── PortfolioProvider (Context Provider)
│   └── Layout
│       ├── Header (Logo + 标题)
│       ├── TabBar (标签导航)
│       └── <ActiveTab>
│           ├── Dashboard
│           │   ├── KpiCard (×4)
│           │   ├── RecentTrades
│           │   └── BestWorstCard
│           ├── Portfolio
│           │   ├── FilterBar
│           │   ├── HoldingTable / EmptyState
│           │   ├── AddHoldingModal
│           │   ├── EditHoldingModal
│           │   └── DeleteConfirmDialog
│           └── Charts
│               ├── AllocationPieChart
│               ├── ReturnsLineChart
│               └── ValueBarChart
```

### 2.3 数据流

```
用户操作 → dispatch(action) → useReducer → 新 state
                                            ↓
                                     写入 localStorage
                                            ↓
                                    组件重新渲染 (useContext)
```

## 3. 类型定义

```typescript
type AssetType = 'stock' | 'fund';

interface DailyPrice {
  date: string;   // YYYY-MM-DD
  price: number;
}

interface Holding {
  id: string;
  code: string;           // 股票代码，如 '600519'
  name: string;           // 中文名称
  type: AssetType;
  buyPrice: number;       // 买入价格
  quantity: number;       // 持有数量
  buyDate: string;        // 买入日期 YYYY-MM-DD
  currentPrice: number;   // 当前模拟价格
  dailyPrices: DailyPrice[];  // 从买入日到今天的每日价格
}

interface MockAsset {
  code: string;
  name: string;
  type: AssetType;
  basePrice: number;      // 基准价格，用于模拟
}

// Context state
interface PortfolioState {
  holdings: Holding[];
}

// Actions
type PortfolioAction =
  | { type: 'ADD_HOLDING'; payload: Holding }
  | { type: 'UPDATE_HOLDING'; payload: Holding }
  | { type: 'DELETE_HOLDING'; payload: string }
  | { type: 'IMPORT_DATA'; payload: PortfolioState };
```

## 4. 模拟行情数据

### 4.1 股票池（20 只）

| 代码 | 名称 | 类型 | 基准价(¥) |
|------|------|------|-----------|
| 600519 | 贵州茅台 | stock | 1680 |
| 00700 | 腾讯控股 | stock | 380 |
| 300750 | 宁德时代 | stock | 210 |
| 600036 | 招商银行 | stock | 35 |
| 000333 | 美的集团 | stock | 62 |
| 000858 | 五粮液 | stock | 145 |
| 601012 | 隆基绿能 | stock | 18 |
| 603259 | 药明康德 | stock | 45 |
| 002594 | 比亚迪 | stock | 280 |
| 601857 | 中国石油 | stock | 10 |
| 688981 | 中芯国际 | stock | 58 |
| 601899 | 紫金矿业 | stock | 17 |
| 600309 | 万华化学 | stock | 85 |
| 000651 | 格力电器 | stock | 40 |
| 002415 | 海康威视 | stock | 35 |
| 600887 | 伊利股份 | stock | 28 |
| 600030 | 中信证券 | stock | 22 |
| 600276 | 恒瑞医药 | stock | 42 |
| 601318 | 中国平安 | stock | 45 |
| 601398 | 工商银行 | stock | 6 |

### 4.2 价格模拟算法

- **模拟当前价格**: `basePrice × (1 + random(-0.15, +0.20))`
- **每日价格序列**: 从买入日到今天的每个交易日期，生成合理价格。
  - 每天价格 = 前一天价格 × (1 + 小幅波动)
  - 日均波动范围: -3% ~ +3%
  - 确保整体走势与当前价格收敛

## 5. 收益计算

- **当前市值** = `currentPrice × quantity`
- **成本** = `buyPrice × quantity`
- **收益** = `当前市值 - 成本`
- **收益率** = `(currentPrice - buyPrice) / buyPrice × 100%`
- **总资产** = `Σ 所有持仓市值`
- **总收益** = `Σ 所有持仓收益`
- **总收益率** = `总收益 / Σ 所有持仓成本 × 100%`

## 6. 可视化方案 (Recharts)

### 6.1 资产配置饼图 (PieChart)
- 每个持仓一个扇形
- 显示占比百分比
- 悬停显示名称和市值
- 渲染标签：名称 + 百分比

### 6.2 收益曲线图 (LineChart)
- X轴：日期
- Y轴：总收益(¥)
- 综合持仓每日价格计算累计总收益
- 绿色/红色区域指示正负收益

### 6.3 资产分布条形图 (BarChart)
- X轴：持仓名称
- Y轴：市值(¥)
- 每根柱子代表一个持仓的市值
- 颜色渐变为蓝色系

## 7. UI/UX 设计

### 7.1 主题
- **主色**: 蓝色系 (blue-600, blue-700, blue-800)
- **背景**: gray-50
- **卡片**: white 圆角 + 阴影
- **正收益**: 红色 (red-500)
- **负收益**: 绿色 (green-500)  — 符合中国股市习惯

### 7.2 中文字体
```css
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC',
  'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Arial, sans-serif;
```

### 7.3 响应式
- 移动端：单列布局，全宽卡片
- 桌面端 (≥768px)：多列网格，KPI 卡片 2×2，图表并排
- 表格在小屏水平滚动

### 7.4 交互反馈
- 添加/编辑/删除操作后显示 toast 提示
- 空状态：引导用户添加第一条持仓
- 按钮悬停/点击状态

## 8. 项目结构

```
invest-track/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── types/
    │   └── index.ts
    ├── data/
    │   └── mockAssets.ts
    ├── utils/
    │   ├── calculations.ts
    │   ├── priceSimulator.ts
    │   └── storage.ts
    ├── context/
    │   └── PortfolioContext.tsx
    ├── hooks/
    │   └── useToast.ts
    ├── components/
    │   ├── Toast.tsx
    │   ├── Layout.tsx
    │   ├── TabBar.tsx
    │   ├── Dashboard/
    │   │   ├── index.tsx
    │   │   ├── KpiCard.tsx
    │   │   └── BestWorstCard.tsx
    │   ├── Portfolio/
    │   │   ├── index.tsx
    │   │   ├── HoldingTable.tsx
    │   │   ├── HoldingForm.tsx
    │   │   └── ConfirmDialog.tsx
    │   └── Charts/
    │       ├── index.tsx
    │       ├── PieChart.tsx
    │       ├── LineChart.tsx
    │       └── BarChart.tsx
    └── vite-env.d.ts
```

## 9. 标签页规划

| 标签 | 中文名 | 内容 |
|------|--------|------|
| dashboard | 仪表盘 | 4 个指标卡 + 近期交易 + 最优/最差持仓 |
| portfolio | 持仓 | 持仓表格 + 筛选 + 添加/编辑/删除 |
| charts | 图表 | 饼图 + 折线图 + 条形图 |
