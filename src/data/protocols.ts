export type GradeId = "S" | "A+" | "A" | "B" | "D"

export interface GradeMeta {
  id: GradeId
  label: string
  summary: string
  /** High-contrast semantic accent color validated against #0c0f13 */
  color: string
  /** Subtle surface tint for badges and borders */
  surfaceTint: string
}

export interface ProtocolScores {
  /** 1-5: Camouflage against normal web/TLS traffic */
  camouflage: 1 | 2 | 3 | 4 | 5
  /** 1-5: Resilience against passive DPI classification */
  antiDpi: 1 | 2 | 3 | 4 | 5
  /** 1-5: Resilience against active probing */
  antiProbe: 1 | 2 | 3 | 4 | 5
  /** 1-5: Typical throughput & latency efficiency */
  speed: 1 | 2 | 3 | 4 | 5
}

export interface ProtocolReference {
  label: string
  url: string
}

export interface ProtocolEntry {
  id: string
  offset: number
  factor: number
  grade: GradeId
  /** Canonical UI display name (DOM supports full Unicode, e.g. ï) */
  name: string
  /** ASCII-safe text for legacy 3D Helvetiker glyphs if used */
  asciiName: string
  aliases?: readonly string[]
  transport: string
  encryption: string
  image: string
  /** Exact natural width / height ratio of `image` */
  aspect: number
  tagline: string
  summary: string
  caveats: string
  scores: ProtocolScores
  isDanger?: boolean
  references: readonly ProtocolReference[]
}

export interface StripeConfig {
  offset: number
  color: string
  height: number
}

export interface DiamondConfig {
  /** Horizontal offset as a fraction of viewport canvasWidth (-0.5..0.5) */
  xRatio: number
  offset: number
  /** Normalized visual diameter factor relative to contentMaxWidth */
  scale: number
  factor: number
  /** True only for the giant hero diamond that periodically slices the title */
  isHero?: boolean
  /** True only for the final diamond that anchors the closing tagline */
  isClosing?: boolean
}

export const SITE_META = {
  title: "代理协议安全天梯图 | Protocol Security Ladder",
  heroLines: ["Protocol", "Security"] as const,
  heroTaglineLines: ["This is a protocol security ladder.", "Enjoy it."] as const,
  middleLines: ["Protocol", "Security", "Ladder"] as const,
  closingStatement: "安全，永恒的博弈",
  footerCreditLines: ["Designed by", "ShiuKimBlue."] as const,
  lastReviewed: "2026-12",
  githubUrl: "https://github.com/ShiuKimBlue/protocol-security-ladder",
  threatModel:
    "威胁视角覆盖公共 Wi-Fi 窃听、ISP 限速/干扰、被动深度包检测（DPI）与主动探测；不涵盖终端失陷、恶意服务端或强匿名性场景。",
  disclaimer:
    "代理不等同于匿名。实际安全性高度依赖服务端配置、TLS 客户端指纹（uTLS/Chromium）、IP/ASN 声誉以及访问目标自身的端到端 HTTPS。"
} as const

export const GRADE_ORDER: readonly GradeId[] = ["S", "A+", "A", "B", "D"] as const

export const GRADE_META: Record<GradeId, GradeMeta> = {
  S: {
    id: "S",
    label: "终极隐蔽",
    summary: "强伪装与强抗主动探测，合理配置下最难与常规 HTTPS 区分。",
    color: "#2FE8C3",
    surfaceTint: "rgba(47, 232, 195, 0.14)"
  },
  "A+": {
    id: "A+",
    label: "高度安全",
    summary: "协议本身安全可靠，需关注 TLS-in-TLS 长度特征或客户端指纹。",
    color: "#38BDF8",
    surfaceTint: "rgba(56, 189, 248, 0.14)"
  },
  A: {
    id: "A",
    label: "良好安全",
    summary: "具备现代加密或混淆能力，适用特定网络环境或作为增强传输层。",
    color: "#818CF8",
    surfaceTint: "rgba(129, 140, 248, 0.14)"
  },
  B: {
    id: "B",
    label: "基础安全",
    summary: "密码学机密性足够，但裸连时流量特征显著或需配合 CDN/外层伪装。",
    color: "#F59E0B",
    surfaceTint: "rgba(245, 158, 11, 0.14)"
  },
  D: {
    id: "D",
    label: "极度危险",
    summary: "协议层无加密，凭据与元数据明文暴露，严禁裸露于公网。",
    color: "#F43F5E",
    surfaceTint: "rgba(244, 63, 94, 0.16)"
  }
}

export const LAYOUT = {
  sections: 17,
  pages: 16,
  zoom: 75,
  middleOffset: 10.75,
  closingOffset: 16
} as const

export const PROTOCOLS: readonly ProtocolEntry[] = [
  {
    id: "vless-reality",
    offset: 1.0,
    factor: 1.65,
    grade: "S",
    name: "VLESS + REALITY",
    asciiName: "VLESS + REALITY",
    aliases: ["XTLS Vision"],
    transport: "TCP / TLS 1.3",
    encryption: "TLS 1.3 + XTLS Vision",
    image: "/photo-1515036551567-bf1198cccc35.jpeg",
    aspect: 1.51,
    tagline: "借壳回落，抗主动探测第一梯队",
    summary:
      "REALITY 并不窃取目标站私钥，而是借用目标域名 SNI 与握手行为：已认证客户端完成加密会话（推荐配合 XTLS Vision 缓解 TLS-in-TLS 长度特征），未认证的主动探测会被透明转发给真实目标站点。",
    caveats:
      "选址需避开证书记录过大的站（如部分微软域名曾触发 8192B 限制）或无限制转发的 CDN，官方建议开启 limitFallback 并优先低延迟同区 TLS 1.3 + H2 目标；关注新版 X25519MLKEM768 兼容性。",
    scores: { camouflage: 5, antiDpi: 5, antiProbe: 5, speed: 5 },
    references: [
      { label: "XTLS / REALITY", url: "https://github.com/XTLS/REALITY" },
      { label: "XTLS / Xray-core", url: "https://github.com/XTLS/Xray-core" }
    ]
  },
  {
    id: "naiveproxy",
    offset: 2.0,
    factor: 1.85,
    grade: "S",
    name: "NaïveProxy",
    asciiName: "NaiveProxy",
    transport: "HTTP/2 / HTTP/3",
    encryption: "TLS 1.3 (Chromium)",
    image: "/photo-1519608487953-e999c86e7455.jpeg",
    aspect: 1.5,
    tagline: "复用 Chromium 网络栈，指纹拟真天花板",
    summary:
      "直接复用 Chrome 的网络底层代码发送 HTTP/2 或 HTTP/3 流量，配合服务端应用前置（如 Caddy forwardproxy）和内建数据包填充，显著消除 TLS 握手指纹差异与长度分类特征。",
    caveats:
      "并非绝对“零特征”：长连接时序、包长侧信道、VPS IP/ASN 声誉与域名部署方式仍可能成为旁路线索；相比轻量化内核，节点生态较少。",
    scores: { camouflage: 5, antiDpi: 5, antiProbe: 5, speed: 4 },
    references: [{ label: "klzgrad / naiveproxy", url: "https://github.com/klzgrad/naiveproxy" }]
  },
  {
    id: "trojan-tls",
    offset: 3.0,
    factor: 2.0,
    grade: "A+",
    name: "Trojan + TLS",
    asciiName: "Trojan + TLS",
    transport: "TCP / TLS",
    encryption: "TLS 1.2 / 1.3 + SHA224",
    image: "/ph1.jpg",
    aspect: 1.5038,
    tagline: "伪装常规 HTTPS，高速简洁的经典方案",
    summary:
      "将认证头与代理负载封装在标准 HTTPS TLS 流内；未通过校验的访问会回落至正常 Web 站点，因此基础抗主动探测能力良好、开销极低、延迟稳定。",
    caveats:
      "原始 Trojan 不模拟真实浏览器的 HTTP/2 或 HTTP/3 帧行为；若客户端未启用 uTLS，Go/OpenSSL ClientHello 指纹可能暴露，且嵌套 HTTPS 时仍受 TLS-in-TLS 长度特征影响。",
    scores: { camouflage: 4, antiDpi: 4, antiProbe: 4, speed: 5 },
    references: [{ label: "trojan-gfw / trojan", url: "https://github.com/trojan-gfw/trojan" }]
  },
  {
    id: "hysteria-2",
    offset: 4.0,
    factor: 1.85,
    grade: "A",
    name: "Hysteria 2",
    asciiName: "Hysteria 2",
    aliases: ["HY2"],
    transport: "UDP / QUIC",
    encryption: "TLS 1.3 + HTTP/3 伪装",
    image: "/ph3.jpg",
    aspect: 0.665,
    tagline: "弱网高吞吐利器，拥塞控制激进",
    summary:
      "Hysteria 2（简称 HY2）基于定制 QUIC（HTTP/3），在配置目标带宽后会启用固定速率的 Brutal 拥塞控制算法（未配置时回落 BBR），在高丢包、高延迟跨国链路下仍能压榨可用带宽，并支持端口跳跃与 HTTP/3 masquerade 伪装。",
    caveats:
      "部分国内运营商对 UDP/QUIC 限速或丢包，若链路极不稳定，建议切回 VLESS + REALITY 或 Trojan + TLS 等 TCP 协议；可选 Salamander 混淆会打乱报文结构，开启后将放弃原生 HTTP/3 伪装特性。",
    scores: { camouflage: 4, antiDpi: 4, antiProbe: 4, speed: 5 },
    references: [
      { label: "apernet / hysteria", url: "https://github.com/apernet/hysteria" },
      { label: "Hysteria 2 文档", url: "https://v2.hysteria.network/" }
    ]
  },
  {
    id: "tuic-v5",
    offset: 5.0,
    factor: 1.65,
    grade: "A",
    name: "TUIC v5",
    asciiName: "TUIC v5",
    transport: "UDP / QUIC",
    encryption: "TLS 1.3 + Token 认证",
    image: "/photo-1533577116850-9cc66cad8a9b.jpeg",
    aspect: 1.5,
    tagline: "轻量 0-RTT QUIC 实现，多路复用低延迟",
    summary:
      "基于 QUIC 协议实现完整多路复用与 0-RTT 建连，v5 版本以基于 TLS Keying Material Exporter 的令牌认证替代了已弃用的 v4 设计，注重轻量与低握手延迟。",
    caveats:
      "EAimTY 原独立参考仓库已淡出活跃维护，规范目前托管在 tuic-protocol 组织，主流客户端通过 sing-box 或 mihomo 原生接入；相比 Hysteria 2，缺少内置 HTTP/3 masquerade 与 Salamander 类混淆。",
    scores: { camouflage: 3, antiDpi: 3, antiProbe: 3, speed: 5 },
    references: [
      { label: "tuic-protocol / tuic", url: "https://github.com/tuic-protocol/tuic" },
      { label: "sing-box TUIC 配置", url: "https://sing-box.sagernet.org/configuration/inbound/tuic/" }
    ]
  },
  {
    id: "anytls",
    offset: 6.0,
    factor: 1.65,
    grade: "A",
    name: "AnyTLS",
    asciiName: "AnyTLS",
    transport: "TCP / TLS",
    encryption: "TLS + 可配置填充/复用",
    image: "/photo-1548191265-cc70d3d45ba1.jpeg",
    aspect: 1.778,
    tagline: "专注缓解 TLS-in-TLS 长度指纹",
    summary:
      "运行在标准 TLS 终止之上，通过可配置的首包分片与动态填充方案（padding-scheme / cmdUpdatePaddingScheme）以及可复用 TLS 会话多路复用，打散嵌套 TLS 流量的包长和握手序列特征。",
    caveats:
      "AnyTLS 并非第三方 SNI 握手接力层（那是 ShadowTLS v3 的职责）；它依赖服务端自有证书或前置代理配合，生态由 sing-box v1.12+ 与 mihomo 等新内核原生支持。",
    scores: { camouflage: 4, antiDpi: 4, antiProbe: 4, speed: 4 },
    references: [
      { label: "anytls / anytls-go", url: "https://github.com/anytls/anytls-go" },
      { label: "mihomo AnyTLS 文档", url: "https://wiki.metacubex.one/" }
    ]
  },
  {
    id: "shadowtls-v3",
    offset: 7.1,
    factor: 1.55,
    grade: "A",
    name: "ShadowTLS v3",
    asciiName: "ShadowTLS v3",
    transport: "TCP / TLS Relay",
    encryption: "第三方 TLS 握手 + HMAC",
    image: "/photo-1548191265-cc70d3d45ba1.jpeg",
    aspect: 1.778,
    tagline: "实时中继大站握手的增强外壳",
    summary:
      "充当透明 TLS 握手中继外壳（无需自有域名与证书）：探测流量原样落回真实第三方 SNI 站点，已认证流量在 TLS 记录帧中嵌入 HMAC 校验后转发给内层代理（如 Shadowsocks）。",
    caveats:
      "通常需要与内层代理协议组合部署；虽然大幅增强抗主动探测能力，但每连接均需握手接力，并发复用与配置复杂度高于原生一体化协议。",
    scores: { camouflage: 4, antiDpi: 4, antiProbe: 5, speed: 4 },
    references: [{ label: "ihciah / shadow-tls", url: "https://github.com/ihciah/shadow-tls" }]
  },
  {
    id: "vmess-ws-tls",
    offset: 8.3,
    factor: 1.45,
    grade: "B",
    name: "VMess + WS + TLS",
    asciiName: "VMess + WS + TLS",
    transport: "TCP / WebSocket / TLS",
    encryption: "AEAD + TLS",
    image: "/photo-1515036551567-bf1198cccc35.jpeg",
    aspect: 1.51,
    tagline: "CDN 救命跳板，裸连已非首选",
    summary:
      "在 WebSocket + TLS 包裹下，外部 DPI 并不能直接看到内层 VMess 握手；它今天最大的现实价值在于可穿过标准 CDN 隐藏源站 IP，用作应急或特殊线路跳板。",
    caveats:
      "真实检测风险来自 uTLS 客户端指纹不匹配、TLS-in-TLS 长度特征、WebSocket ALPN 强制 http/1.1 以及未防护路径的主动探测；同时需注意 CDN 会在边缘终止 TLS，意味着对云厂商存在信任折中。",
    scores: { camouflage: 3, antiDpi: 3, antiProbe: 3, speed: 3 },
    references: [{ label: "XTLS / Xray-core", url: "https://github.com/XTLS/Xray-core" }]
  },
  {
    id: "shadowsocks",
    offset: 9.5,
    factor: 1.3,
    grade: "B",
    name: "Shadowsocks (AEAD / 2022)",
    asciiName: "Shadowsocks (2022)",
    aliases: ["SS"],
    transport: "TCP / UDP",
    encryption: "AEAD / 2022-BLAKE3",
    image: "/photo-1519608487953-e999c86e7455.jpeg",
    aspect: 1.5,
    tagline: "加密不等于伪装，高熵流特征显著",
    summary:
      "现代 AEAD 与 Shadowsocks 2022（2022-blake3-*）具备可靠的密码学机密性与防重放保护，但裸连报文呈现均匀的高熵随机字节流，没有合法应用层协议外壳。",
    caveats:
      "USENIX Security '23 研究证实 GFW 可通过启发式豁免规则实时识别并拦截裸全加密高熵流量；切勿使用已被弃用的 RC4/CFB 等旧流加密套件，公网使用建议套 ShadowTLS v3 或其他伪装层。",
    scores: { camouflage: 2, antiDpi: 2, antiProbe: 2, speed: 5 },
    references: [
      { label: "Shadowsocks 规范", url: "https://shadowsocks.org/" },
      { label: "USENIX Security '23 论文", url: "https://gfw.report/publications/usenixsecurity23/en/" }
    ]
  },
  {
    id: "socks5",
    offset: 12.6,
    factor: 1.05,
    grade: "D",
    name: "SOCKS5",
    asciiName: "SOCKS5",
    transport: "TCP / UDP (明文)",
    encryption: "无内建传输加密",
    image: "/ph1.jpg",
    aspect: 1.5038,
    tagline: "严重警告：无外层隧道时严禁公网裸奔",
    summary:
      "SOCKS5 本身只是通用代理转发协议，不提供传输加密。若无外层 SSH/VPN/TLS 隧道保护，代理认证凭据（RFC 1929）、目标域名/端口元数据及非 TLS 流量均以明文经过链路。",
    caveats:
      "边界说明：内层 HTTPS/TLS 载荷本身仍保持端到端加密，但运营商或同 Wi-Fi 窃听者仍可看清你正在访问哪些域名与明文 HTTP 内容；无认证暴露在公网还会沦为开放代理中继。",
    scores: { camouflage: 1, antiDpi: 1, antiProbe: 1, speed: 4 },
    isDanger: true,
    references: [
      { label: "RFC 1928 (SOCKS5)", url: "https://datatracker.ietf.org/doc/html/rfc1928" },
      { label: "RFC 1929 (Auth)", url: "https://datatracker.ietf.org/doc/html/rfc1929" }
    ]
  },
  {
    id: "http-proxy",
    offset: 14.0,
    factor: 0.95,
    grade: "D",
    name: "HTTP Proxy",
    asciiName: "HTTP Proxy",
    transport: "TCP (明文 HTTP)",
    encryption: "无传输加密（不同于 HTTPS 代理）",
    image: "/ph3.jpg",
    aspect: 0.665,
    tagline: "严重警告：明文代理头部与目标完全透明",
    summary:
      "普通 HTTP 代理（非 HTTP over TLS 的 HTTPS 代理）在明文通道内传输 Basic 认证头、HTTP 请求及 CONNECT 目标地址，中间节点可直接读取元数据与非加密内容。",
    caveats:
      "边界说明：经由 HTTP CONNECT 隧道传输的内层 HTTPS 流量仍受端到端 TLS 加密保护；但仅限可信内网或本机回环调试使用，公网务必替换为加密代理方案。",
    scores: { camouflage: 1, antiDpi: 1, antiProbe: 1, speed: 3 },
    isDanger: true,
    references: [
      { label: "RFC 9110 (HTTP Semantics)", url: "https://datatracker.ietf.org/doc/html/rfc9110" },
      { label: "RFC 9112 (HTTP/1.1)", url: "https://datatracker.ietf.org/doc/html/rfc9112" }
    ]
  }
]

export const STRIPES: readonly StripeConfig[] = [
  { offset: 0, color: "#000000", height: 13 },
  { offset: 8.2, color: "#000000", height: 22 }
]

export const DIAMONDS: readonly DiamondConfig[] = [
  { xRatio: 0, offset: 0.14, scale: 14, factor: 4, isHero: true },
  { xRatio: 0.22, offset: 1.0, scale: 1.8, factor: 2.0 },
  { xRatio: -0.28, offset: 2.05, scale: 1.75, factor: 2.2 },
  { xRatio: 0.06, offset: 3.3, scale: 1.7, factor: 1.75 },
  { xRatio: -0.05, offset: 4.2, scale: 1.75, factor: 2.2 },
  { xRatio: 0.24, offset: 5.5, scale: 2.05, factor: 1.0 },
  { xRatio: -0.26, offset: 6.9, scale: 1.75, factor: 1.9 },
  { xRatio: 0.22, offset: 8.5, scale: 2.15, factor: 2.4 },
  { xRatio: -0.26, offset: 10.2, scale: 1.85, factor: 1.8 },
  { xRatio: 0.24, offset: 12.8, scale: 1.7, factor: 1.4 },
  { xRatio: 0, offset: LAYOUT.closingOffset, scale: 2.45, factor: 5.5, isClosing: true }
]
