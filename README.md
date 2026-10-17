# 代理协议安全天梯图 | Protocol Security Ladder

以暗黑杂志长卷轴与 3D 光学折射呈现常见代理协议的安全机制、抗探测能力、拥塞控制特性与使用边界。

- **GitHub 仓库**：<https://github.com/ShiuKimBlue/protocol-security-ladder>
- **在线站点**：<https://spiffy-halva-618549.netlify.app/>（发布新版时将同步更名为目标域名）

---

## 特性亮点

- **暗黑长卷轴与 3D 光学折射**：保留旋转巨钻周期切割折射主标题的视觉张力，采用几何平面切面法线、高折射率（IOR `2.417`）双面折射、全内反射与 R/G/B 色散火彩，配合暗影棚高光反射与可交互玻璃光影覆盖层。
- **严谨的数据模型**：以 `src/data/protocols.ts` 为单一真相源，清晰区分 `AnyTLS` 与 `ShadowTLS v3`、`Shadowsocks (AEAD / 2022)` 与旧流加密、以及 `SOCKS5` / `HTTP Proxy` 的明文暴露边界（内层 HTTPS 仍端到端加密）。
- **可读性与无障碍**：语义色等级徽章（`S` / `A+` / `A` / `B` / `D`）、`D` 级显式警示框、右侧快速导航轨、四维评分条、暗色细滚动条、可选中复制正文，并支持 `prefers-reduced-motion` / `prefers-reduced-transparency` / `prefers-contrast` 与 WebGL 异常回退。
- **现代化工程底座**：Vite 8 + React 19 + TypeScript（`strict: true`）+ `@react-three/fiber` 9 + `@react-three/drei` 10 + `three` 0.188，禁用公开生产 sourcemap，并按 `three` / `r3f` / 业务代码拆包缓存。

---

## 协议分级总览

| 协议 | 等级 | 传输层 | 核心机制 |
| --- | --- | --- | --- |
| VLESS + REALITY | S | TCP / TLS 1.3 | TLS 1.3 + XTLS Vision，借用目标 SNI 并透明回落主动探测 |
| NaïveProxy | S | HTTP/2 / HTTP/3 | 复用 Chromium 网络栈、应用前置与填充 |
| Trojan + TLS | A+ | TCP / TLS | 伪装标准 HTTPS 并配合 Web 回落站点 |
| Hysteria 2 | A | UDP / QUIC | 定制 QUIC、Brutal/BBR 拥塞控制、HTTP/3 伪装与端口跳跃 |
| TUIC v5 | A | UDP / QUIC | 0-RTT 多路复用与基于 TLS Keying Material Exporter 的令牌认证 |
| AnyTLS | A | TCP / TLS | 标准 TLS + 可配置分片/填充与可复用会话多路复用 |
| ShadowTLS v3 | A | TCP / TLS Relay | 透明中继第三方 TLS 握手 + HMAC 防重放外层外壳 |
| VMess + WS + TLS | B | TCP / WebSocket / TLS | AEAD + TLS，适合作为 CDN 跳板，需关注 uTLS 与 ALPN |
| Shadowsocks (AEAD / 2022) | B | TCP / UDP | 现代加密可靠，但裸连呈现高熵随机字节流特征 |
| SOCKS5 | D | TCP / UDP (明文) | 无内建加密，认证凭据与目标元数据明文暴露 |
| HTTP Proxy | D | TCP (明文 HTTP) | 普通 HTTP 代理（非 HTTPS 代理），严禁公网裸连 |

> **安全与免责声明**：本站仅用于网络协议原理与安全特性科普。代理不等同于匿名，实际安全性高度依赖服务端配置、TLS 指纹实现、IP/ASN 声誉以及访问站点自身的端到端 HTTPS。

---

## 技术栈与本地命令

要求：**Node.js >= 22**。

```bash
npm install
npm run dev           # 启动 Vite 本地开发服务器
npm run typecheck     # TypeScript 严格类型检查
npm run lint          # ESLint 校验
npm run format:check  # Prettier 格式校验
npm run test          # Vitest 单元测试
npm run build         # 生产构建至 dist/（无公开 sourcemap）
npm run preview       # 本地预览 dist/
```

---

## 部署（Netlify）

仓库根目录已提供带 JSON Schema 的 [`netlify.toml`](./netlify.toml)：
- 构建命令：`npm run build`，发布目录：`dist`，`NODE_VERSION = "22"`。
- 启用 `nosniff`、`DENY`、`Referrer-Policy`、`Permissions-Policy` 与严格 `Content-Security-Policy`（无内联脚本）。
- `/assets/*` 使用 `immutable` 一年缓存；`/index.html` 使用 `must-revalidate`；未知路径由 [`public/404.html`](./public/404.html) 返回 404。

---

## 许可与致谢

- 源码许可：[MIT License](./LICENSE)（Copyright © 2026 BlueShiu）
- 第三方 3D 模型、字体与灵感来源：[CREDITS.md](./CREDITS.md)
