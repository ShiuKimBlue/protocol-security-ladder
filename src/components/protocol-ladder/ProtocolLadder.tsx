'use client';

import { useRef, useState, useMemo, useCallback, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float, Sparkles, Stars, Trail, MeshDistortMaterial, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { protocols, rankConfig, rankOrder, ProtocolData } from '@/lib/protocol-data';

interface ProtocolLadderProps {
  onProtocolSelect: (protocol: ProtocolData | null) => void;
  selectedProtocol: ProtocolData | null;
}

// 粒子环绕组件
function ParticleRing({ position, color, count = 20, radius = 0.8 }: {
  position: [number, number, number];
  color: string;
  count?: number;
  radius?: number;
}) {
  const points = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      return new THREE.Vector3(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius * 0.3,
        Math.sin(angle) * radius
      );
    });
  }, [count, radius]);

  const ref = useRef<THREE.Points>(null);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.5;
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setFromPoints(points);
    return geo;
  }, [points]);

  return (
    <points ref={ref} position={position}>
      <bufferGeometry attach="geometry" {...geometry} />
      <pointsMaterial
        color={color}
        size={0.05}
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// 能量柱
function EnergyPillar({
  protocol,
  position,
  isSelected,
  onClick,
}: {
  protocol: ProtocolData;
  position: [number, number, number];
  isSelected: boolean;
  onClick: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const innerGlowRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // 高度基于综合评分
  const height = useMemo(() => {
    const baseHeight = protocol.rankLevel * 1.2;
    const bonus = (protocol.disguise + protocol.antiDPI + protocol.antiProbe + protocol.speed) / 20;
    return baseHeight + bonus;
  }, [protocol]);

  // 颜色
  const color = useMemo(() => new THREE.Color(protocol.color), [protocol.color]);
  const glowColor = useMemo(() => new THREE.Color(protocol.glowColor), [protocol.glowColor]);
  const accentColor = useMemo(() => new THREE.Color(protocol.accentColor || protocol.color), [protocol.accentColor, protocol.color]);

  // 动画
  useFrame((state) => {
    const time = state.clock.elapsedTime;

    if (meshRef.current) {
      // 悬浮动画
      const floatOffset = Math.sin(time * 0.8 + position[0] * 2) * 0.05;

      // 选中/悬停缩放
      const targetScale = isSelected ? 1.3 : hovered ? 1.15 : 1;
      meshRef.current.scale.x = THREE.MathUtils.lerp(meshRef.current.scale.x, targetScale, 0.08);
      meshRef.current.scale.z = THREE.MathUtils.lerp(meshRef.current.scale.z, targetScale, 0.08);

      // 更新位置
      if (groupRef.current) {
        groupRef.current.position.y = position[1] + floatOffset;
      }

      // 内部能量流动效果
      if (innerGlowRef.current) {
        const material = innerGlowRef.current.material as THREE.MeshBasicMaterial;
        material.opacity = 0.3 + Math.sin(time * 3) * 0.15;
      }
    }

    if (glowRef.current) {
      // 外部发光脉冲
      const baseIntensity = isSelected ? 0.8 : hovered ? 0.5 : 0.25;
      const pulse = isSelected ? Math.sin(time * 5) * 0.3 : hovered ? Math.sin(time * 3) * 0.15 : 0;
      const material = glowRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = baseIntensity + pulse;
    }
  });

  const handlePointerOver = useCallback(() => {
    setHovered(true);
    document.body.style.cursor = 'pointer';
  }, []);

  const handlePointerOut = useCallback(() => {
    setHovered(false);
    document.body.style.cursor = 'default';
  }, []);

  return (
    <group ref={groupRef} position={position}>
      {/* 底层光环 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <ringGeometry args={[0.6, 0.9, 64]} />
        <meshBasicMaterial
          color={glowColor}
          transparent
          opacity={isSelected ? 0.5 : hovered ? 0.3 : 0.15}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* 旋转内环 */}
      <RingAnimation position={[0, 0.05, 0]} color={protocol.color} isActive={isSelected || hovered} />

      {/* 主发光底座 */}
      <mesh ref={glowRef} position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.7, 0.85, 0.1, 32]} />
        <meshBasicMaterial
          color={glowColor}
          transparent
          opacity={0.3}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* 内部能量核心 */}
      <mesh ref={innerGlowRef} position={[0, height / 2 + 0.1, 0]}>
        <cylinderGeometry args={[0.25, 0.35, height * 0.95, 6]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={0.4}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* 主柱体 - 扭曲材质 */}
      <mesh
        ref={meshRef}
        position={[0, height / 2 + 0.1, 0]}
        onClick={onClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <cylinderGeometry args={[0.32, 0.42, height, 8]} />
        <meshPhysicalMaterial
          color={color}
          metalness={0.7}
          roughness={0.2}
          transmission={0.1}
          thickness={0.5}
          emissive={color}
          emissiveIntensity={isSelected ? 0.8 : hovered ? 0.5 : 0.25}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </mesh>

      {/* 顶部能量核心 */}
      <mesh position={[0, height + 0.25, 0]} rotation={[time => time * 0.5, time => time * 0.3, 0]}>
        <icosahedronGeometry args={[0.2, 1]} />
        <meshStandardMaterial
          color={accentColor}
          metalness={0.9}
          roughness={0.1}
          emissive={accentColor}
          emissiveIntensity={isSelected ? 1 : hovered ? 0.6 : 0.4}
          wireframe
        />
      </mesh>

      {/* 协议名称 - 全息文字 */}
      <Billboard>
        <Float speed={1.5} rotationIntensity={0} floatIntensity={0.3}>
          <Text
            position={[0, height + 0.75, 0]}
            fontSize={0.14}
            color={isSelected ? '#ffffff' : hovered ? protocol.color : '#cccccc'}
            anchorX="center"
            anchorY="middle"
            fontWeight="bold"
            outlineWidth={0.02}
            outlineColor="#000"
          >
            {protocol.name.length > 16 ? protocol.name.substring(0, 16) + '...' : protocol.name}
          </Text>
        </Float>
      </Billboard>

      {/* 安全等级标签 */}
      <Billboard>
        <Text
          position={[0, -0.4, 0]}
          fontSize={0.22}
          color={protocol.color}
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
          outlineWidth={0.02}
          outlineColor="#000"
        >
          {protocol.rank}
        </Text>
      </Billboard>

      {/* 粒子效果 - 选中时增强 */}
      {(isSelected || hovered) && (
        <ParticleRing
          position={[0, height / 2 + 0.1, 0]}
          color={protocol.glowColor}
          count={isSelected ? 40 : 20}
          radius={isSelected ? 1.2 : 0.8}
        />
      )}

      {/* 选中特效 */}
      {isSelected && (
        <>
          {/* 主粒子爆发 */}
          <Sparkles
            count={60}
            scale={[2, height + 2, 2]}
            position={[0, height / 2, 0]}
            size={4}
            speed={2}
            color={protocol.glowColor}
          />

          {/* 能量光束 */}
          <mesh position={[0, height / 2, 0]}>
            <cylinderGeometry args={[0.03, 0.08, height + 1, 8]} />
            <meshBasicMaterial
              color={glowColor}
              transparent
              opacity={0.5}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {/* 数据粒子流 */}
          <DataParticles position={[0, 0, 0]} height={height} color={protocol.color} />
        </>
      )}
    </group>
  );
}

// 旋转环动画
function RingAnimation({ position, color, isActive }: {
  position: [number, number, number];
  color: string;
  isActive: boolean;
}) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.z = state.clock.elapsedTime * (isActive ? 2 : 0.5);
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <mesh ref={ref} rotation={[Math.PI / 2, 0, 0]} position={position}>
      <ringGeometry args={[0.5, 0.65, 64]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={isActive ? 0.6 : 0.2}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

// 数据粒子流
function DataParticles({ position, height, color }: {
  position: [number, number, number];
  height: number;
  color: string;
}) {
  const count = 30;
  const points = useMemo(() => {
    return Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 1.5,
      y: Math.random() * (height + 1),
      z: (Math.random() - 0.5) * 1.5,
      speed: 0.02 + Math.random() * 0.03,
      offset: Math.random() * Math.PI * 2,
    }));
  }, [height, count]);

  const ref = useRef<THREE.Points>(null);

  useFrame((state) => {
    if (ref.current) {
      const positions = ref.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < count; i++) {
        const p = points[i];
        p.y += p.speed;
        if (p.y > height + 1) p.y = 0;

        positions[i * 3] = p.x + Math.sin(state.clock.elapsedTime + p.offset) * 0.1;
        positions[i * 3 + 1] = p.y + position[1];
        positions[i * 3 + 2] = p.z + Math.cos(state.clock.elapsedTime + p.offset) * 0.1;
      }
      ref.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]);

  return (
    <points ref={ref}>
      <bufferGeometry {...geometry} />
      <pointsMaterial
        color={color}
        size={0.04}
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// 安全等级平台
function SecurityLevelPlatform({ rank, yPosition }: {
  rank: string;
  yPosition: number;
}) {
  const config = rankConfig[rank as keyof typeof rankConfig];
  const color = new THREE.Color(config.color);
  const glowColor = new THREE.Color(config.glowColor);

  return (
    <group position={[0, yPosition, 0]}>
      {/* 主平台 - 霓虹边框 */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[15, 0.1, 6]} />
        <meshStandardMaterial
          color="#0a0a0f"
          metalness={0.3}
          roughness={0.8}
        />
      </mesh>

      {/* 平台发光边缘 */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[15.1, 0.02, 6.1]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* 侧边安全等级标识 */}
      <Billboard>
        <Float speed={1.5} rotationIntensity={0} floatIntensity={0.1}>
          <group position={[-8.5, 0.5, 0]}>
            {/* 等级字母 */}
            <Text
              position={[0, 0.4, 0]}
              fontSize={0.6}
              color={config.color}
              anchorX="center"
              anchorY="middle"
              fontWeight="bold"
              outlineWidth={0.03}
              outlineColor="#000"
            >
              {rank}
            </Text>

            {/* 安全等级名称 */}
            <Text
              position={[0, -0.3, 0]}
              fontSize={0.15}
              color="#888"
              anchorX="center"
              anchorY="middle"
            >
              {config.securityName}
            </Text>

            {/* 等级描述 */}
            <Text
              position={[0, -0.6, 0]}
              fontSize={0.1}
              color="#666"
              anchorX="center"
              anchorY="middle"
              maxWidth={2}
            >
              {config.description}
            </Text>
          </group>
        </Float>
      </Billboard>

      {/* 网格线效果 */}
      <GridLines position={[0, 0.01, 0]} color={config.color} />
    </group>
  );
}

// 平台网格线
function GridLines({ position, color }: { position: [number, number, number]; color: string }) {
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (ref.current) {
      const material = ref.current.children[0]?.material as THREE.LineBasicMaterial;
      if (material) {
        material.opacity = 0.15 + Math.sin(state.clock.elapsedTime * 2) * 0.05;
      }
    }
  });

  return (
    <group ref={ref} position={position}>
      {/* 简化网格 */}
      {[-6, -3, 0, 3, 6].map((z, i) => (
        <line key={i}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={2}
              array={new Float32Array([-7, 0, z, 7, 0, z])}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial color={color} transparent opacity={0.1} blending={THREE.AdditiveBlending} />
        </line>
      ))}
    </group>
  );
}

// 3D 场景
function Scene({ onProtocolSelect, selectedProtocol }: {
  onProtocolSelect: (protocol: ProtocolData | null) => void;
  selectedProtocol: ProtocolData | null;
}) {
  // 按段位分组协议
  const protocolsByRank = useMemo(() => {
    const grouped: Record<string, ProtocolData[]> = {};
    rankOrder.forEach(rank => {
      grouped[rank] = protocols.filter(p => p.rank === rank);
    });
    return grouped;
  }, []);

  // 计算每个协议的位置
  const protocolPositions = useMemo(() => {
    const positions: Record<string, [number, number, number]> = {};
    let yOffset = 0;

    rankOrder.forEach((rank) => {
      const rankProtocols = protocolsByRank[rank];
      const count = rankProtocols.length;
      const spacing = 3;
      const startX = -((count - 1) * spacing) / 2;

      rankProtocols.forEach((protocol, index) => {
        positions[protocol.id] = [
          startX + index * spacing,
          yOffset,
          0
        ];
      });

      yOffset += 3.5;
    });

    return positions;
  }, [protocolsByRank]);

  const handleProtocolClick = useCallback((protocol: ProtocolData) => {
    onProtocolSelect(selectedProtocol?.id === protocol.id ? null : protocol);
  }, [onProtocolSelect, selectedProtocol]);

  return (
    <>
      {/* 环境光 */}
      <ambientLight intensity={0.4} />

      {/* 主光源 - 青色调 */}
      <directionalLight
        position={[20, 20, 15]}
        intensity={1}
        castShadow
        color="#00f0ff"
      />

      {/* 辅助光源 - 紫色调 */}
      <pointLight position={[-15, 15, 10]} intensity={0.6} color="#ff00ff" />
      <pointLight position={[15, 8, -10]} intensity={0.4} color="#7b61ff" />

      {/* 底部氛围光 */}
      <pointLight position={[0, -5, 0]} intensity={0.3} color="#00f0ff" />

      {/* 背景星空 */}
      <Stars
        radius={150}
        depth={80}
        count={3000}
        factor={5}
        saturation={0.8}
        fade
        speed={0.5}
      />

      {/* 星云效果 */}
      <NebulaEffect />

      {/* 安全等级平台和协议柱体 */}
      {rankOrder.map((rank, idx) => {
        const yPosition = idx * 3.5;
        const rankProtocols = protocolsByRank[rank];

        return (
          <group key={rank}>
            <SecurityLevelPlatform
              rank={rank}
              yPosition={yPosition}
            />
            {rankProtocols.map(protocol => (
              <EnergyPillar
                key={protocol.id}
                protocol={protocol}
                position={protocolPositions[protocol.id]}
                isSelected={selectedProtocol?.id === protocol.id}
                onClick={() => handleProtocolClick(protocol)}
              />
            ))}
          </group>
        );
      })}

      {/* 全局环境粒子 */}
      <Sparkles
        count={150}
        scale={[30, 25, 20]}
        position={[0, 8, 0]}
        size={2}
        speed={0.4}
        color="#00f0ff"
      />

      {/* 控制器 */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={10}
        maxDistance={40}
        maxPolarAngle={Math.PI / 2.2}
        target={[0, 8, 0]}
        dampingFactor={0.05}
        rotateSpeed={0.4}
        zoomSpeed={0.8}
      />
    </>
  );
}

// 星云效果
function NebulaEffect() {
  const ref = useRef<THREE.Points>(null);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.02;
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.05;
    }
  });

  const particles = useMemo(() => {
    const count = 500;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 80;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 60 + 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 60 - 30;

      // 青紫色星云
      const color = new THREE.Color();
      if (Math.random() > 0.5) {
        color.setHSL(0.5 + Math.random() * 0.1, 0.8, 0.5);
      } else {
        color.setHSL(0.8 + Math.random() * 0.1, 0.8, 0.5);
      }
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    return { positions, colors };
  }, []);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(particles.positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(particles.colors, 3));
    return geo;
  }, [particles]);

  return (
    <points ref={ref}>
      <primitive object={geometry} attach="geometry" />
      <pointsMaterial
        size={0.15}
        vertexColors
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// 主组件
export default function ProtocolLadder({ onProtocolSelect, selectedProtocol }: ProtocolLadderProps) {
  return (
    <div className="w-full h-full">
      <Canvas
        shadows
        camera={{ position: [18, 12, 18], fov: 45 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          <Scene onProtocolSelect={onProtocolSelect} selectedProtocol={selectedProtocol} />
        </Suspense>
      </Canvas>
    </div>
  );
}
