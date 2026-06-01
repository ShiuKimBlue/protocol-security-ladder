import { createRef } from "react"
import { Vector3 } from "three"

const state = {
  sections: 16,
  pages: 15,
  zoom: 75,
  paragraphs: [
    { offset: 1, factor: 1.75, header: "VLESS + Reality", image: "/photo-1515036551567-bf1198cccc35.jpeg", aspect: 1.51, text: "【借壳生蛋，终极隐身】当前最安全的协议。它「偷」了知名大网站（如微软、苹果）的身份证（SNI），审查系统看你的流量，会以为你在访问这些大站。即使审查系统主动来「敲门试探」，它也能把探测请求转给真网站，做到完美自保。安全首选。" },
    { offset: 2, factor: 2.0, header: "NaiveProxy", image: "/photo-1519608487953-e999c86e7455.jpeg", aspect: 1.5, text: "【影武者，伪装天花板】直接套用 Chrome 浏览器的网络底层代码来发送流量，你的流量特征和正常上网的网民一模一样，零特征。防探测能力极强，节点资源较少，适合追求极致隐蔽的用户。" },
    { offset: 3, factor: 2.25, header: "Trojan + TLS", image: "/ph1.jpg", aspect: 1.5037, text: "【披着羊皮的狼，稳如老狗】将代理流量完全伪装成普通的 HTTPS 网页浏览流量。由于全球大半流量都是 HTTPS，它就像一滴水融入大海，极难被单独挑出。虽然防「主动试探」略逊于 Reality，但速度和稳定性极佳，是日常使用的最稳主力。" },
    { offset: 4, factor: 2.0, header: "Hysteria 2", image: "/ph3.jpg", aspect: 0.665, text: "【违规飙车，速度之王】基于 UDP 协议，使用了类似「强行插队」的拥堵控制算法（Brutal），在宽带拥堵、丢包严重的网络下速度一骑绝尘。安全提示：UDP 协议在国内部分运营商处会被限速或屏蔽，如果发现极不稳定，请切回前两个 TCP 协议。" },
    { offset: 5, factor: 1.75, header: "TUIC", image: "/photo-1533577116850-9cc66cad8a9b.jpeg", aspect: 1.55, text: "【HY2 的同门师兄弟】同为基于 UDP 的 QUIC 协议，低延迟。它并非 HY2 的优化版，而是另一种实现，抗丢包略逊于 HY2 的 Brutal 算法，但协议更轻量。生态不如 HY2 普及，适合作为 UDP 线路的备选。" },
    { offset: 6, factor: 1.75, header: "AnyTLS", image: "/photo-1548191265-cc70d3d45ba1.jpeg", aspect: 1.77, text: "【高级握手伪装专家】专注于 TLS 握手阶段的深度混淆，内置动态长度填充与多路复用，专门瓦解基于包大小和握手序列的流量分析。生态较新，节点资源有限，也可作为其他内核的增强传输层使用，能显著提升防御能力。" },
    { offset: 7.5, factor: 1.5, header: "VMess + WS + TLS", image: "/photo-1515036551567-bf1198cccc35.jpeg", aspect: 1.51, text: "【昔日王者，已露老态】虽然加了 TLS 加密，但 VMess 的握手特征已被研究透彻，在严苛的网络环境下容易被精准识别。目前最大的价值是可以套 CDN（利用云厂商的 IP 做跳板保命），不建议裸连使用。" },
    { offset: 9, factor: 1.25, header: "Shadowsocks", image: "/photo-1519608487953-e999c86e7455.jpeg", aspect: 1.5, text: "【密码学安全，但行为可疑】注意：加密 ≠ 伪装！SS 的加密很强，别人确实看不懂你的内容，但它的流量形态像是一串毫无逻辑的乱码。在审查系统眼里，一个普通人持续发送高密度的乱码，本身就等于把「我在用代理」写在脸上了。" },
    { offset: 12, factor: 1.0, header: "SOCKS5", image: "/ph1.jpg", aspect: 1.5037, text: "【严重警告：裸奔传输！】如果没有额外加密，你的所有上网记录、账号密码全部是明文。你的宽带运营商、同一 WiFi 下的黑客都能像看报纸一样看你的聊天记录。严禁在公网使用！" },
    { offset: 13.5, factor: 0.9, header: "HTTP", image: "/ph3.jpg", aspect: 0.665, text: "【严重警告：完全透明！】毫无任何隐私可言，连加密这一层都没有。任何人只要想看，就能截获你的一切数据。答应我，坚决不用！" }
  ],
  stripes: [
    { offset: 0, color: "#000", height: 13 },
    { offset: 7.4, color: "#000", height: 20 }
  ],
  diamonds: [
    { x: 0, offset: 0.15, pos: new Vector3(), scale: 14, factor: 4 },
    { x: 2, offset: 0.95, pos: new Vector3(), scale: 1.8, factor: 2.1 },
    { x: -5, offset: 1.9, pos: new Vector3(), scale: 1.8, factor: 2.5 },
    { x: 0, offset: 3.2, pos: new Vector3(), scale: 1.8, factor: 1.75 },
    { x: 0, offset: 4, pos: new Vector3(), scale: 1.8, factor: 2.5 },
    { x: 2, offset: 5.5, pos: new Vector3(), scale: 2.25, factor: 0.85 },
    { x: -5, offset: 7, pos: new Vector3(), scale: 1.8, factor: 2 },
    { x: 2, offset: 8.5, pos: new Vector3(), scale: 2.5, factor: 3 },
    { x: -5, offset: 10, pos: new Vector3(), scale: 2.0, factor: 2 },
    { x: 0, offset: 15, pos: new Vector3(), scale: 2.5, factor: 6 }
  ],
  top: createRef()
}

export default state
