import { GameContainer } from '@/components/game-container';
import Link from 'next/link';

export default function Home() {
  return (
    <main>
      <GameContainer />
      
      {/* 開発環境でのみ表示 */}
      {process.env.NODE_ENV === 'development' && (
        <div className="mt-8 max-w-md mx-auto p-4 bg-blue-50 rounded-lg">
          <Link href="/sound-debugger-page" className="text-blue-600 hover:underline">
            サウンドデバッガーを開く
          </Link>
        </div>
      )}
    </main>
  );
}
