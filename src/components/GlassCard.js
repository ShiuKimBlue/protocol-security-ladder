import React, { useRef, useState } from "react"
import { useFrame } from "@react-three/fiber"
import lerp from "lerp"

// 玻璃卡片组件：覆盖在图片上方的交互式半透明层
// 悬停时：放大、上浮、变亮、变通透（"擦亮"效果）
export default function GlassCard({ position = [0, 0, 0], scale = [1, 1, 0.02], emissive = "#2FE8C3" }) {
  const meshRef = useRef()
  const [hovered, setHovered] = useState(false)

  useFrame(() => {
    if (!meshRef.current) return

    // 悬停动画目标值
    const targetScale = hovered ? 1.05 : 1 // 悬停时放大5%
    const targetZ = hovered ? 0.6 : 0.3 // 悬停时往前飘（z轴位移）

    // 平滑插值动画（lerp系数0.08，约12帧完成过渡）
    meshRef.current.scale.x = lerp(meshRef.current.scale.x, scale[0] * targetScale, 0.08)
    meshRef.current.scale.y = lerp(meshRef.current.scale.y, scale[1] * targetScale, 0.08)
    meshRef.current.scale.z = lerp(meshRef.current.scale.z, scale[2] * targetScale, 0.08)
    meshRef.current.position.z = lerp(meshRef.current.position.z, targetZ, 0.08)

    // "擦亮"效果：材质属性动态变化
    const mat = meshRef.current.material
    if (mat) {
      // roughness: 粗糙度降低（变光滑）
      mat.roughness = lerp(mat.roughness, hovered ? 0.01 : 0.12, 0.1)
      // transmission: 透射率提高（更通透，能看到背后图片）
      mat.transmission = lerp(mat.transmission, hovered ? 0.99 : 0.94, 0.1)
      // clearcoatRoughness: 清漆层变光滑
      mat.clearcoatRoughness = lerp(mat.clearcoatRoughness, hovered ? 0.005 : 0.06, 0.1)
      // emissiveIntensity: 边缘发光增强
      mat.emissiveIntensity = lerp(mat.emissiveIntensity, hovered ? 1.5 : 0.15, 0.1)
    }
  })

  return (
    <mesh
      ref={meshRef}
      position={position}
      scale={scale}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        document.body.style.cursor = "pointer"
      }}
      onPointerOut={(e) => {
        e.stopPropagation()
        setHovered(false)
        document.body.style.cursor = "auto"
      }}>
      {/* 薄盒子几何体：厚度由scale[2]控制 */}
      <boxGeometry args={[1, 1, 1]} />
      <meshPhysicalMaterial
        color="#ffffff" // 基础白色，让emissive颜色更纯粹
        metalness={0.02} // 几乎无金属感
        roughness={0.12} // 默认轻微磨砂
        transmission={0.94} // 高透射率：能看到背后图片
        thickness={0.2} // 薄玻璃厚度
        ior={1.4} // 折射率（普通玻璃约1.4-1.5）
        clearcoat={1} // 清漆层开启（模拟光滑表面）
        clearcoatRoughness={0.06} // 清漆层轻微粗糙
        emissive={emissive} // 边缘发光色（跟随段落主题色）
        emissiveIntensity={0.15} // 默认弱发光
        transparent // 开启透明
        opacity={1} // opacity由transmission控制
        side={2} // DoubleSide：双面渲染
        envMapIntensity={0.4} // 环境反射强度
      />
    </mesh>
  )
}
