import React, { forwardRef, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import lerp from "lerp"
import "./CustomMaterial"
import { useBlock } from "../blocks"
import state from "../store"

const Plane = forwardRef(({ color = "white", shift = 1, opacity = 1, args, map, ...props }, ref) => {
  const { viewportHeight, offsetFactor } = useBlock()
  const material = useRef()
  const lastRef = useRef(state.top.current)
  useFrame(() => {
    const { pages, top } = state
    material.current.scale = lerp(material.current.scale, offsetFactor - top.current / ((pages - 1) * viewportHeight), 0.1)
    material.current.shift = lerp(material.current.shift, ((top.current - lastRef.current) / shift) * 1.5, 0.1)
    lastRef.current = top.current
  })
  return (
    <mesh ref={ref} {...props}>
      <planeBufferGeometry args={args} />
      <customMaterial ref={material} color={color} map={map} transparent opacity={opacity} />
    </mesh>
  )
})

export default Plane
