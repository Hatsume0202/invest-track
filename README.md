# InvestTrack - 个人投资组合跟踪系统

一个基于 Web 的个人投资组合跟踪应用，帮助投资者管理持仓、计算收益、查看可视化图表。

## 技术栈

- **React 18** + **TypeScript** - 前端框架
- **Vite 5** - 构建工具
- **Tailwind CSS 3** - 样式框架
- **Recharts 2** - 数据可视化

## 功能

- **仪表盘** - 总资产、总收益、收益率、持仓数量 KPI 卡片，最优/最差持仓展示
- **持仓管理** - 添加/编辑/删除持仓，搜索筛选，股票/基金分类
- **数据可视化** - 资产配置饼图、收益趋势折线图、市值分布条形图
- **行情模拟** - 20+ 只中国知名股票/基金，模拟每日价格波动
- **数据持久化** - localStorage 保存，刷新不丢失

## 开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 运行测试
npm test
```

## 项目结构

```
src/
├── components/       # UI 组件
│   ├── Dashboard/    # 仪表盘
│   ├── Portfolio/    # 持仓管理
│   ├── Charts/       # 图表可视化
│   ├── Layout.tsx    # 布局框架
│   └── TabBar.tsx    # 标签导航
├── context/          # React Context 状态管理
├── data/             # 模拟数据
├── hooks/            # 自定义 Hooks
├── types/            # TypeScript 类型定义
└── utils/            # 工具函数
```
