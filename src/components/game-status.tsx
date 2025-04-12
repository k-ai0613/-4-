'use client';

import { useState, useEffect } from 'react';
import { PlayerType, GameMode } from '@/types';
import { cn } from '@/lib/utils';

export interface GameStatusProps {
  currentPlayer: PlayerType;
  winner: PlayerType | 'draw' | null;
  isGameOver?: boolean;
  gameMode?: GameMode;
  isWaiting?: boolean;
  onReset?: () => void;
}

export function GameStatus({ 
  currentPlayer, 
  winner, 
  isGameOver = false,
  gameMode = 'pvp',
  isWaiting = false,
  onReset
}: GameStatusProps) {
  // 勝者のテキストを取得
  const getWinnerText = () => {
    if (winner === 'black') {
      return '黒の勝利！🏆';
    } else if (winner === 'white') {
      return '白の勝利！🏆';
    } else if (winner === 'draw') {
      return '引き分け！';
    }
    return '';
  };
  
  // 現在のプレイヤーテキストを取得
  const getCurrentPlayerText = () => {
    if (gameMode === 'pvp') {
      return `${currentPlayer === 'black' ? '黒' : '白'}の番です`;
    } else if (gameMode === 'pve') {
      return currentPlayer === 'black' ? 'あなたの番です' : 'AIの思考中...';
    } else if (gameMode === 'online') {
      return `${currentPlayer === 'black' ? '黒' : '白'}の番です`;
    }
    return '';
  };
  
  // プレイヤーの色に基づいたスタイルを取得
  const getPlayerColor = (player: PlayerType | 'draw' | null) => {
    if (player === 'black') {
      return 'from-gray-900 to-gray-800 text-white';
    } else if (player === 'white') {
      return 'from-gray-100 to-white text-black';
    } else if (player === 'draw') {
      return 'from-blue-500 to-blue-700 text-white';
    }
    return '';
  };
  
  // 勝利時の紙吹雪エフェクト用の状態
  const [showConfetti, setShowConfetti] = useState(false);
  
  // 勝利時に紙吹雪エフェクトを表示
  useEffect(() => {
    if (isGameOver && winner && winner !== 'draw') {
      setShowConfetti(true);
      const timer = setTimeout(() => {
        setShowConfetti(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isGameOver, winner]);

  return (
    <div className="w-full max-w-md mx-auto text-center py-4">
      {isGameOver ? (
        <div className="mb-6 relative">
          {showConfetti && (
            <div className="absolute inset-0 -z-10 overflow-hidden">
              <div className="confetti-container"></div>
            </div>
          )}
          <div className={cn(
            "inline-block px-6 py-3 rounded-full bg-gradient-to-r shadow-lg transform transition-all duration-300",
            getPlayerColor(winner),
            showConfetti && "scale-110"
          )}>
            <h2 className={cn(
              "text-2xl font-extrabold",
              winner === 'white' ? 'text-gray-900' : 'text-white'
            )}>
              {getWinnerText()}
            </h2>
          </div>
          <p className="text-gray-400 mt-4 bg-gray-800/50 p-3 rounded-lg">
            ゲームが終了しました。リセットするには設定から「ゲームをリセット」を押してください。
          </p>
        </div>
      ) : (
        <div className="mb-6">
          <div className="relative">
            <div className={cn(
              "px-6 py-3 rounded-full bg-gradient-to-r shadow-lg inline-block",
              getPlayerColor(currentPlayer)
            )}>
              <h2 className={cn(
                "text-xl font-bold",
                currentPlayer === 'white' ? 'text-gray-900' : 'text-white'
              )}>
                {getCurrentPlayerText()}
              </h2>
            </div>
            {isWaiting && (
              <div className="absolute -right-2 -top-2">
                <div className="animate-ping w-3 h-3 bg-yellow-400 rounded-full"></div>
              </div>
            )}
          </div>
          
          {gameMode === 'pvp' && (
            <p className="text-gray-400 mt-3 bg-gray-800/50 p-2 rounded-lg text-sm">
              交互に駒を配置し、4つ並べると勝利です
            </p>
          )}
        </div>
      )}
    </div>
  );
} 