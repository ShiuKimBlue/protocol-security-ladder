import ReactDOM from "react-dom"
import React, { Suspense, useEffect, useRef, useMemo, useState } from "react"
import { Canvas, useLoader, useFrame } from "@react-three/fiber"
import { Html } from "@react-three/drei"
import { TextureLoader, LinearFilter } from "three"
import lerp from "lerp"
import { Text, MultilineText } from "./components/Text"
import Diamonds from "./diamonds/Diamonds"
import Plane from "./components/Plane"
import { Block, useBlock } from "./blocks"
import state from "./store"
import GlassCard from "./components/GlassCard"
import "./styles.css"

// 底部渐显文字：追踪最后一颗钻石的 Y 位置，居中时淡入
function BottomText() {
  const ref = useRef()
  const opacity = useRef(0)
  useFrame(() => {
    const lastDiamond = state.diamonds[state.diamonds.length - 1]
    const diamondY = lastDiamond.pos.y
    // 钻石 Y 在 ±100 范围内时渐显，超出时渐隐
    const target = Math.max(0, 1 - Math.abs(diamondY) / 150)
    opacity.current = lerp(opacity.current, target, 0.05)
    if (ref.current) {
      ref.current.style.opacity = opacity.current
      ref.current.style.pointerEvents = opacity.current > 0.01 ? "auto" : "none"
    }
  })
  return (
    <Html center ref={ref} style={{ opacity: 0, transition: "none", whiteSpace: "nowrap" }}>
      <div style={{
        color: "#2FE8C3",
        fontSize: "1.2rem",
        fontFamily: '"Sulphur Point", sans-serif',
        letterSpacing: "0.15em",
        textShadow: "0 0 20px rgba(47,232,195,0.4)",
        userSelect: "none"
      }}>
        安全，永恒的博弈
      </div>
    </Html>
  )
}

// 等级映射表：0→S, 1→S-, 2→A+, 3→A, 4→B, 5→D
const GRADES = ["S", "S", "A+", "A", "A", "A", "B", "B", "D", "D"]

// 启动遮罩：页面加载时的黑色淡出层
function Startup() {
  const ref = useRef()
  useFrame(() => (ref.current.material.opacity = lerp(ref.current.material.opacity, 0, 0.025)))
  return <Plane ref={ref} color="#0e0e0f" position={[0, 0, 200]} scale={[100, 100, 1]} />
}

// 段落组件：每张图片 + 玻璃卡片 + 标题 + 文本 + 等级标识
function Paragraph({ image, index, offset, factor, header, aspect, text }) {
  const { contentMaxWidth: w, canvasWidth, margin, mobile } = useBlock()
  const size = aspect < 1 && !mobile ? 0.65 : 1
  const alignRight = (canvasWidth - w * size - margin) / 2
  const pixelWidth = w * state.zoom * size
  const left = !(index % 2)
  // 奇数段落用洋红色，偶数段落用青绿色
  const color = index % 2 ? "#D40749" : "#2FE8C3"
  // 获取当前段落的等级标识
  const grade = GRADES[index] || "?"

  return (
    <Block factor={factor} offset={offset}>
      <group position={[left ? -alignRight : alignRight, 0, 0]}>
        {/* 图片平面：带波浪畸变和RGB分离效果 */}
        <Plane map={image} args={[1, 1, 32, 32]} shift={75} size={size} aspect={aspect} scale={[w * size, (w * size) / aspect, 1]} frustumCulled={false} />

        {/* 玻璃卡片：完全覆盖在图片上方 */}
        <GlassCard position={[0, 0, 0.3]} scale={[w * size, (w * size) / aspect, 0.02]} emissive={color} />

        {/* HTML文本层：段落描述文字 */}
        <Html
          style={{ width: pixelWidth / (mobile ? 1 : 2), textAlign: left ? "left" : "right" }}
          position={[left || mobile ? (-w * size) / 2 : 0, (-w * size) / 2 / aspect - 0.4, 1]}>
          <div tabIndex={index}>{text}</div>
        </Html>

        {/* 3D标题文字 */}
        <Text left={left} right={!left} size={w * 0.04} color={color} top position={[((left ? -w : w) * size) / 2, (w * size) / aspect / 2 + 0.5, -1]}>
          {header}
        </Text>

        {/* 等级标识：大号半透明背景文字（如 S, S-, A+ 等） */}
        <Block factor={0.2}>
          <Text opacity={0.5} size={w * 0.5} color="#1A1E2A" position={[((left ? w : -w) / 2) * size, (w * size) / Math.max(aspect, 1) / 1, -10]}>
            {grade}
          </Text>
        </Block>
      </group>
    </Block>
  )
}

// 主内容组件：组装所有场景元素
function Content() {
  const images = useLoader(
    TextureLoader,
    state.paragraphs.map(({ image }) => image)
  )
  useEffect(() => {
    images.forEach((texture) => (texture.minFilter = LinearFilter))
  }, [images])
  const { contentMaxWidth: w, canvasWidth, canvasHeight, mobile } = useBlock()
  return (
    <>
      {/* 首屏：代理协议安全性天梯图 大标题 + 底部引言 */}
      <Block factor={1} offset={0}>
        <Block factor={1.2}>
          <MultilineText left size={w * 0.15} lineHeight={w * 0.13} position={[-w / 3.2, 0.5, -1]} color="#d40749" text={"Protocol\nSecurity"} />
        </Block>
        <Block factor={1.0}>
          <Html className="bottom-left" style={{ color: "white" }} position={[-canvasWidth / 2, -canvasHeight / 2, 0]}>
            This is a protocal security ladder.{mobile ? <br /> : " "}Enjoy it.
          </Html>
        </Block>
      </Block>

      {/* 中间大字：protocol security ladder */}
      <Block factor={1.2} offset={10}>
        <MultilineText top left size={w * 0.15} lineHeight={w / 5} position={[-w / 3.5, 0, -1]} color="#2fe8c3" text={"Protocol\nSecurity\nLadder"} />
      </Block>

      {/* 10个图文段落 */}
      {state.paragraphs.map((props, index) => (
        <Paragraph key={index} index={index} {...props} image={images[index]} />
      ))}

      {/* 黑色斜向装饰带 */}
      {state.stripes.map(({ offset, color, height }, index) => (
        <Block key={index} factor={-1.5} offset={offset}>
          <Plane args={[50, height, 32, 32]} shift={-4} color={color} rotation={[0, 0, Math.PI / 8]} position={[0, 0, -10]} />
        </Block>
      ))}

      {/* 尾屏：底部引言 */}
      <Block factor={1.25} offset={15}>
        <Html style={{ color: "white" }} className="bottom-left" position={[-canvasWidth / 2, -canvasHeight / 2, 0]}>
          Designed by Blue.
        </Html>
      </Block>
    </>
  )
}

// 根组件：Canvas + 滚动容器
function App() {
  const scrollArea = useRef()

  // 同步滚动位置到 state，驱动 3D 场景动画
  useEffect(() => {
    const el = scrollArea.current
    if (!el) return
    const sync = () => (state.top.current = el.scrollTop)
    el.addEventListener("scroll", sync, { passive: true })
    sync()
    return () => el.removeEventListener("scroll", sync)
  }, [])

  return (
    <>
      {/* 3D画布：线性色彩空间，正交相机 */}
      <Canvas linear dpr={[1, 2]} orthographic camera={{ zoom: state.zoom, position: [0, 0, 500] }} style={{ pointerEvents: "none" }}>
        <Suspense fallback={<Html center className="loading" children="Loading..." />}>
          <Content />
          <Diamonds />
          <Startup />
          <BottomText />
        </Suspense>
      </Canvas>
      {/* 滚动容器：pointer-events: none 让鼠标穿透到 Canvas，滚轮通过 JS 手动控制 */}
      <div className="scrollArea" ref={scrollArea}>
        {new Array(state.sections).fill().map((_, index) => (
          <div key={index} id={"0" + index} style={{ height: `${(state.pages / state.sections) * 100}vh` }} />
        ))}
      </div>
    </>
  )
}

ReactDOM.render(<App />, document.getElementById("root"))
