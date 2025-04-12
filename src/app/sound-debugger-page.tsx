'use client';

import dynamic from 'next/dynamic';

// SoundDebuggerをクライアントサイドのみでレンダリングするために動的インポート
const SoundDebugger = dynamic(() => import('@/components/sound-debugger'), {
  ssr: false,
});

export default function SoundDebuggerPage() {
  return (
    <div className="mt-8 max-w-md mx-auto">
      <SoundDebugger />
    </div>
  );
} 