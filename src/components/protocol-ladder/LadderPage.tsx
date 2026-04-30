'use client';

import { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ProtocolLadder from './ProtocolLadder';
import DetailPanel from './DetailPanel';
import { ProtocolData, rankConfig, rankOrder, GITHUB_REPO } from '@/lib/protocol-data';

// GitHub图标组件
function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
    </svg>
  );
}

// 信息图标
function InfoIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

// 鼠标图标
function MouseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
    </svg>
  );
}

// 旋转图标
function RotateIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  );
}

// 缩放图标
function ZoomIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
    </svg>
  );
}

// 等级图例组件
function RankLegend() {
  return (
    <motion.div
      initial={{ x: -50, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.3 }}
      className="glass-card rounded-xl p-5 w-64"
    >
      <h3 className="text-sm font-semibold text-[#e0e0ff] mb-4 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-[#00f0ff] animate-pulse" />
        安全等级
      </h3>
      <div className="space-y-3">
        {rankOrder.slice().reverse().map((rank, index) => {
          const config = rankConfig[rank as keyof typeof rankConfig];
          return (
            <motion.div
              key={rank}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              className="flex items-center gap-3 group cursor-pointer hover:opacity-80 transition-opacity"
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm transition-all group-hover:scale-110"
                style={{
                  backgroundColor: `${config.color}20`,
                  color: config.color,
                  boxShadow: `0 0 10px ${config.color}40`,
                  border: `1px solid ${config.color}60`
                }}
              >
                {rank}
              </div>
              <div className="flex-1">
                <div
                  className="text-sm font-medium"
                  style={{ color: config.color }}
                >
                  {config.securityName}
                </div>
                <div className="text-xs text-[#8080a0]">
                  {config.description}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

// 统计面板组件
function StatsPanel({ selectedProtocol }: { selectedProtocol: ProtocolData | null }) {
  const stats = [
    { label: '协议总数', value: '10', color: '#00f0ff' },
    { label: '终极安全', value: '2', color: '#00f0ff' },
    { label: '高度安全', value: '2', color: '#ff00ff' },
    { label: '极度危险', value: '2', color: '#ff4444' }
  ];

  if (selectedProtocol) return null;

  return (
    <motion.div
      initial={{ x: 50, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className="glass-card rounded-xl p-5 w-56"
    >
      <h3 className="text-sm font-semibold text-[#e0e0ff] mb-4 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-[#ff00ff] animate-pulse" />
        协议统计
      </h3>
      <div className="space-y-3">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5 + index * 0.1 }}
            className="flex justify-between items-center"
          >
            <span className="text-sm text-[#8080a0]">{stat.label}</span>
            <span
              className="text-lg font-bold"
              style={{ color: stat.color }}
            >
              {stat.value}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// 操作指南组件
function GuidePanel() {
  const guides = [
    { icon: MouseIcon, text: '点击柱体查看详情', color: '#00f0ff' },
    { icon: RotateIcon, text: '拖拽旋转视角', color: '#ff00ff' },
    { icon: ZoomIcon, text: '滚轮缩放场景', color: '#7b61ff' }
  ];

  return (
    <motion.div
      initial={{ y: 30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.5 }}
      className="glass-card rounded-xl p-4"
    >
      <div className="flex items-center gap-6">
        {guides.map((guide, index) => (
          <motion.div
            key={guide.text}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 + index * 0.1 }}
            className="flex items-center gap-2"
          >
            <guide.icon className="w-4 h-4" style={{ color: guide.color }} />
            <span className="text-xs text-[#8080a0]">{guide.text}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// 标题栏组件
function Header() {
  return (
    <motion.div
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className="glass-strong fixed top-0 left-0 right-0 z-20 px-6 py-4"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* 左侧标题 */}
        <div className="flex items-center gap-4">
          {/* Logo */}
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="relative w-10 h-10"
          >
            <div className="absolute inset-0 rounded-lg border-2 border-[#00f0ff] opacity-50" />
            <div className="absolute inset-1 rounded border border-[#ff00ff] opacity-30" />
            <div className="absolute inset-0 flex items-center justify-center text-lg font-bold text-[#00f0ff]">
              S
            </div>
          </motion.div>

          <div>
            <h1 className="text-xl font-bold">
              <span className="bg-gradient-to-r from-[#00f0ff] via-[#7b61ff] to-[#ff00ff] bg-clip-text text-transparent">
                代理协议安全天梯图
              </span>
            </h1>
            <p className="text-xs text-[#8080a0] flex items-center gap-2">
              <span className="inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                Protocol Security Visualization
              </span>
            </p>
          </div>
        </div>

        {/* 右侧操作区 */}
        <div className="flex items-center gap-4">
          {/* 信息提示 */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00f0ff]/10 border border-[#00f0ff]/30"
          >
            <InfoIcon className="w-4 h-4 text-[#00f0ff]" />
            <span className="text-xs text-[#00f0ff]">点击柱体查看详情</span>
          </motion.div>

          {/* GitHub 链接 */}
          <motion.a
            href={GITHUB_REPO}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#00f0ff]/20 to-[#ff00ff]/20 text-white rounded-xl border border-[#00f0ff]/50 hover:border-[#00f0ff] transition-all text-sm font-medium group"
          >
            <GitHubIcon className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            <span className="hidden sm:inline">View on GitHub</span>
            <span className="sm:hidden">GitHub</span>
          </motion.a>
        </div>
      </div>
    </motion.div>
  );
}

// 主组件
export default function LadderPage() {
  const [selectedProtocol, setSelectedProtocol] = useState<ProtocolData | null>(null);

  const handleProtocolSelect = useCallback((protocol: ProtocolData | null) => {
    setSelectedProtocol(protocol);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedProtocol(null);
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#0a0a0f]">
      {/* 背景网格 */}
      <div className="absolute inset-0 holo-grid opacity-30" />

      {/* 背景光效 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-40 -top-40 w-96 h-96 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(0, 240, 255, 0.15) 0%, transparent 70%)'
          }}
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -right-40 top-1/3 w-80 h-80 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(255, 0, 255, 0.12) 0%, transparent 70%)'
          }}
        />
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.2, 0.35, 0.2]
          }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-1/3 -bottom-20 w-72 h-72 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(123, 97, 255, 0.1) 0%, transparent 70%)'
          }}
        />
      </div>

      {/* 标题栏 */}
      <Header />

      {/* 左侧边栏 - 等级图例 */}
      <div className="absolute bottom-6 left-6 z-10">
        <RankLegend />
      </div>

      {/* 右侧边栏 - 统计面板 */}
      <div className="absolute bottom-6 right-6 z-10">
        <StatsPanel selectedProtocol={selectedProtocol} />
      </div>

      {/* 底部 - 操作指南 */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10">
        <GuidePanel />
      </div>

      {/* 3D 天梯 */}
      <div className="w-full h-full pt-20">
        <ProtocolLadder
          onProtocolSelect={handleProtocolSelect}
          selectedProtocol={selectedProtocol}
        />
      </div>

      {/* 详情面板 */}
      <AnimatePresence>
        {selectedProtocol && (
          <DetailPanel
            protocol={selectedProtocol}
            onClose={handleCloseDetail}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
