'use client';

import dynamic from 'next/dynamic';

// 动态导入以避免 SSR 问题（Three.js 需要浏览器环境）
const LadderPage = dynamic(
  () => import('@/components/protocol-ladder/LadderPage'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-screen flex items-center justify-center bg-[#0a0a0f]">
        <div className="text-center">
          {/* 赛博朋克风格加载动画 */}
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 border-2 border-[#00f0ff]/30 rounded-full animate-ping" />
            <div className="absolute inset-2 border-2 border-[#ff00ff]/50 rounded-full animate-pulse" />
            <div className="absolute inset-4 border-t-2 border-r-2 border-[#00f0ff] rounded-full animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[#00f0ff] text-xs font-bold">LOADING</span>
            </div>
          </div>
          <p className="text-[#8080a0] text-sm animate-pulse">初始化安全协议可视化...</p>
        </div>
      </div>
    )
  }
);

export default function Home() {
  return <LadderPage />;
}
