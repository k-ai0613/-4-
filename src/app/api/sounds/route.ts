import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// サウンドファイルの拡張子
const SOUND_FILE_EXTENSIONS = ['.mp3', '.wav', '.ogg'];

export async function GET() {
  try {
    // public/soundsディレクトリの絶対パスを取得
    const soundsDir = path.join(process.cwd(), 'public', 'sounds');
    
    // ディレクトリが存在するか確認
    if (!fs.existsSync(soundsDir)) {
      return NextResponse.json({ error: 'サウンドディレクトリが見つかりません' }, { status: 404 });
    }
    
    // すべての音声ファイルを取得する関数
    const getAllSoundFiles = (dir: string, baseDir = 'sounds'): string[] => {
      const items = fs.readdirSync(dir, { withFileTypes: true });
      
      let results: string[] = [];
      
      for (const item of items) {
        const fullPath = path.join(dir, item.name);
        // ディレクトリの場合は再帰的に検索
        if (item.isDirectory()) {
          const subDir = path.join(baseDir, item.name);
          results = results.concat(getAllSoundFiles(fullPath, subDir));
        } 
        // ファイルの場合は拡張子をチェックして追加
        else if (SOUND_FILE_EXTENSIONS.includes(path.extname(item.name).toLowerCase())) {
          results.push(path.join(baseDir, item.name).replace(/\\/g, '/'));
        }
      }
      
      return results;
    };

    // すべてのサウンドファイルを取得（パスは相対パスで返す）
    const soundFiles = getAllSoundFiles(soundsDir);
    
    // デバッグ用
    console.log('取得したサウンドファイル:', soundFiles);
    
    // 結果を返す
    return NextResponse.json(soundFiles);
    
  } catch (error) {
    console.error('サウンドファイルの取得エラー:', error);
    return NextResponse.json({ error: 'サウンドファイルの取得中にエラーが発生しました' }, { status: 500 });
  }
} 