'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ProtocolData, rankConfig } from '@/lib/protocol-data';

interface DetailPanelProps {
  protocol: ProtocolData | null;
  onClose: () => void;
}

// 星级渲染
function StarRating({ stars, color }: { stars: number; color: string }) {
  const fullStars = Math.floor(stars);
  const hasHalf = stars % 1 >= 0.5;

  return (
    <div className="flex gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, scale: 0, rotate: -180 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ delay: i * 0.08, type: 'spring' }}
          className="text-2xl"
          style={{
            color: i < fullStars || (i === fullStars && hasHalf) ? color : '#2a2a3a',
            textShadow: i < fullStars || (i === fullStars && hasHalf) ? `0 0 10px ${color}` : 'none'
          }}
        >
          {i < fullStars ? '★' : i === fullStars && hasHalf ? '★' : '☆'}
        </motion.span>
      ))}
    </div>
  );
}

// 全息雷达图
function RadarChart({ protocol }: { protocol: ProtocolData }) {
  // 根据加密机制计算加密强度
  const getEncryptionStrength = (encryption: string): number => {
    if (encryption.includes('TLS 1.3')) return 5;
    if (encryption.includes('TLS')) return 4;
    if (encryption.includes('AEAD') || encryption.includes('ChaCha20') || encryption.includes('AES')) return 3;
    if (encryption.includes('弱')) return 1;
    if (encryption === '无') return 0;
    return 3;
  };

  const data = [
    { label: '加密', value: getEncryptionStrength(protocol.encryption), max: 5 },
    { label: '伪装', value: protocol.disguise, max: 5 },
    { label: '抗DPI', value: protocol.antiDPI, max: 5 },
    { label: '抗探测', value: protocol.antiProbe, max: 5 },
    { label: '速度', value: protocol.speed, max: 5 },
  ];

  const size = 200;
  const center = size / 2;
  const radius = 70;
  const angleStep = (2 * Math.PI) / data.length;

  const getPolygonPoints = (values: number[]) => {
    return values
      .map((v, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const r = (v / 5) * radius;
        return `${center + r * Math.cos(angle)},${center + r * Math.sin(angle)}`;
      })
      .join(' ');
  };

  const gridLevels = [1, 2, 3, 4, 5];

  return (
    <svg width={size} height={size} className="mx-auto">
      <defs>
        <linearGradient id={`radar-gradient-${protocol.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={protocol.color} stopOpacity="0.5" />
          <stop offset="100%" stopColor={protocol.glowColor} stopOpacity="0.2" />
        </linearGradient>
        <filter id={`radar-glow-${protocol.id}`}>
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* 背景网格 - 霓虹风格 */}
      {gridLevels.map((level, i) => (
        <motion.polygon
          key={i}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 0.3, scale: 1 }}
          transition={{ delay: i * 0.1 }}
          points={getPolygonPoints(Array(data.length).fill(level))}
          fill="none"
          stroke={protocol.color}
          strokeWidth="1"
          opacity={0.2 + level * 0.05}
        />
      ))}

      {/* 轴线 - 发光 */}
      {data.map((_, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const endX = center + radius * Math.cos(angle);
        const endY = center + radius * Math.sin(angle);
        return (
          <motion.line
            key={i}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.3 + i * 0.05 }}
            x1={center}
            y1={center}
            x2={endX}
            y2={endY}
            stroke={protocol.color}
            strokeWidth="1"
            opacity={0.3}
          />
        );
      })}

      {/* 数据区域 - 脉冲动画 */}
      <motion.polygon
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        points={getPolygonPoints(data.map(d => d.value))}
        fill={`url(#radar-gradient-${protocol.id})`}
        stroke={protocol.color}
        strokeWidth="2"
        filter={`url(#radar-glow-${protocol.id})`}
        style={{
          filter: `drop-shadow(0 0 8px ${protocol.color})`
        }}
      />

      {/* 数据点 - 闪烁效果 */}
      {data.map((d, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const r = (d.value / 5) * radius;
        const x = center + r * Math.cos(angle);
        const y = center + r * Math.sin(angle);
        return (
          <motion.g key={i}>
            <motion.circle
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: [1, 1.3, 1] }}
              transition={{
                opacity: { delay: 0.5 + i * 0.1 },
                scale: { delay: 0.5 + i * 0.1, repeat: Infinity, duration: 2 }
              }}
              cx={x}
              cy={y}
              r="4"
              fill={protocol.color}
              stroke="#000"
              strokeWidth="2"
              style={{
                filter: `drop-shadow(0 0 6px ${protocol.color})`
              }}
            />
          </motion.g>
        );
      })}

      {/* 标签 - 发光文字 */}
      {data.map((d, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const labelRadius = radius + 22;
        const x = center + labelRadius * Math.cos(angle);
        const y = center + labelRadius * Math.sin(angle);
        return (
          <motion.text
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 + i * 0.1 }}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-[10px] fill-[#e0e0ff] font-medium"
            style={{
              textShadow: `0 0 5px ${protocol.color}`
            }}
          >
            {d.label}
          </motion.text>
        );
      })}
    </svg>
  );
}

// 属性条
function StatBar({ label, value, color, delay }: { label: string; value: number; color: string; delay: number }) {
  const getLabelColor = (label: string) => {
    if (label.includes('伪装')) return '流量伪装';
    if (label.includes('DPI')) return '抗 DPI';
    if (label.includes('探测')) return '抗主动探测';
    return '速度稳定性';
  };

  return (
    <motion.div
      initial={{ x: 30, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay }}
      className="flex items-center gap-3"
    >
      <span className="w-24 text-sm text-[#8080a0] font-medium">{label}</span>
      <div className="flex-1 h-2 bg-[#1a1a2a] rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(value / 5) * 100}%` }}
          transition={{ duration: 0.8, delay: delay + 0.1, ease: 'easeOut' }}
          className="h-full rounded-full relative"
          style={{
            background: `linear-gradient(90deg, ${color}60, ${color})`,
            boxShadow: `0 0 10px ${color}`
          }}
        >
          {/* 流动光效 */}
          <motion.div
            animate={{ x: ['-100%', '100%'] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)'
            }}
          />
        </motion.div>
      </div>
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: delay + 0.1 + i * 0.05 }}
            className="w-1.5 h-4 rounded-sm"
            style={{
              backgroundColor: i < value ? color : '#2a2a3a',
              boxShadow: i < value ? `0 0 5px ${color}` : 'none'
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}

// 关闭图标
function CloseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

// 警告图标
function WarningIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  );
}

// 加密图标
function LockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  );
}

export default function DetailPanel({ protocol, onClose }: DetailPanelProps) {
  if (!protocol) return null;

  const rankConf = rankConfig[protocol.rank as keyof typeof rankConfig];
  const isDangerous = protocol.rank === 'D';

  return (
    <motion.div
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      className="fixed right-0 top-0 h-full w-[460px] bg-[#0a0a0f]/95 backdrop-blur-xl z-50 overflow-y-auto"
      style={{
        borderLeft: `2px solid ${protocol.color}`,
        boxShadow: `-10px 0 40px ${protocol.color}30`
      }}
    >
      {/* 扫描线效果 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ top: ['0%', '100%'] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          className="absolute left-0 right-0 h-px"
          style={{
            background: `linear-gradient(90deg, transparent, ${protocol.color}, transparent)`,
            opacity: 0.5
          }}
        />
      </div>

      {/* 头部区域 */}
      <div
        className="relative px-6 py-8 overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${rankConf.bgColor} 0%, transparent 100%)`
        }}
      >
        {/* 装饰光效 */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute -right-20 -top-20 w-60 h-60 rounded-full"
          style={{ backgroundColor: `${protocol.color}20` }}
        />

        <div className="relative z-10">
          {/* 安全等级标签 */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold mb-4"
            style={{
              backgroundColor: `${protocol.color}20`,
              color: protocol.color,
              border: `1px solid ${protocol.color}60`,
              boxShadow: `0 0 20px ${protocol.color}40`
            }}
          >
            <span>{protocol.rank}</span>
            <span className="opacity-60">|</span>
            <span>{rankConf.securityName}</span>
          </motion.div>

          {/* 协议名称 */}
          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="text-3xl font-bold text-white mb-2"
            style={{ textShadow: `0 0 20px ${protocol.color}60` }}
          >
            {protocol.name}
          </motion.h2>

          {/* 一句话总结 */}
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-sm"
            style={{ color: protocol.color }}
          >
            {protocol.summary}
          </motion.p>
        </div>

        {/* 关闭按钮 */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          onClick={onClose}
          whileHover={{ scale: 1.1, rotate: 90 }}
          whileTap={{ scale: 0.9 }}
          className="absolute top-4 right-4 p-2 rounded-full transition-colors z-20"
          style={{
            backgroundColor: `${protocol.color}20`,
            color: protocol.color
          }}
        >
          <CloseIcon className="w-5 h-5" />
        </motion.button>
      </div>

      {/* 内容区 */}
      <div className="px-6 py-6 space-y-5">
        {/* 危险警告 - D级显示 */}
        {isDangerous && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="rounded-xl p-4 border border-[#ff4444] bg-[#ff4444]/10"
          >
            <div className="flex items-center gap-3">
              <WarningIcon className="w-6 h-6 text-[#ff4444]" />
              <div>
                <h3 className="text-sm font-bold text-[#ff4444]">严重安全警告</h3>
                <p className="text-xs text-[#ff6666]">该协议不提供加密保护，严禁在公网使用</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* 推荐度 */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-card rounded-xl p-5"
        >
          <h3 className="text-sm font-medium text-[#8080a0] mb-4 flex items-center gap-2">
            <span className="w-1 h-1 rounded-full bg-[#00f0ff]" />
            推荐指数
          </h3>
          <div className="flex items-center gap-4">
            <StarRating stars={protocol.stars} color={protocol.color} />
            <span
              className="text-3xl font-bold"
              style={{
                color: protocol.color,
                textShadow: `0 0 15px ${protocol.color}`
              }}
            >
              {protocol.stars.toFixed(1)}
            </span>
          </div>
        </motion.div>

        {/* 加密机制 */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="glass-card rounded-xl p-5"
        >
          <h3 className="text-sm font-medium text-[#8080a0] mb-3 flex items-center gap-2">
            <LockIcon className="w-4 h-4" />
            加密机制
          </h3>
          <p className="text-base font-semibold text-white">{protocol.encryption}</p>
        </motion.div>

        {/* 能力雷达 */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="glass-card rounded-xl p-5"
        >
          <h3 className="text-sm font-medium text-[#8080a0] mb-4 flex items-center gap-2">
            <span className="w-1 h-1 rounded-full bg-[#ff00ff]" />
            能力雷达
          </h3>
          <RadarChart protocol={protocol} />
        </motion.div>

        {/* 详细属性 */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="glass-card rounded-xl p-5 space-y-4"
        >
          <h3 className="text-sm font-medium text-[#8080a0] mb-2 flex items-center gap-2">
            <span className="w-1 h-1 rounded-full bg-[#7b61ff]" />
            详细属性
          </h3>
          <StatBar label="流量伪装" value={protocol.disguise} color={protocol.color} delay={0.5} />
          <StatBar label="抗 DPI" value={protocol.antiDPI} color={protocol.color} delay={0.55} />
          <StatBar label="抗主动探测" value={protocol.antiProbe} color={protocol.color} delay={0.6} />
          <StatBar label="速度稳定性" value={protocol.speed} color={protocol.color} delay={0.65} />
        </motion.div>

        {/* 详细说明 */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="rounded-xl p-5 border"
          style={{
            backgroundColor: `${protocol.color}10`,
            borderColor: `${protocol.color}30`
          }}
        >
          <h3
            className="text-sm font-semibold mb-3 flex items-center gap-2"
            style={{ color: protocol.color }}
          >
            <span className="w-4 h-4 rounded-full flex items-center justify-center text-xs"
              style={{
                backgroundColor: `${protocol.color}30`,
                color: protocol.color
              }}
            >
              i
            </span>
            详细说明
          </h3>
          <p className="text-sm text-[#c0c0d0] leading-relaxed">
            {protocol.note}
          </p>
        </motion.div>
      </div>

      {/* 底部按钮 */}
      <div className="sticky bottom-0 bg-[#0a0a0f]/90 backdrop-blur-sm px-6 py-4 border-t border-[#1a1a2a]">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onClose}
          className="w-full py-3.5 rounded-xl text-white font-semibold transition-all"
          style={{
            background: `linear-gradient(135deg, ${protocol.color}60, ${protocol.color})`,
            boxShadow: `0 4px 20px ${protocol.color}40`
          }}
        >
          关闭详情
        </motion.button>
      </div>
    </motion.div>
  );
}
