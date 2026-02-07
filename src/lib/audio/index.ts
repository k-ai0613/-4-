import { SoundEffect, SoundTheme } from '@/types';

// 固定の効果音（拡張子ごとのパスを用意）
const FIXED_SOUNDS = {
  draw: ['/sounds/draw.mp3'],
  win: ['/sounds/win.mp3'],
  reset: ['/sounds/reset.wav']
};

// デフォルトの効果音設定
export const DEFAULT_SOUND_THEME: SoundTheme = {
  name: 'custom',
  effects: {
    placement: '/sounds/place.wav',
    rotation: '/sounds/rotate.wav',
    win: FIXED_SOUNDS.win[0],
    draw: FIXED_SOUNDS.draw[0],
    reset: FIXED_SOUNDS.reset[0]
  }
};

// 効果音テーマ（カスタム1つのみ）
export const SOUND_THEMES: SoundTheme[] = [
  DEFAULT_SOUND_THEME
];

// AudioContextを遅延初期化するための変数
let audioContext: AudioContext | null = null;

// ブラウザがWeb Audio APIをサポートしているか確認
const isAudioSupported = typeof window !== 'undefined' && 
                        (window.AudioContext || (window as any).webkitAudioContext);

// 効果音をロードして再生するクラス
class SoundPlayer {
  private audioCache: Map<string, AudioBuffer> = new Map();
  private enabled: boolean = true;
  private currentTheme: SoundTheme = DEFAULT_SOUND_THEME;
  private failedSounds: Set<string> = new Set();
  private loadPromises: Map<string, Promise<AudioBuffer | null>> = new Map();
  
  constructor() {
    // ローカルストレージからカスタムテーマを読み込む（クライアントサイドでのみ実行）
    if (typeof window !== 'undefined') {
      this.loadCustomSoundSettings();
      
      // ユーザーインタラクション後にオーディオコンテキストを初期化
      document.addEventListener('click', () => {
        this.initAudioContext();
      }, { once: true });
    }
  }
  
  // ローカルストレージのデータが有効な形式かどうかを検証
  private isValidSoundSettings(data: unknown): data is { effects: Partial<SoundEffect> } {
    if (typeof data !== 'object' || data === null) {
      return false;
    }
    const obj = data as Record<string, unknown>;
    if (typeof obj.effects !== 'object' || obj.effects === null) {
      return false;
    }
    const effects = obj.effects as Record<string, unknown>;
    // placement と rotation が存在する場合は文字列であることを確認
    if (effects.placement !== undefined && typeof effects.placement !== 'string') {
      return false;
    }
    if (effects.rotation !== undefined && typeof effects.rotation !== 'string') {
      return false;
    }
    return true;
  }

  // ローカルストレージからカスタムサウンド設定を読み込む
  private loadCustomSoundSettings(): void {
    try {
      const savedSettings = localStorage.getItem('customSoundSettings');
      if (savedSettings) {
        const parsedSettings: unknown = JSON.parse(savedSettings);

        // データの検証
        if (!this.isValidSoundSettings(parsedSettings)) {
          console.warn('カスタムサウンド設定の形式が不正です。デフォルト設定を使用します。');
          localStorage.removeItem('customSoundSettings');
          return;
        }

        // 固定サウンドは上書きされないようにする
        this.currentTheme = {
          name: 'custom',
          effects: {
            ...DEFAULT_SOUND_THEME.effects,
            ...parsedSettings.effects,
            win: FIXED_SOUNDS.win[0],
            draw: FIXED_SOUNDS.draw[0],
            reset: FIXED_SOUNDS.reset[0]
          }
        };

        // SOUND_THEMESも更新（参照用）
        SOUND_THEMES[0] = this.currentTheme;
      }
    } catch (error) {
      console.error('カスタムサウンド設定の読み込みに失敗しました:', error);
      // 不正なデータの場合はクリア
      try {
        localStorage.removeItem('customSoundSettings');
      } catch {
        // localStorage操作のエラーは無視
      }
    }
  }
  
  // カスタムサウンド設定を保存
  public saveCustomSoundSettings(effects: Partial<SoundEffect>): void {
    try {
      // 固定サウンドは上書きされないようにする
      const newEffects = {
        ...this.currentTheme.effects,
        ...effects,
        win: FIXED_SOUNDS.win[0], 
        draw: FIXED_SOUNDS.draw[0], 
        reset: FIXED_SOUNDS.reset[0]
      };
      
      // 新しい設定を適用
      this.currentTheme = {
        name: 'custom',
        effects: newEffects
      };
      
      // ローカルストレージに保存
      localStorage.setItem('customSoundSettings', JSON.stringify({
        effects: newEffects
      }));
      
      // SOUND_THEMESも更新（参照用）
      SOUND_THEMES[0] = this.currentTheme;
      
      // 失敗したサウンドリストをクリア（設定が変わった可能性があるため）
      this.failedSounds.clear();
    } catch (error) {
      console.error('カスタムサウンド設定の保存に失敗しました:', error);
    }
  }
  
  // 効果音の有効/無効を切り替え
  public toggleEnabled(): boolean {
    this.enabled = !this.enabled;
    return this.enabled;
  }
  
  // 効果音が有効かどうか
  public isEnabled(): boolean {
    return this.enabled;
  }
  
  // AudioContextの初期化（ユーザージェスチャーが必要なためメソッド化）
  private initAudioContext(): AudioContext | null {
    if (!isAudioSupported) {
      console.warn('このブラウザはWeb Audio APIをサポートしていません');
      return null;
    }
    
    if (!audioContext) {
      try {
        audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        console.log('AudioContext初期化: 状態=', audioContext.state);
      } catch (error) {
        console.error('AudioContextの初期化に失敗:', error);
        return null;
      }
    }
    
    // サスペンド状態の場合は再開
    if (audioContext.state === 'suspended') {
      audioContext.resume().catch(error => {
        console.warn('AudioContextの再開に失敗:', error);
      });
    }
    
    return audioContext;
  }
  
  // AudioContextを再開（外部からも呼び出せるように）
  public resumeAudioContext(): void {
    if (!audioContext) {
      this.initAudioContext();
      return;
    }
    
    if (audioContext.state === 'suspended') {
      audioContext.resume().catch(error => {
        console.warn('AudioContextの再開に失敗:', error);
      });
    }
  }
  
  // AudioBufferをロード
  private loadSound(url: string): Promise<AudioBuffer | null> {
    // 既にキャッシュにある場合
    if (this.audioCache.has(url)) {
      return Promise.resolve(this.audioCache.get(url)!);
    }
    
    // 読み込みに失敗したことがある場合
    if (this.failedSounds.has(url)) {
      return Promise.resolve(null);
    }
    
    // 同じURLのロードが進行中の場合は既存のPromiseを返す
    if (this.loadPromises.has(url)) {
      return this.loadPromises.get(url)!;
    }
    
    // AudioContextが利用可能かチェック
    const context = this.initAudioContext();
    if (!context) {
      // AudioContextが利用できない場合
      console.error('AudioContextが利用できません');
      return Promise.resolve(null);
    }
    
    // 新しい読み込み処理を開始
    const loadPromise = new Promise<AudioBuffer | null>(async (resolve) => {
      try {
        console.log(`音声ファイルの読み込み開始: ${url}`);
        const response = await fetch(url);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const arrayBuffer = await response.arrayBuffer();
        
        try {
          const audioBuffer = await context.decodeAudioData(arrayBuffer);
          console.log(`音声デコード成功: ${url}`);
          this.audioCache.set(url, audioBuffer);
          resolve(audioBuffer);
        } catch (decodeError) {
          console.error('音声デコードエラー:', url, decodeError);
          this.failedSounds.add(url);
          resolve(null);
        }
      } catch (error) {
        console.error('音声の読み込みに失敗:', url, error);
        this.failedSounds.add(url);
        resolve(null);
      } finally {
        // 完了したらマップから削除
        this.loadPromises.delete(url);
      }
    });
    
    // 進行中のPromiseを記録
    this.loadPromises.set(url, loadPromise);
    return loadPromise;
  }
  
  // Audio要素で再生を試みる（フォールバック）
  private playWithAudioElement(url: string): void {
    try {
      const audio = new Audio(url);
      audio.volume = 1.0;
      
      // 読み込みエラー時
      audio.onerror = (e) => {
        console.error(`オーディオ要素でのエラー: ${url}`, e);
      };
      
      // 再生の準備ができたら
      audio.oncanplaythrough = () => {
        console.log(`Audio要素で再生準備完了: ${url}`);
        const playPromise = audio.play();
        if (playPromise) {
          playPromise.catch(error => {
            console.error(`Audio要素での再生失敗: ${url}`, error);
          });
        }
      };
      
      // ロード開始
      audio.load();
    } catch (error) {
      console.error(`Audio要素の作成に失敗: ${url}`, error);
    }
  }
  
  // 効果音を再生
  public async play(effectType: keyof SoundEffect): Promise<void> {
    if (!this.enabled) return;
    
    try {
      const soundUrl = this.currentTheme.effects[effectType];
      console.log(`効果音の再生を試みます: ${effectType} => ${soundUrl}`);
      
      // AudioContextが利用できない場合はAudio要素でフォールバック
      if (!isAudioSupported) {
        this.playWithAudioElement(soundUrl);
        return;
      }
      
      // AudioBufferを取得
      const audioBuffer = await this.loadSound(soundUrl);
      
      // 取得できなかった場合はフォールバック
      if (!audioBuffer) {
        console.log(`${effectType}の効果音が読み込めませんでした。Audio要素を試します。`);
        this.playWithAudioElement(soundUrl);
        return;
      }
      
      // AudioContextが利用可能かチェック
      const context = this.initAudioContext();
      if (!context) {
        this.playWithAudioElement(soundUrl);
        return;
      }
      
      // 再生
      const source = context.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(context.destination);
      source.start(0);
      console.log(`効果音を再生しました: ${effectType}`);
    } catch (error) {
      console.error('効果音の再生に失敗:', effectType, error);
      // エラーを無視して処理を続行（サウンドがなくてもゲームは続行可能）
    }
  }
  
  // 特定の効果音を設定
  public setSoundEffect(effectType: keyof SoundEffect, soundPath: string): void {
    // 固定サウンドは変更できない
    if (['win', 'draw', 'reset'].includes(effectType)) {
      return;
    }
    
    const newEffects = {
      ...this.currentTheme.effects,
      [effectType]: soundPath
    };
    
    this.saveCustomSoundSettings(newEffects);
  }
}

// シングルトンインスタンス
const soundPlayer = new SoundPlayer();

// 効果音を再生する公開関数
export function playSound(effectType: keyof SoundEffect): void {
  soundPlayer.play(effectType).catch(error => {
    console.error('効果音の再生エラー:', error);
  });
}

// 効果音を設定する公開関数
export function setSoundEffect(effectType: keyof SoundEffect, soundPath: string): void {
  soundPlayer.setSoundEffect(effectType, soundPath);
}

// 効果音の有効/無効を切り替える公開関数
export function toggleSoundEnabled(): boolean {
  return soundPlayer.toggleEnabled();
}

// 効果音が有効かどうかを取得する公開関数
export function isSoundEnabled(): boolean {
  return soundPlayer.isEnabled();
}

// AudioContextを再開する公開関数
export function resumeAudioContext(): void {
  soundPlayer.resumeAudioContext();
}

 