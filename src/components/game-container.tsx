'use client';

import { useEffect, useState } from 'react';
import { GameBoard } from './game-board';
import { GameSettings } from './game-settings';
import { GameStatus } from './game-status';
import { useGameStore } from '@/lib/game/store';
import { resumeAudioContext } from '@/lib/audio';

export function GameContainer() {
  const {
    board, 
    currentPlayer, 
    winner, 
    isGameOver,
    blockRotations,
    maxRotations,
    settings,
    lastMove,
    lastRotation,
    placeDisc,
    resetGame,
    updateSettings
  } = useGameStore();
  
  // 通知メッセージ
  const [notification, setNotification] = useState<string | null>(null);
  
  // 通知の自動クリア
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [notification]);
  
  // 駒の配置ハンドラ
  const handlePlaceDisc = (move: { row: number; col: number }) => {
    // ローカルゲームの場合は直接駒を配置
    placeDisc(move);
  };
  
  // 設定更新ハンドラ
  const handleUpdateSettings = (newSettings: Partial<typeof settings>) => {
    // ゲーム状態変更後の設定変更時に効果音を有効にした場合、AudioContextを再開
    if (newSettings.soundEnabled && !settings.soundEnabled) {
      resumeAudioContext();
    }
    
    updateSettings(newSettings);
  };
  
  // ゲームリセットハンドラ
  const handleResetGame = () => {
    resetGame();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-extrabold text-center mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600">回転コネクトフォー</h1>
        
        {notification && (
          <div className={`w-full max-w-md mx-auto mb-6 p-3 rounded-lg border shadow-lg backdrop-blur-sm animate-pulse bg-blue-900/60 text-blue-100 border-blue-700`}>
            {notification}
          </div>
        )}
        
        <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-gray-800/70 rounded-2xl p-6 shadow-xl border border-gray-700">
              <GameStatus 
                currentPlayer={currentPlayer}
                winner={winner}
                isGameOver={isGameOver}
                gameMode={settings.gameMode}
              />
              
              <div className="my-6 flex justify-center">
                <GameBoard
                  board={board}
                  currentPlayer={currentPlayer}
                  isGameOver={isGameOver}
                  blockRotations={blockRotations}
                  maxRotations={maxRotations}
                  onPlaceDisc={handlePlaceDisc}
                  lastMove={lastMove}
                  lastRotation={lastRotation}
                />
              </div>
            </div>
          </div>
          
          <div className="lg:col-span-1">
            <div className="bg-gray-800/70 rounded-2xl p-6 shadow-xl border border-gray-700 h-full">
              {/* GameSettings 側でタイトル表示するためコメントアウト */}
              {/* <h2 className="text-xl font-bold mb-4 text-blue-300">ゲーム設定</h2> */}
              <GameSettings
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                onReset={handleResetGame}
              />
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
} 