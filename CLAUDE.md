# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

这是一个 Next.js + React Three Fiber 构建的 3D 可视化应用——代理协议安全天梯图。通过 3D 柱状图展示各类代理协议的安全性、加密机制、抗审查能力对比。

## 技术栈

- **框架**: Next.js 16 + React 19
- **3D 渲染**: React Three Fiber (@react-three/fiber) + Drei + Three.js
- **UI 组件**: shadcn/ui (new-york 风格)
- **样式**: Tailwind CSS v4
- **动画**: Framer Motion
- **数据库**: Prisma (已配置但未使用)
- **运行时**: Bun

## 常用命令

```bash
# 开发服务器 (端口 3000，输出到 dev.log)
bun run dev

# 生产构建 (输出 standalone 到 .next/standalone/)
bun run build

# 启动生产服务器
bun run start

# ESLint 检查
bun run lint
```

## 数据库命令

```bash
# 推送 schema 到数据库
bun run db:push

# 生成 Prisma Client
bun run db:generate

# 运行迁移
bun run db:migrate

# 重置数据库
bun run db:reset
```

## 项目结构

```
src/
├── app/                    # Next.js App Router
│   ├── api/route.ts        # API 路由 (示例)
│   ├── globals.css         # 全局样式 + CSS 变量
│   ├── layout.tsx          # 根布局
│   └── page.tsx            # 首页 (动态导入 LadderPage)
├── components/
│   ├── ui/                 # shadcn/ui 组件
│   └── protocol-ladder/    # 3D 天梯核心组件
│       ├── LadderPage.tsx  # 页面级组件 (状态管理)
│       ├── ProtocolLadder.tsx  # 3D Canvas 场景
│       └── DetailPanel.tsx # 协议详情面板
├── hooks/                  # 自定义 Hooks
└── lib/
    ├── db.ts               # Prisma Client 单例
    ├── protocol-data.ts    # 协议数据源
    └── utils.ts            # 工具函数
```

## 核心架构

### 3D 场景架构

`ProtocolLadder.tsx` 是核心 3D 组件，采用分层设计：

1. **Canvas 层**: React Three Fiber 画布，配置相机和渲染器
2. **Scene 层**: 3D 场景组装，包含灯光、星空背景、控制器
3. **RankPlatform**: 段位平台组件 (S/A+/A/B/D 五个层级)
4. **ProtocolPillar**: 单个协议柱体组件，包含：
   - 柱体主体 (六边形圆柱)
   - 发光底座和光环
   - 顶部八面体装饰
   - 协议名称标签 (悬浮动画)
   - 选中时的粒子效果 (Sparkles)

### 数据流

```
protocol-data.ts (数据源)
    ↓
LadderPage.tsx (状态: selectedProtocol)
    ↓
ProtocolLadder.tsx (3D 渲染 + 点击交互)
    ↓
DetailPanel.tsx (详情展示)
```

### 协议数据结构

```typescript
interface ProtocolData {
  id: string;           // 唯一标识
  rank: string;         // 段位: S/A+/A/B/D
  rankLevel: number;    // 数值等级 (1-5)
  name: string;         // 显示名称
  encryption: string;   // 加密方式
  disguise: number;     // 流量伪装 (1-5)
  antiDPI: number;      // 抗 DPI (1-5)
  antiProbe: number;    // 抗探测 (1-5)
  speed: number;        // 速度 (1-5)
  stars: number;        // 推荐度星级
  summary: string;      // 一句话总结
  note: string;         // 详细说明
  color: string;        // 主题色
  glowColor: string;    // 发光色
}
```

### SSR 处理

Three.js 需要浏览器环境，首页通过 `dynamic()` 进行客户端动态导入：

```typescript
const LadderPage = dynamic(() => import('@/components/protocol-ladder/LadderPage'), {
  ssr: false,
  loading: () => <LoadingSpinner />
});
```

## 关键配置

### Tailwind CSS v4

- 配置在 `tailwind.config.ts`
- CSS 变量定义在 `src/app/globals.css`
- 使用 shadcn/ui 标准配色系统 (HSL)

### Next.js 配置

- `output: 'standalone'` 用于独立部署
- `typescript.ignoreBuildErrors: true` 忽略类型错误
- `reactStrictMode: false`

### shadcn/ui

- 风格: new-york
- 路径别名: `@/components/ui`
- 图标库: Lucide

## 开发注意事项

1. **3D 性能**: 使用 `dpr={[1, 2]}` 控制渲染分辨率，避免移动端性能问题
2. **交互**: 支持拖拽旋转 (OrbitControls)、滚轮缩放、点击柱体查看详情
3. **动态导入**: 任何使用 Three.js 的组件都必须通过 `dynamic()` 禁用 SSR
4. **类型**: `noImplicitAny: false` 已开启，允许隐式 any

## Git 配置

- **禁用自动署名**: 提交时不要自动添加 `Co-Authored-By: Claude` 署名
