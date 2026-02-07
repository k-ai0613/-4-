'use client';

import { useState } from 'react';
import type { GameSettings } from '@/types';
import { GameMode, AIDifficulty } from '@/types';
import { CustomSoundSelector } from './custom-sound-selector';
import { useUiStore } from '@/store/ui-store';
import { HowToPlayModal } from './how-to-play-modal';

interface GameSettingsProps {
  settings: GameSettings;
  onUpdateSettings: (settings: Partial<GameSettings>) => void;
  onReset: () => void;
  disabled?: boolean;
}

export function GameSettings({ 
  settings, 
  onUpdateSettings, 
  onReset,
  disabled = false 
}: GameSettingsProps) {
  const [showCustomSoundSelector, setShowCustomSoundSelector] = useState(false);

  const handleGameModeChange = (gameMode: GameMode) => {
    onUpdateSettings({ gameMode });
  };

  const handleAIDifficultyChange = (aiDifficulty: AIDifficulty) => {
    onUpdateSettings({ aiDifficulty });
  };

  const handleSoundEnabledChange = (soundEnabled: boolean) => {
    onUpdateSettings({ soundEnabled });
  };
  
  const handleCustomSoundSelectorOpen = () => {
    setShowCustomSoundSelector(true);
  };
  
  const handleCustomSoundSelectorClose = () => {
    setShowCustomSoundSelector(false);
  };

  // この変数は現在使われていないのでコメントアウトまたは削除
  // const gameModeOptions = [
  //   { value: 'ai', label: 'シングルプレイ' },
  //   { value: 'pvp', label: '2人プレイ' }, 
  // ];

  return (
    <div className="bg-gray-800/70 rounded-2xl p-4 shadow-xl border border-gray-700 h-full text-white flex flex-col">
      <h2 className="text-lg font-bold mb-4 text-blue-300 border-b border-gray-700 pb-2">ゲーム設定</h2>
      
      <div className="flex-grow overflow-y-auto pr-2 space-y-4">
        <div>
          <h4 className="font-bold mb-2 text-blue-200 text-sm">ゲームモード</h4>
          <div className="grid grid-cols-2 gap-2">
            <button
              className={`py-1.5 px-2 rounded-md transition-all duration-200 text-xs ${
                settings.gameMode === 'pvp'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
              } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
              onClick={() => handleGameModeChange('pvp')}
              disabled={disabled}
            >
              2人プレイ
            </button>
            <button
              className={`py-1.5 px-2 rounded-md transition-all duration-200 text-xs ${
                settings.gameMode === 'ai'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
              } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
              onClick={() => handleGameModeChange('ai')}
              disabled={disabled}
            >
              AI対戦
            </button>
          </div>
        </div>
      
        {settings.gameMode === 'ai' && (
          <div>
            <h4 className="font-bold mb-2 text-blue-200 text-sm">AI難易度</h4>
            <div className="grid grid-cols-2 gap-2">
              <button
                className={`py-1.5 px-2 rounded-md transition-all duration-200 text-xs ${
                  settings.aiDifficulty === 'easy'
                    ? 'bg-green-600 text-white shadow-md'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                onClick={() => handleAIDifficultyChange('easy')}
                disabled={disabled}
              >
                かんたん
              </button>
              <button
                className={`py-1.5 px-2 rounded-md transition-all duration-200 text-xs ${
                  settings.aiDifficulty === 'medium'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                onClick={() => handleAIDifficultyChange('medium')}
                disabled={disabled}
              >
                ふつう
              </button>
              <button
                className={`py-1.5 px-2 rounded-md transition-all duration-200 text-xs ${
                  settings.aiDifficulty === 'hard'
                    ? 'bg-yellow-600 text-white shadow-md'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                onClick={() => handleAIDifficultyChange('hard')}
                disabled={disabled}
              >
                むずかしい
              </button>
              <button
                className={`py-1.5 px-2 rounded-md transition-all duration-200 text-xs ${
                  settings.aiDifficulty === 'expert'
                    ? 'bg-orange-600 text-white shadow-md'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                onClick={() => handleAIDifficultyChange('expert')}
                disabled={disabled}
              >
                じょうきゅう
              </button>
              <button
                className={`py-1.5 px-2 col-span-2 rounded-md transition-all duration-200 text-xs ${
                  settings.aiDifficulty === 'master'
                    ? 'bg-red-600 text-white shadow-md'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                onClick={() => handleAIDifficultyChange('master')}
                disabled={disabled}
              >
                さいきょう
              </button>
            </div>
          </div>
        )}

        <div>
          <h4 className="font-bold mb-2 text-blue-200 text-sm">効果音</h4>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between bg-gray-700 p-2 rounded-lg">
              <label htmlFor="sound-toggle" className="text-gray-300 text-sm">効果音を有効にする</label>
              <button
                className={`w-10 h-5 rounded-full relative ${
                  settings.soundEnabled ? 'bg-green-500' : 'bg-gray-600'
                } transition-colors duration-300 ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                onClick={() => handleSoundEnabledChange(!settings.soundEnabled)}
                disabled={disabled}
                data-pressed={settings.soundEnabled.toString()}
                aria-label={settings.soundEnabled ? '効果音を無効にする' : '効果音を有効にする'}
                id="sound-toggle"
              >
                <span
                  className={`block w-4 h-4 rounded-full bg-white absolute top-0.5 transition-transform duration-300 ${
                    settings.soundEnabled ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
            
            {settings.soundEnabled && (
              <button
                className={`w-full py-1.5 px-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:brightness-110 transition-all duration-300 shadow-md text-sm ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                onClick={handleCustomSoundSelectorOpen}
                disabled={disabled}
              >
                効果音をカスタマイズ
              </button>
            )}
          </div>
        </div>
      </div>
      
      <div className="mt-auto pt-4 border-t border-gray-700 flex justify-between gap-2">
        <button
          className="py-1.5 px-3 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-md transition-all duration-200 text-sm"
          onClick={() => {
            useUiStore.getState().openHowToPlayModal();
          }}
        >
          遊び方
        </button>
        <button
          className={`py-1.5 px-3 bg-gradient-to-r from-red-600 to-red-700 hover:brightness-110 text-white rounded-lg shadow-md transition-all duration-200 text-sm ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
          onClick={onReset}
          disabled={disabled}
        >
          リセット
        </button>
      </div>
      
      {showCustomSoundSelector && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-50 p-4">
          <div className="bg-gray-800 bg-opacity-95 rounded-xl border border-gray-700 shadow-2xl max-w-md w-full flex flex-col max-h-[85vh]">
            <div className="flex-grow overflow-y-auto p-6">
              <CustomSoundSelector onClose={handleCustomSoundSelectorClose} />
            </div>
            
            <div className="p-4 border-t border-gray-600 bg-gray-800/80 rounded-b-xl sticky bottom-0">
              <button 
                onClick={handleCustomSoundSelectorClose} 
                className="w-full py-2 px-4 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors duration-200 shadow-md"
              >
                閉じる
              </button>
            </div>
          </div>
        </div>
      )}
      <HowToPlayModal />
    </div>
  );
} 