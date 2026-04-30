// 协议数据配置 - 重构版
// 移除游戏段位名称，专注安全等级

export interface ProtocolData {
  id: string;
  rank: string;
  rankLevel: number;
  rankName: string; // 安全等级名称
  name: string;
  encryption: string;
  disguise: number;
  antiDPI: number;
  antiProbe: number;
  speed: number;
  stars: number;
  summary: string;
  note: string;
  color: string;
  glowColor: string;
  accentColor: string;
}

export const protocols: ProtocolData[] = [
  {
    id: 'vless-reality',
    rank: 'S',
    rankLevel: 5,
    rankName: '终极安全',
    name: 'VLESS + Reality',
    encryption: 'TLS 1.3 / XTLS',
    disguise: 5,
    antiDPI: 5,
    antiProbe: 5,
    speed: 4,
    stars: 5,
    summary: '借壳生蛋，终极隐身',
    note: '当前最安全的协议。它"偷"了知名大网站（如微软、苹果）的身份证（SNI），审查系统看你的流量，会以为你在访问这些大站。即使审查系统主动来"敲门试探"，它也能把探测请求转给真网站，做到完美自保。安全首选。',
    color: '#00f0ff',
    glowColor: '#00f0ff',
    accentColor: '#ff00ff'
  },
  {
    id: 'trojan-tls',
    rank: 'S',
    rankLevel: 5,
    rankName: '终极安全',
    name: 'Trojan + TLS',
    encryption: 'TLS 1.3',
    disguise: 5,
    antiDPI: 5,
    antiProbe: 4,
    speed: 5,
    stars: 5,
    summary: '披着羊皮的狼，稳如老狗',
    note: '将代理流量完全伪装成普通的 HTTPS 网页浏览流量。由于全球大半流量都是 HTTPS，它就像一滴水融入大海，极难被单独挑出。虽然防"主动试探"略逊于 Reality，但速度和稳定性极佳，是日常使用的最稳主力。',
    color: '#00f0ff',
    glowColor: '#00f0ff',
    accentColor: '#ff00ff'
  },
  {
    id: 'naiveproxy',
    rank: 'A+',
    rankLevel: 4,
    rankName: '高度安全',
    name: 'NaïveProxy',
    encryption: 'TLS 1.3 + HTTP/2 & HTTP/3',
    disguise: 5,
    antiDPI: 5,
    antiProbe: 5,
    speed: 4,
    stars: 4.5,
    summary: '影武者，伪装天花板',
    note: '直接套用 Chrome 浏览器的网络底层代码来发送流量，你的流量特征和正常上网的网民一模一样，零特征。防探测能力极强，节点资源较少，适合追求极致隐蔽的用户。',
    color: '#ff00ff',
    glowColor: '#ff00ff',
    accentColor: '#00f0ff'
  },
  {
    id: 'hysteria2',
    rank: 'A+',
    rankLevel: 4,
    rankName: '高度安全',
    name: 'Hysteria 2 (HY2)',
    encryption: 'TLS 1.3 + QUIC',
    disguise: 4,
    antiDPI: 4,
    antiProbe: 4,
    speed: 5,
    stars: 4.5,
    summary: '违规飙车，速度之王',
    note: '基于 UDP 协议，使用了类似"强行插队"的拥堵控制算法（Brutal），在宽带拥堵、丢包严重的网络下速度一骑绝尘。安全提示：UDP 协议在国内部分运营商处会被限速或屏蔽，如果发现极不稳定，请切回前两个 TCP 协议。',
    color: '#ff00ff',
    glowColor: '#ff00ff',
    accentColor: '#00f0ff'
  },
  {
    id: 'tuic',
    rank: 'A',
    rankLevel: 3,
    rankName: '良好安全',
    name: 'TUIC',
    encryption: 'TLS 1.3 + QUIC',
    disguise: 4,
    antiDPI: 4,
    antiProbe: 4,
    speed: 4,
    stars: 3.5,
    summary: 'HY2 的同门师兄弟',
    note: '同为基于 UDP 的 QUIC 协议，低延迟。它并非 HY2 的优化版，而是另一种实现，抗丢包略逊于 HY2 的 Brutal 算法，但协议更轻量。生态不如 HY2 普及，适合作为 UDP 线路的备选。',
    color: '#7b61ff',
    glowColor: '#7b61ff',
    accentColor: '#00f0ff'
  },
  {
    id: 'anytls',
    rank: 'A',
    rankLevel: 3,
    rankName: '良好安全',
    name: 'AnyTLS / ShadowTLS',
    encryption: 'TLS 1.3 高级混淆',
    disguise: 4,
    antiDPI: 4,
    antiProbe: 4,
    speed: 4,
    stars: 3.5,
    summary: '伪装前置车',
    note: '相当于给你的流量先戴上一层"正规 TLS 握手"的面具，骗过审查系统的第一轮检查，然后再传输内部数据。防主动探测能力不错，通常搭配其他内核使用。',
    color: '#7b61ff',
    glowColor: '#7b61ff',
    accentColor: '#00f0ff'
  },
  {
    id: 'vmess-ws-tls',
    rank: 'B',
    rankLevel: 2,
    rankName: '基础安全',
    name: 'VMess + WS + TLS',
    encryption: 'AEAD',
    disguise: 3,
    antiDPI: 4,
    antiProbe: 3,
    speed: 4,
    stars: 3,
    summary: '昔日王者，已露老态',
    note: '虽然加了 TLS 加密，但 VMess 的握手特征已被研究透彻，在严苛的网络环境下容易被精准识别。目前最大的价值是可以套 CDN（利用云厂商的 IP 做跳板保命），不建议裸连使用。',
    color: '#ffd700',
    glowColor: '#ffd700',
    accentColor: '#ff6600'
  },
  {
    id: 'shadowsocks',
    rank: 'B',
    rankLevel: 2,
    rankName: '基础安全',
    name: 'Shadowsocks (AEAD)',
    encryption: 'ChaCha20 / AES',
    disguise: 2,
    antiDPI: 3,
    antiProbe: 2,
    speed: 4,
    stars: 2.5,
    summary: '密码学安全，但行为可疑',
    note: '注意：加密 ≠ 伪装！SS 的加密很强，别人确实看不懂你的内容，但它的流量形态像是一串毫无逻辑的乱码。在审查系统眼里，一个普通人持续发送高密度的乱码，本身就等于把"我在用代理"写在脸上了。',
    color: '#ffd700',
    glowColor: '#ffd700',
    accentColor: '#ff6600'
  },
  {
    id: 'socks5',
    rank: 'D',
    rankLevel: 1,
    rankName: '极度危险',
    name: 'SOCKS5',
    encryption: '无（或弱加密）',
    disguise: 0,
    antiDPI: 1,
    antiProbe: 1,
    speed: 3,
    stars: 1,
    summary: '裸奔传输！',
    note: '严重警告：如果没有额外加密，你的所有上网记录、账号密码全部是明文。你的宽带运营商、同一 WiFi 下的黑客都能像看报纸一样看你的聊天记录。严禁在公网使用！',
    color: '#ff4444',
    glowColor: '#ff4444',
    accentColor: '#ff0000'
  },
  {
    id: 'http',
    rank: 'D',
    rankLevel: 1,
    rankName: '极度危险',
    name: 'HTTP',
    encryption: '无',
    disguise: 0,
    antiDPI: 0,
    antiProbe: 0,
    speed: 2,
    stars: 1,
    summary: '完全透明！',
    note: '严重警告：毫无任何隐私可言，连加密这一层都没有。任何人只要想看，就能截获你的一切数据。答应我，坚决不用！',
    color: '#ff4444',
    glowColor: '#ff4444',
    accentColor: '#ff0000'
  }
];

// 安全等级配置 - 移除游戏化名称
export const rankConfig = {
  'S': {
    name: 'S',
    label: 'S级',
    securityName: '终极安全',
    color: '#00f0ff',
    bgColor: 'rgba(0, 240, 255, 0.15)',
    glowColor: '#00f0ff',
    minHeight: 4,
    maxHeight: 5,
    description: '当前最安全的协议组合'
  },
  'A+': {
    name: 'A+',
    label: 'A+级',
    securityName: '高度安全',
    color: '#ff00ff',
    bgColor: 'rgba(255, 0, 255, 0.15)',
    glowColor: '#ff00ff',
    minHeight: 3.5,
    maxHeight: 4,
    description: '伪装能力极强或速度极快'
  },
  'A': {
    name: 'A',
    label: 'A级',
    securityName: '良好安全',
    color: '#7b61ff',
    bgColor: 'rgba(123, 97, 255, 0.15)',
    glowColor: '#7b61ff',
    minHeight: 2.5,
    maxHeight: 3.5,
    description: '安全性良好，适合日常使用'
  },
  'B': {
    name: 'B',
    label: 'B级',
    securityName: '基础安全',
    color: '#ffd700',
    bgColor: 'rgba(255, 215, 0, 0.15)',
    glowColor: '#ffd700',
    minHeight: 1.5,
    maxHeight: 2.5,
    description: '需要配合 CDN 或其他手段使用'
  },
  'D': {
    name: 'D',
    label: 'D级',
    securityName: '极度危险',
    color: '#ff4444',
    bgColor: 'rgba(255, 68, 68, 0.15)',
    glowColor: '#ff4444',
    minHeight: 0.5,
    maxHeight: 1.5,
    description: '明文传输，严禁使用'
  }
};

// 段位排序（从低到高）
export const rankOrder = ['D', 'B', 'A', 'A+', 'S'];

// GitHub 仓库地址
export const GITHUB_REPO = 'https://github.com/ShiuKimBlue/protocol-security-ladder';
