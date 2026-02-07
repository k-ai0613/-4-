'use client';

import React from 'react';
import { useState, useEffect } from 'react';
import { BoardState, PlayerType, BlockPosition, RotationDirection, Move, Rotation } from '@/types';
import { cn } from '@/lib/utils';
import { findWinningLine } from '@/lib/game/core';

// ブロックの配色を定義
const BLOCK_COLORS = {
  0: 'from-blue-800 to-blue-600',
  1: 'from-purple-800 to-purple-600',
  2: 'from-green-800 to-green-600',
  3: 'from-red-800 to-red-600',
};

// ブロックの境界を強調するCSS
const BLOCK_BORDERS = {
  0: 'border-t-2 border-l-2 border-blue-300',
  1: 'border-t-2 border-r-2 border-purple-300',
  2: 'border-b-2 border-l-2 border-green-300',
  3: 'border-b-2 border-r-2 border-red-300',
};

interface GameBoardProps {
  board: BoardState;
  currentPlayer: PlayerType;
  isGameOver: boolean;
  blockRotations: Record<BlockPosition, number>;
  maxRotations: number;
  onPlaceDisc: (move: Move) => void;
  onRotateBlock?: (rotation: Rotation) => void;
  lastMove: { row: number; col: number; player: PlayerType } | null;
  lastRotation: { blockIndex: BlockPosition; direction: RotationDirection; timestamp?: number } | null;
  isSpectator?: boolean;
  isWrongTurn?: boolean;
}

export function GameBoard({
  board,
  isGameOver,
  blockRotations,
  maxRotations,
  onPlaceDisc,
  onRotateBlock,
  lastMove,
  lastRotation,
  isSpectator = false,
  isWrongTurn = false,
}: GameBoardProps) {
  // アニメーション用の状態を復活 (Setで管理)
  const [rotatingCells, setRotatingCells] = useState<Set<string>>(new Set());
  const [placedCells, setPlacedCells] = useState<Array<{ row: number; col: number }>>([]);
  const [winningLine, setWinningLine] = useState<Array<{ row: number; col: number }>>([]);
  const [highlightedBlock, setHighlightedBlock] = useState<BlockPosition | null>(null);
  
  // 依存配列に使う値を復活
  const lastRotationBlockIndex = lastRotation?.blockIndex;
  const lastRotationDirection = lastRotation?.direction;
  const lastRotationTimestamp = lastRotation?.timestamp;

  // 駒の配置アニメーションの useEffect は残す
  useEffect(() => {
    if (lastMove) {
      setPlacedCells([{ row: lastMove.row, col: lastMove.col }]);
      const timeoutId = setTimeout(() => setPlacedCells([]), 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [lastMove]);
  
  // 回転アニメーション開始の useEffect を復活
  useEffect(() => {
    if (lastRotationBlockIndex !== undefined && lastRotationDirection !== undefined) {
      const { startRow, startCol } = getBlockCoordinates(lastRotationBlockIndex);
      const cellsToRotate = new Set<string>();
      for (let r = startRow; r < startRow + 2; r++) {
        for (let c = startCol; c < startCol + 2; c++) {
          cellsToRotate.add(`${r}-${c}`);
        }
      }
      setRotatingCells(cellsToRotate); // 回転対象のセルをセット

      // アニメーション時間後に rotatingCells から削除するためのタイマーを設定
      const animationDuration = 1000; // globals.css の duration と合わせる
      const timeoutId = setTimeout(() => {
        setRotatingCells(prev => {
          const newSet = new Set(prev);
          cellsToRotate.forEach(key => newSet.delete(key)); // 念のため今回追加したキーのみ削除
          return newSet;
        });
      }, animationDuration);

      // クリーンアップ関数
      return () => clearTimeout(timeoutId);
    }
  }, [lastRotationBlockIndex, lastRotationDirection, lastRotationTimestamp]);

  // 勝利ライン検出 useEffect は残す
  useEffect(() => {
    if (isGameOver) {
      const winnerInfo = findWinningLine(board);
      if (winnerInfo) setWinningLine(winnerInfo.line);
    } else {
      setWinningLine([]);
    }
  }, [isGameOver, board]);
  
  // ブロックの座標を取得
  const getBlockCoordinates = (blockIndex: BlockPosition): { startRow: number; startCol: number } => {
    switch (blockIndex) {
      case 0: return { startRow: 0, startCol: 0 };
      case 1: return { startRow: 0, startCol: 2 };
      case 2: return { startRow: 2, startCol: 0 };
      case 3: return { startRow: 2, startCol: 2 };
      default: return { startRow: 0, startCol: 0 };
    }
  };

  // 座標からブロックインデックスを取得する
  const getBlockIndexFromPosition = (row: number, col: number): BlockPosition => {
    if (row < 2) {
      return col < 2 ? 0 : 1;
    } else {
      return col < 2 ? 2 : 3;
    }
  };

  // セルのクリック
  const handleCellClick = (row: number, col: number) => {
    if (isGameOver || isSpectator || isWrongTurn) return;
    
    // すでにマスが埋まっている場合は何もしない
    if (board[row][col] !== null) return;
    
    onPlaceDisc({ row, col });
  };
  
  // ブロックの回転
  const handleBlockRotation = (blockIndex: BlockPosition, direction: RotationDirection) => {
    if (isGameOver || isSpectator || isWrongTurn || !onRotateBlock) return;
    
    // 回転回数が上限に達している場合は何もしない
    if (blockRotations[blockIndex] >= maxRotations) return;
    
    onRotateBlock({ blockIndex, direction });
  };

  // セルがハイライト表示されるかどうかを判定
  const isCellHighlighted = (row: number, col: number): boolean => {
    if (lastMove) {
      return row === lastMove.row && col === lastMove.col;
    }
    
    return false;
  };

  // isCellRotating を復活
  const isCellRotating = (row: number, col: number): boolean => {
    return rotatingCells.has(`${row}-${col}`);
  };

  // isCellPlaced, getBlockForCell, isCellInWinningLine は残す
  const isCellPlaced = (row: number, col: number): boolean => {
    return placedCells.some(cell => cell.row === row && cell.col === col);
  };
  const getBlockForCell = (row: number, col: number): BlockPosition => {
    return getBlockIndexFromPosition(row, col);
  };
  const isCellInWinningLine = (row: number, col: number): boolean => {
    return winningLine.some(cell => cell.row === row && cell.col === col);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {/* 説明メッセージ */}
      <div className="mb-2">
        <span className="text-sm text-blue-300 bg-gray-800/70 px-3 py-1 rounded-full shadow">
          色の2×2ブロックが時計回りに回転します
        </span>
      </div>
      {/* 盤面+回転ボタンをrelativeでラップ */}
      <div className="relative w-fit">
        {/* ゲームボード */}
        <div className="grid grid-cols-4 gap-1 p-3 bg-gray-900 rounded-xl shadow-xl border border-gray-700">
          {board.flatMap((row, rowIndex) =>
            row.map((cell, colIndex) => {
              const isRotating = isCellRotating(rowIndex, colIndex);
              const isPlaced = isCellPlaced(rowIndex, colIndex);
              const isInWinningLine = isCellInWinningLine(rowIndex, colIndex);
              const blockIndex = getBlockForCell(rowIndex, colIndex);
              const isBlockHighlighted = highlightedBlock === blockIndex;
              return (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={cn(
                    'w-16 h-16 flex items-center justify-center rounded-lg relative',
                    'bg-gradient-to-br',
                    BLOCK_COLORS[blockIndex as keyof typeof BLOCK_COLORS],
                    BLOCK_BORDERS[blockIndex as keyof typeof BLOCK_BORDERS],
                    isRotating && 'animate-simple-rotate',
                    isPlaced && 'animate-bounce-in',
                    isInWinningLine && 'ring-4 ring-offset-2 ring-offset-gray-900 ring-yellow-400 animate-pulse',
                    isBlockHighlighted && 'ring-4 ring-blue-400 ring-offset-2',
                    !isGameOver && cell === null && !isSpectator && !isWrongTurn && 'hover:brightness-125 cursor-pointer'
                  )}
                  onClick={() => handleCellClick(rowIndex, colIndex)}
                >
                  {cell && (
                    <div
                      className={cn(
                        'w-12 h-12 rounded-full shadow-inner transition-all duration-300',
                        cell === 'black' ? 'bg-gray-800' : 'bg-white',
                        isCellHighlighted(rowIndex, colIndex) && 'ring-4 ring-yellow-400 scale-105',
                      )}
                    />
                  )}
                </div>
              );
            })
          )}
        </div>
        {/* 四隅に回転ボタンを絶対配置 */}
        {onRotateBlock && !isGameOver && !isSpectator && !isWrongTurn && [0, 1, 2, 3].map((blockIndex) => (
          <button
            key={blockIndex}
            className={cn(
              'absolute z-10 p-2 rounded-full bg-blue-700/80 hover:bg-blue-500 text-white shadow-lg',
              blockIndex === 0 && 'top-0 left-0 -translate-x-1/2 -translate-y-1/2',
              blockIndex === 1 && 'top-0 right-0 translate-x-1/2 -translate-y-1/2',
              blockIndex === 2 && 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2',
              blockIndex === 3 && 'bottom-0 right-0 translate-x-1/2 translate-y-1/2',
              blockRotations[blockIndex as BlockPosition] >= maxRotations && 'bg-gray-600 cursor-not-allowed'
            )}
            onClick={() => handleBlockRotation(blockIndex as BlockPosition, 'clockwise')}
            onMouseEnter={() => setHighlightedBlock(blockIndex as BlockPosition)}
            onMouseLeave={() => setHighlightedBlock(null)}
            onTouchStart={() => setHighlightedBlock(blockIndex as BlockPosition)}
            onTouchEnd={() => setHighlightedBlock(null)}
            disabled={blockRotations[blockIndex as BlockPosition] >= maxRotations}
            aria-label={`ブロック${blockIndex + 1}を回転`}
          >
            ↻{blockIndex + 1}
          </button>
        ))}
      </div>
      
      {/* オンラインモードでスペクテーターや自分の手番でない場合のオーバーレイ */}
      {(isSpectator || isWrongTurn) && (
        <div className="mt-2 px-4 py-2 bg-blue-900/60 text-blue-100 rounded-lg border border-blue-800 text-center">
          {isSpectator ? (
            <p>観戦モード: ゲームをプレイすることはできません</p>
          ) : (
            <p>相手の手番です。お待ちください</p>
          )}
        </div>
      )}
    </div>
  );
} 