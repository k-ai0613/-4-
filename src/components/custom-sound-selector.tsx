'use client';

import { useState, useEffect } from 'react';
import availableSoundsData from '@/lib/audio/available-sounds.json';
import { setSoundEffect, playSound, isSoundEnabled } from '@/lib/audio';
import { SoundEffect } from '@/types';
import { cn } from '@/lib/utils';

interface CustomSoundSelectorProps {
  onClose: () => void;
}

interface AvailableSound {
  name: string;
  path: string;
}

const availableSounds: AvailableSound[] = availableSoundsData;

const CUSTOMIZABLE_SOUNDS: (keyof SoundEffect)[] = ['placement', 'rotation'];
const NON_CUSTOMIZABLE_SOUNDS: (keyof SoundEffect)[] = ['win', 'draw', 'reset'];

const SOUND_EFFECT_NAMES: Record<keyof SoundEffect, string> = {
  placement: '駒を置く',
  rotation: '回転',
  win: '勝利',
  draw: '引き分け',
  reset: 'リセット'
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function CustomSoundSelector({ onClose }: CustomSoundSelectorProps) {
  const [selectedType, setSelectedType] = useState<keyof SoundEffect>('placement');
  const [currentSoundPath, setCurrentSoundPath] = useState<string>('読み込み中...');

  useEffect(() => {
    const savedSettings = localStorage.getItem('customSoundSettings');
    if (savedSettings) {
      try {
        const parsed: unknown = JSON.parse(savedSettings);
        // データ構造の検証
        if (
          typeof parsed === 'object' &&
          parsed !== null &&
          'effects' in parsed &&
          typeof (parsed as Record<string, unknown>).effects === 'object' &&
          (parsed as Record<string, unknown>).effects !== null
        ) {
          const effects = (parsed as { effects: Record<string, unknown> }).effects;
          const soundPath = effects[selectedType];
          if (typeof soundPath === 'string' && soundPath.length > 0) {
            setCurrentSoundPath(soundPath);
          } else {
            setCurrentSoundPath('デフォルト');
          }
        } else {
          console.warn('Invalid sound settings format');
          setCurrentSoundPath('デフォルト');
        }
      } catch (e) {
        console.error('Failed to load sound settings:', e);
        setCurrentSoundPath('デフォルト');
      }
    } else {
      setCurrentSoundPath(selectedType === 'placement' ? '/sounds/place.wav' : '/sounds/rotate.wav');
    }
  }, [selectedType]);

  const filteredSounds = availableSounds;

  const handleSelectSound = (soundPath: string) => {
    setSoundEffect(selectedType, soundPath);
    setCurrentSoundPath(soundPath);
    if (isSoundEnabled()) {
      playSound(selectedType);
    }
  };

  const handlePreviewCurrent = () => {
    if (isSoundEnabled()) {
      playSound(selectedType);
    }
  };

  const handlePreviewOption = (soundPath: string) => {
    if (isSoundEnabled()) {
      try {
        const audio = new Audio(soundPath);
        audio.play().catch(e => console.error("Preview Error:", e));
      } catch (e) {
        console.error("Preview Error:", e);
      }
    }
  };

  const getSoundEffectName = (type: keyof SoundEffect) => SOUND_EFFECT_NAMES[type] || type;

  return (
    <div className="text-white">
      <h3 className="text-lg font-bold mb-3 text-center text-blue-300">
        効果音をカスタマイズ
      </h3>
      <p className="text-xs text-gray-400 mb-4 text-center">
        「駒を置く」と「回転」の効果音をカスタマイズできます。「勝利」「引き分け」「リセット」の効果音は変更できません。
      </p>

      <div className="mb-4">
        <h4 className="text-sm font-semibold mb-2 text-blue-200">
          効果音の種類を選択
        </h4>
        <div className="grid grid-cols-3 gap-2">
          {CUSTOMIZABLE_SOUNDS.map((type) => (
            <button
              key={type}
              className={cn(
                'py-1.5 px-2 rounded-md transition-colors duration-200 text-xs',
                selectedType === type
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
              )}
              onClick={() => setSelectedType(type)}
            >
              {getSoundEffectName(type)}
            </button>
          ))}
          {NON_CUSTOMIZABLE_SOUNDS.map((type) => (
            <button
              key={type}
              disabled
              className="py-1.5 px-2 rounded-md text-xs bg-gray-600 text-gray-400 cursor-not-allowed opacity-70"
              title="この効果音は変更できません"
            >
              {getSoundEffectName(type)}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4 bg-gray-700/50 p-3 rounded-lg">
        <p className="text-xs text-gray-400 mb-1">
          現在選択中: <span className="font-semibold text-blue-300">{getSoundEffectName(selectedType)}</span>
        </p>
        <div className="flex items-center justify-between">
          <span className="text-sm text-white truncate mr-2" title={currentSoundPath}>
            現在の設定: {currentSoundPath.split('/').pop()}
          </span>
          <button
            onClick={handlePreviewCurrent}
            className="py-1 px-3 bg-blue-600 hover:bg-blue-500 rounded text-xs transition-colors duration-200 shadow"
          >
            現在の設定をプレビュー
          </button>
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold mb-2 text-blue-200">
          利用可能な効果音 ({filteredSounds.length}個)
        </h4>
        <div className="space-y-1 max-h-[35vh] overflow-y-auto pr-2 border border-gray-600 rounded-lg p-2 bg-gray-900/50">
          {filteredSounds.map((sound) => (
            <div
              key={sound.path}
              className={`flex items-center justify-between p-1.5 rounded-md transition-colors duration-150 ${
                currentSoundPath === sound.path
                  ? 'bg-indigo-700/50'
                  : 'hover:bg-gray-700/70'
              }`}
            >
              <span className="text-sm truncate mr-2" title={sound.path.split('/').pop()}>
                {sound.name}
              </span>
              <div className="flex space-x-1.5">
                <button
                  onClick={() => handlePreviewOption(sound.path)}
                  className="py-0.5 px-2 bg-gray-600 hover:bg-gray-500 rounded text-xs transition-colors duration-200"
                >
                  試聴
                </button>
                <button
                  onClick={() => handleSelectSound(sound.path)}
                  className="py-0.5 px-2 bg-blue-600 hover:bg-blue-500 rounded text-xs transition-colors duration-200 shadow"
                >
                  選択
                </button>
              </div>
            </div>
          ))}
          {filteredSounds.length === 0 && (
            <p className="text-center text-gray-500 py-4 text-sm">条件に合う効果音が見つかりません。</p>
          )}
        </div>
      </div>
    </div>
  );
}
