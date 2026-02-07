import { create } from 'zustand';
import {
  GameState,
  GameSettings,
  Move,
  PlayerType,
  AIDifficulty,
  BlockPosition,
  BoardState
} from '@/types';
import {
  initializeBoard,
  placeDisc,
  rotateBlock,
  checkWinner,
  getBlockIndexFromPosition
} from './core';
import { getAIMove, evaluateBoardAdvanced } from '@/lib/ai';
import { playSound } from '@/lib/audio';

// ゲームの初期設定
const DEFAULT_SETTINGS: GameSettings = {
  gameMode: 'ai',
  aiDifficulty: 'medium',
  soundEnabled: true
};

// ゲームの初期状態
const initialGameState: GameState = {
  board: initializeBoard(),
  currentPlayer: 'black',
  winner: null,
  blockRotations: {
    0: 0,
    1: 0,
    2: 0,
    3: 0
  },
  maxRotations: Infinity, // 無限に回転可能に変更
  lastMove: null,
  lastRotation: null,
  isGameOver: false,
  isProcessingMove: false, // 移動処理中かどうかのフラグ
  settings: DEFAULT_SETTINGS
};

// ゲームストアの型
interface GameStore extends GameState {
  // ゲームの設定を更新
  updateSettings: (settings: Partial<GameSettings>) => void;
  
  // 駒を配置
  placeDisc: (move: Move) => void;
  
  // 手番をスキップ（回転のみを行う場合）
  skipTurn: () => void;
  
  // ゲームをリセット
  resetGame: () => void;
  
  // AIの手番を実行
  playAITurn: () => void;
  
  gameHistory: Array<{
    board: BoardState
    player: PlayerType
    move: Move
    bestMove: Move | null
    evalScore: number
  }>
}

// ゲーム状態チェックとプレイヤー切り替え共通関数
const checkGameStateAndSwitchPlayer = (
  get: () => GameState,
  set: (
    partial: GameState | Partial<GameState> | ((state: GameState) => GameState | Partial<GameState>),
  ) => void
) => {
  const currentState = get();
  const winner = checkWinner(currentState.board);
  
  if (winner) {
    // サウンド再生
    if (currentState.settings.soundEnabled) {
      if (winner === 'draw') {
        playSound('draw');
      } else {
        playSound('win');
      }
    }
    
    // 勝者を設定し、ゲーム終了フラグを立て、処理中フラグを解除
    set({ winner, isGameOver: true, isProcessingMove: false });
    return true; // ゲーム終了
  }

  // 次のプレイヤーに交代
  const nextPlayer = currentState.currentPlayer === 'black' ? 'white' : 'black';
  set({ currentPlayer: nextPlayer });
  
  // PvEモードで、次がAIの手番の場合
  if (currentState.settings.gameMode === 'ai' && nextPlayer === 'white') {
    setTimeout(() => {
      const gameStore = get() as GameStore;
      gameStore.playAITurn();
    }, 500); // 少し遅延させてAIの動きを見せる
  }
  
  return false; // ゲーム継続
};

// ゲームストアの作成
export const useGameStore = create<GameStore>((set, get) => ({
  ...initialGameState,
  gameHistory: [],
  
  // ゲームの設定を更新
  updateSettings: (newSettings) => {
    const currentState = get();
    const currentGameMode = currentState.settings.gameMode;
    
    // 設定を更新
    set((state) => ({
      settings: {
        ...state.settings,
        ...newSettings
      }
    }));
    
    // ゲームモードが変更された場合、ゲームをリセット
    if (newSettings.gameMode && currentGameMode !== newSettings.gameMode) {
      // リセット処理を遅延実行（設定変更が先に適用されるようにするため）
      setTimeout(() => {
        get().resetGame();
      }, 10);
    }
  },
  
  // 駒を配置
  placeDisc: (move) => {
    const state = get();
    
    // ゲームが終了している場合または処理中の場合は何もしない
    if (state.isGameOver || state.isProcessingMove) return;
    
    // 新しいボード状態を取得
    const newBoard = placeDisc(state.board, move, state.currentPlayer);
    
    // 無効な手の場合（同じボードが返ってきた場合）は何もしない
    if (newBoard === state.board) return;
    
    // 処理開始のフラグを立てる
    set({ isProcessingMove: true });
    
    // サウンド再生
    if (state.settings.soundEnabled) {
      playSound('placement');
    }
    
    // --- 戦略分析用: 最善手・評価値を記録 ---
    const aiBestMove = getAIMove(state.board, state.settings.aiDifficulty, state.currentPlayer);
    const evalScore = typeof aiBestMove === 'object' && aiBestMove ?
      (typeof aiBestMove.row === 'number' && typeof aiBestMove.col === 'number'
        ? evaluateBoardAdvanced(
            placeDisc(state.board, aiBestMove, state.currentPlayer),
            state.currentPlayer
          ) : 0) : 0;
    set((currentState) => ({
      board: newBoard,
      lastMove: { ...move, player: currentState.currentPlayer },
      gameHistory: [
        ...currentState.gameHistory,
        {
          board: state.board,
          player: state.currentPlayer,
          move,
          bestMove: aiBestMove,
          evalScore
        }
      ]
    }));
    
    // 駒を置いた後の処理（自動回転）
    setTimeout(() => {
      const currentStateAfterPlace = get();
      
      // 駒を置いた位置からブロックインデックスを特定
      const blockIndex = getBlockIndexFromPosition(move.row, move.col);
      
      // サウンド再生 (回転音)
      if (currentStateAfterPlace.settings.soundEnabled) {
        playSound('rotation');
      }
      
      // 状態を更新（時計回りに回転）
      const rotatedBoard = rotateBlock(currentStateAfterPlace.board, blockIndex, 'clockwise');
      const currentRotations = currentStateAfterPlace.blockRotations;
      const directionMultiplier = 1; // clockwise
      const newRotationCount = (currentRotations[blockIndex as BlockPosition] || 0) + directionMultiplier;
      
      set({
        board: rotatedBoard,
        blockRotations: {
          ...currentRotations,
          [blockIndex]: newRotationCount
        },
        lastRotation: {
          blockIndex,
          direction: 'clockwise',
          timestamp: Date.now()
        }
      });
      
      // 勝敗の確認と次のプレイヤー交代の処理は回転後に行う
      const isGameOverAfterRotation = checkGameStateAndSwitchPlayer(get, set);
      
      // ゲームが終了していなければ処理中フラグを解除
      // AIターンは checkGameStateAndSwitchPlayer 内で必要に応じて呼び出される
      if (!isGameOverAfterRotation) {
          set({ isProcessingMove: false });
      }
      // ゲーム終了時は isProcessingMove は true のまま or checkGameStateAndSwitchPlayer で false にされる
      
    // 遅延時間を配置アニメーション (1s) + 少しのマージン (100ms) に設定
    }, 1100); 
  },
  
  // 手番をスキップ（回転のみを行う場合）
  skipTurn: () => {
    const state = get();
    if (state.isGameOver || state.isProcessingMove) return;
    
    // 処理開始のフラグを立てる
    set({ isProcessingMove: true });
    
    // ここでは何もしない（プレイヤーが回転を選択するのを待つ）
    // 実際には回転アクションで次の処理が行われる
    
    // 仮にすぐに次のプレイヤーに交代する場合
    checkGameStateAndSwitchPlayer(get, set);
    set({ isProcessingMove: false });
  },
  
  // ゲームをリセット
  resetGame: () => {
    if (get().settings.soundEnabled) {
      playSound('reset');
    }
    // initialGameState を使って全てのリセット対象 state を確実に初期化
    set({
      board: initializeBoard(), // 新しいボードを生成
      currentPlayer: 'black',
      winner: null,
      blockRotations: { 0: 0, 1: 0, 2: 0, 3: 0 }, // 回転回数もリセット
      lastMove: null,
      lastRotation: null,
      isGameOver: false,      // ゲームオーバーフラグを解除
      isProcessingMove: false, // 処理中フラグも解除
      settings: get().settings, // 設定は維持
      gameHistory: [] // 履歴もリセット
    });
  },
  
  // AIの手番を実行
  playAITurn: () => {
    const state = get();
    if (state.isGameOver || state.currentPlayer !== 'white' || state.isProcessingMove) return;

    set({ isProcessingMove: true });

    setTimeout(async () => {
      const difficultySetting = state.settings.aiDifficulty;
      let aiMove: Move | null = null;

      const validDifficulties: AIDifficulty[] = ['easy', 'medium', 'hard', 'expert', 'master'];
      if (validDifficulties.includes(difficultySetting as AIDifficulty)) {
        aiMove = await getAIMove(state.board, difficultySetting as AIDifficulty);
      } else {
        console.warn(`AI move skipped: Unsupported difficulty setting '${difficultySetting}'`);
      }

      if (aiMove) {
        const newBoardAfterAIPlace = placeDisc(state.board, aiMove, 'white');
        if (newBoardAfterAIPlace !== state.board) {

            if (state.settings.soundEnabled) playSound('placement');

            // --- 戦略分析用: 最善手・評価値を記録 ---
            const aiBestMove = getAIMove(state.board, difficultySetting as AIDifficulty, 'white');
            const evalScore = typeof aiBestMove === 'object' && aiBestMove ?
              (typeof aiBestMove.row === 'number' && typeof aiBestMove.col === 'number'
                ? evaluateBoardAdvanced(
                    placeDisc(state.board, aiBestMove, 'white'),
                    'white'
                  ) : 0) : 0;
            set((currentState) => ({
              board: newBoardAfterAIPlace,
              lastMove: { ...aiMove, player: 'white' },
              gameHistory: [
                ...currentState.gameHistory,
                {
                  board: state.board,
                  player: 'white',
                  move: aiMove,
                  bestMove: aiBestMove,
                  evalScore
                }
              ]
            }));

            setTimeout(() => {
              const currentStateAfterAIPlace = get();
              const aiBlockIndex = getBlockIndexFromPosition(aiMove.row, aiMove.col);

              if (currentStateAfterAIPlace.settings.soundEnabled) playSound('rotation');

              const rotatedBoardAfterAI = rotateBlock(currentStateAfterAIPlace.board, aiBlockIndex, 'clockwise');
              const currentRotations = currentStateAfterAIPlace.blockRotations;
              const directionMultiplier = 1;
              const newRotationCount = (currentRotations[aiBlockIndex] || 0) + directionMultiplier;

              set({
                  board: rotatedBoardAfterAI,
                  blockRotations: {
                      ...currentRotations,
                      [aiBlockIndex]: newRotationCount
                  },
                  lastRotation: {
                      blockIndex: aiBlockIndex,
                      direction: 'clockwise',
                      timestamp: Date.now()
                  }
              });

              const isGameOverAfterAI = checkGameStateAndSwitchPlayer(get, set);
              if (!isGameOverAfterAI) {
                  set({ isProcessingMove: false });
              }
            }, 1100);

        } else {
           console.error("AI generated an invalid move:", aiMove);
           set({ isProcessingMove: false });
        }
      } else {
        if (validDifficulties.includes(difficultySetting as AIDifficulty)) {
          console.warn(`AI (${difficultySetting}) could not find a move.`);
        }
        set({ currentPlayer: 'black', isProcessingMove: false });
      }
    }, 500);
  }
}));

// useGameStore から特定の値を選択するセレクター (オプション)
export const useBoard = () => useGameStore((state) => state.board);
export const useCurrentPlayer = () => useGameStore((state) => state.currentPlayer);
export const useWinner = () => useGameStore((state) => state.winner);
export const useIsGameOver = () => useGameStore((state) => state.isGameOver);
export const useGameSettings = () => useGameStore((state) => state.settings);
export const useBlockRotations = () => useGameStore((state) => state.blockRotations);
export const useIsProcessingMove = () => useGameStore((state) => state.isProcessingMove);

// 特定のアクションを直接取得するフック (オプション)
export const useResetGame = () => useGameStore((state) => state.resetGame);
export const usePlaceDisc = () => useGameStore((state) => state.placeDisc);
export const useUpdateSettings = () => useGameStore((state) => state.updateSettings); 