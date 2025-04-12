'use client';

import { useState, useEffect } from 'react';
import { playSound } from '@/lib/audio';
import { SoundEffect } from '@/types';

const soundEffects: (keyof SoundEffect)[] = [
  'placement',
  'rotation',
  'win',
  'draw',
  'reset'
];

// サウンド名の日本語表示
const soundLabels: Record<keyof SoundEffect, string> = {
  placement: '駒を置く',
  rotation: '回転',
  win: '勝利',
  draw: '引き分け',
  reset: 'リセット'
};

// 実際のサウンドファイルのパス
const soundPaths: Record<keyof SoundEffect, string> = {
  placement: '/sounds/place.wav',
  rotation: '/sounds/rotate.wav',
  win: '/sounds/win.mp3',
  draw: '/sounds/draw.mp3',
  reset: '/sounds/reset.wav'
};

export default function SoundDebugger() {
  const [lastPlayed, setLastPlayed] = useState<string | null>(null);
  const [consoleLog, setConsoleLog] = useState<string[]>([]);
  const [audioSupported, setAudioSupported] = useState<boolean>(true);

  useEffect(() => {
    // クライアントサイドでのみ実行
    if (typeof window !== 'undefined') {
      const isSupported = !!(window.AudioContext || (window as any).webkitAudioContext);
      setAudioSupported(isSupported);
      
      // デバッグ情報を表示
      console.log('ブラウザ情報:', navigator.userAgent);
      console.log('AudioContext サポート:', isSupported);
    }
  }, []);

  // 元のconsole.logを保存
  const originalConsoleLog = console.log;
  
  // console.logを上書き
  console.log = (...args) => {
    // 元のconsole.logを呼び出す
    originalConsoleLog(...args);
    
    // ログをステートに追加
    const message = args.map(arg => 
      typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
    ).join(' ');
    
    setConsoleLog(prev => [...prev, message].slice(-8)); // 最新8件のみ保持
  };

  const testSound = (effect: keyof SoundEffect) => {
    console.log(`サウンドテスト: ${effect} (${soundPaths[effect]})`);
    playSound(effect);
    setLastPlayed(effect);
  };

  // Audio要素で直接再生
  const playWithAudioElement = (path: string) => {
    try {
      console.log(`Audio要素で直接再生: ${path}`);
      const audio = new Audio(path);
      
      audio.onerror = (e) => {
        console.error(`Audio要素エラー: ${path}`, e);
      };
      
      const playPromise = audio.play();
      if (playPromise) {
        playPromise.catch(error => {
          console.error(`Audio要素再生失敗: ${path}`, error);
        });
      }
    } catch (error) {
      console.error(`Audio要素作成失敗: ${path}`, error);
    }
  };

  // サウンドファイルが存在するか確認
  const checkFileExists = async (path: string) => {
    try {
      const response = await fetch(path, { method: 'HEAD' });
      console.log(`ファイル確認: ${path} - ステータス: ${response.status}`);
      return response.ok;
    } catch (error) {
      console.error(`ファイル確認エラー: ${path}`, error);
      return false;
    }
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow-md">
      <h2 className="text-lg font-bold mb-4">サウンドテスト</h2>
      
      <div className="mb-2 p-2 bg-blue-50 rounded text-sm">
        <p>Web Audio APIサポート: <span className={audioSupported ? "text-green-600 font-bold" : "text-red-600 font-bold"}>
          {audioSupported ? "サポート" : "未サポート"}
        </span></p>
      </div>
      
      <div className="space-y-2 mb-4">
        <p className="text-sm font-semibold">通常再生:</p>
        {soundEffects.map(effect => (
          <button
            key={effect}
            onClick={() => testSound(effect)}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 mr-2 mb-2"
          >
            {soundLabels[effect]}
          </button>
        ))}
      </div>
      
      <div className="space-y-2 mb-4">
        <p className="text-sm font-semibold">Audio要素で直接再生:</p>
        {Object.entries(soundPaths).map(([key, path]) => (
          <button
            key={`direct-${key}`}
            onClick={() => playWithAudioElement(path)}
            className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 mr-2 mb-2"
          >
            {soundLabels[key as keyof SoundEffect]}
          </button>
        ))}
      </div>
      
      <div className="space-y-2 mb-4">
        <p className="text-sm font-semibold">ファイル存在確認:</p>
        {Object.entries(soundPaths).map(([key, path]) => (
          <button
            key={`check-${key}`}
            onClick={() => checkFileExists(path)}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 mr-2 mb-2"
          >
            {soundLabels[key as keyof SoundEffect]}
          </button>
        ))}
      </div>
      
      {lastPlayed && (
        <div className="mt-4 p-2 bg-gray-100 rounded">
          最後に再生: <span className="font-semibold">{soundLabels[lastPlayed as keyof SoundEffect]}</span>
        </div>
      )}
      
      <div className="mt-4 p-2 border border-yellow-300 bg-yellow-50 rounded text-sm">
        <p>音声ファイルのパス:</p>
        <ul className="list-disc pl-5 mt-1 space-y-1">
          {Object.entries(soundPaths).map(([key, path]) => (
            <li key={key}>{soundLabels[key as keyof SoundEffect]}: {path}</li>
          ))}
        </ul>
      </div>
      
      <div className="mt-4 p-2 border border-red-300 bg-red-50 rounded text-sm">
        <p className="font-semibold">デバッグログ:</p>
        <div className="mt-1 max-h-60 overflow-y-auto">
          {consoleLog.map((log, index) => (
            <div key={index} className="text-xs font-mono whitespace-pre-wrap mb-1">{log}</div>
          ))}
        </div>
      </div>
    </div>
  );
} 