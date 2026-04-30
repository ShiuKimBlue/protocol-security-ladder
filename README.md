# 🔐 代理协议安全天梯图 | Protocol Security Ladder

[![Netlify Status](https://api.netlify.com/api/v1/badges/placeholder/deploy-status)](https://69f3b6a0beadc000089608d1--spiffy-halva-618549.netlify.app/)
[![GitHub](https://img.shields.io/badge/GitHub-ShiuKimBlue-blue?logo=github)](https://github.com/ShiuKimBlue/protocol-security-ladder)

> 🚀 3D 可视化展示各类代理协议的安全性、加密机制、抗审查能力对比

![预览](https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&h=600&fit=crop)

## ✨ 在线演示

**🌐 [点击查看在线 Demo](https://69f3b6a0beadc000089608d1--spiffy-halva-618549.netlify.app/)**

---

## 🎯 项目简介

这是一个面向大众的代理协议安全性科普项目，通过 **3D 可视化天梯图** 直观展示从最安全到最危险的代理协议排名。

### 为什么需要这个项目？

- 📊 **可视化对比**：一眼看出各协议的安全等级
- 🔍 **深度解析**：点击柱体查看详细技术说明
- ⚡ **实时交互**：3D 场景支持旋转、缩放、点击
- 📱 **响应式设计**：适配桌面和移动设备

---

## 🏆 安全等级天梯

```
┌─────────────────────────────────────────────────────────────┐
│  🏅 S 级 - 终极安全                                          │
│  VLESS + Reality | Trojan + TLS                              │
│  最高安全性，抗探测能力极强，首选推荐                        │
├─────────────────────────────────────────────────────────────┤
│  🥈 A+ 级 - 高度安全                                         │
│  NaïveProxy | Hysteria 2                                     │
│  伪装能力极强或速度极快                                       │
├─────────────────────────────────────────────────────────────┤
│  🥉 A 级 - 良好安全                                           │
│  TUIC | AnyTLS / ShadowTLS                                   │
│  安全性良好，适合日常使用                                     │
├─────────────────────────────────────────────────────────────┤
│  ⚠️ B 级 - 基础安全                                           │
│  VMess + WS + TLS | Shadowsocks                              │
│  需要配合 CDN 或其他手段使用                                  │
├─────────────────────────────────────────────────────────────┤
│  🚨 D 级 - 极度危险                                           │
│  SOCKS5 | HTTP                                               │
│  明文传输，严禁在公网使用                                     │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠️ 技术栈

| 技术 | 用途 |
|------|------|
| [Next.js 16](https://nextjs.org/) | React 框架 |
| [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) | 3D 渲染引擎 |
| [Three.js](https://threejs.org/) | WebGL 图形库 |
| [Drei](https://github.com/pmndrs/drei) | Three.js 辅助组件 |
| [Tailwind CSS v4](https://tailwindcss.com/) | 样式系统 |
| [Framer Motion](https://www.framer.com/motion/) | 动画效果 |
| [shadcn/ui](https://ui.shadcn.com/) | UI 组件库 |

---

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm / yarn / pnpm

### 安装依赖

```bash
npm install
# 或
yarn install
# 或
pnpm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 `http://localhost:3000` 查看效果。

### 构建生产版本

```bash
npm run build
npm start
```

---

## 📁 项目结构

```
protocol-security-ladder/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── page.tsx           # 首页（动态导入 3D 组件）
│   │   ├── layout.tsx         # 根布局
│   │   └── globals.css        # 全局样式
│   ├── components/
│   │   └── protocol-ladder/   # 核心组件
│   │       ├── ProtocolLadder.tsx    # 3D 天梯场景
│   │       ├── LadderPage.tsx          # 页面状态管理
│   │       └── DetailPanel.tsx         # 详情面板
│   └── lib/
│       └── protocol-data.ts    # 协议数据源
├── public/                     # 静态资源
├── next.config.ts             # Next.js 配置
├── tailwind.config.ts         # Tailwind 配置
└── package.json
```

---

## 🎨 功能特性

### 🌟 3D 可视化

- **能量柱体**：每个协议以晶体能量柱形式展示
- **粒子效果**：悬浮粒子、选中爆发、数据流环绕
- **星云背景**：深空蓝紫色调 + 动态星空
- **发光动效**：脉冲发光、扫描线、霓虹边框

### 📊 交互体验

- **鼠标悬停**：柱体放大、发光增强
- **点击柱体**：滑出详情面板，展示技术细节
- **拖拽旋转**：360° 查看 3D 场景
- **滚轮缩放**：自由调整视角距离

### 🎭 视觉风格

- **赛博朋克主题**：暗黑背景 + 霓虹配色（青/洋红/紫）
- **玻璃拟态 UI**：毛玻璃面板 + 发光边框
- **全息扫描效果**：详情面板扫描线动画
- **流动光效**：属性条流光、雷达图发光

---

## 📊 协议数据

| 协议 | 等级 | 加密 | 伪装 | 抗 DPI | 抗探测 | 速度 |
|------|------|------|------|--------|--------|------|
| VLESS + Reality | S | TLS 1.3/XTLS | ★★★★★ | ★★★★★ | ★★★★★ | ★★★★☆ |
| Trojan + TLS | S | TLS 1.3 | ★★★★★ | ★★★★★ | ★★★★☆ | ★★★★★ |
| NaïveProxy | A+ | TLS 1.3 + HTTP/2/3 | ★★★★★ | ★★★★★ | ★★★★★ | ★★★★☆ |
| Hysteria 2 | A+ | TLS 1.3 + QUIC | ★★★★☆ | ★★★★☆ | ★★★★☆ | ★★★★★ |
| TUIC | A | TLS 1.3 + QUIC | ★★★★☆ | ★★★★☆ | ★★★★☆ | ★★★★☆ |
| AnyTLS | A | TLS 1.3 高级混淆 | ★★★★☆ | ★★★★☆ | ★★★★ | ★★★★ |
| VMess + WS + TLS | B | AEAD | ★★★ | ★★★★ | ★★★ | ★★★★ |
| Shadowsocks | B | ChaCha20/AES | ★★ | ★★★ | ★★ | ★★★★ |
| SOCKS5 | D | 无/弱加密 | ☆ | ★ | ★ | ★★★ |
| HTTP | D | 无 | ☆ | ☆ | ☆ | ★★ |

---

## ⚙️ 核心配置

### 协议数据结构

```typescript
interface ProtocolData {
  id: string;           // 唯一标识
  rank: string;         // 等级: S/A+/A/B/D
  rankLevel: number;    // 数值等级 (1-5)
  name: string;         // 协议名称
  encryption: string;     // 加密机制
  disguise: number;       // 流量伪装 (1-5)
  antiDPI: number;        // 抗 DPI (1-5)
  antiProbe: number;      // 抗探测 (1-5)
  speed: number;          // 速度 (1-5)
  stars: number;          // 推荐度星级
  summary: string;        // 一句话总结
  note: string;           // 详细说明
  color: string;          // 主题色
  glowColor: string;      // 发光色
}
```

### 自定义等级配置

在 `src/lib/protocol-data.ts` 中修改 `rankConfig`：

```typescript
export const rankConfig = {
  'S': {
    name: 'S',
    label: 'S级',
    securityName: '终极安全',
    color: '#00f0ff',
    // ...
  },
  // ...
};
```

---

## 🚧 注意事项

### 性能优化

- 使用 `dynamic()` 进行客户端动态导入，避免 SSR 问题
- 设置 `dpr={[1, 2]}` 控制渲染分辨率
- 粒子数量根据设备性能自动调整

### 浏览器兼容性

- ✅ Chrome / Edge / Firefox / Safari
- ⚠️ IE 不支持
- 📱 移动端建议关闭部分特效以节省电量

---

## 🤝 贡献指南

欢迎提交 Issue 和 PR！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

---

## 📄 开源协议

本项目采用 [MIT License](LICENSE) 开源协议。

---

## 🙏 致谢

- [Three.js](https://threejs.org/) - 强大的 WebGL 库
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) - React 的 Three.js 包装器
- [shadcn/ui](https://ui.shadcn.com/) - 精美的 React 组件库

---

## 🔗 相关链接

- 🌐 **在线演示**: [https://69f3b6a0beadc000089608d1--spiffy-halva-618549.netlify.app/](https://69f3b6a0beadc000089608d1--spiffy-halva-618549.netlify.app/)
- 💻 **GitHub**: [https://github.com/ShiuKimBlue/protocol-security-ladder](https://github.com/ShiuKimBlue/protocol-security-ladder)
- 📦 **作者**: [ShiuKimBlue](https://github.com/ShiuKimBlue)

---

<p align="center">
  <strong>⭐ 如果这个项目对你有帮助，请点个 Star 支持一下！</strong>
</p>

<p align="center">
  <sub>Made with ❤️ by <a href="https://github.com/ShiuKimBlue">ShiuKimBlue</a></sub>
</p>
