'use client';

import { useEffect } from 'react';

// Google AdSense設定
// 審査通過後、以下の値を.env.localに設定してください：
// NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXXXXXXXXXX
const ADSENSE_CLIENT_ID = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '';

// AdSenseが有効かどうか
export const isAdSenseEnabled = (): boolean => {
  return ADSENSE_CLIENT_ID.length > 0 && ADSENSE_CLIENT_ID.startsWith('ca-pub-');
};

// AdSenseスクリプトを読み込むコンポーネント
export function AdSenseScript() {
  useEffect(() => {
    if (!isAdSenseEnabled()) return;

    // スクリプトが既に存在するか確認
    const existingScript = document.querySelector(
      'script[src*="pagead2.googlesyndication.com"]'
    );
    if (existingScript) return;

    // AdSenseスクリプトを追加
    const script = document.createElement('script');
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`;
    script.async = true;
    script.crossOrigin = 'anonymous';
    document.head.appendChild(script);
  }, []);

  return null;
}

interface AdBannerProps {
  slot: string; // 広告ユニットのスロットID
  format?: 'auto' | 'horizontal' | 'vertical' | 'rectangle';
  responsive?: boolean;
  className?: string;
}

// 広告バナーコンポーネント
export function AdBanner({
  slot,
  format = 'auto',
  responsive = true,
  className = '',
}: AdBannerProps) {
  useEffect(() => {
    if (!isAdSenseEnabled()) return;

    try {
      // @ts-expect-error adsbygoogle is not typed
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (error) {
      console.error('AdSense error:', error);
    }
  }, []);

  // AdSenseが無効の場合はプレースホルダーを表示
  if (!isAdSenseEnabled()) {
    return (
      <div
        className={`bg-gray-800 border border-gray-700 rounded-lg flex items-center justify-center text-gray-500 text-sm ${className}`}
        style={{ minHeight: '90px' }}
      >
        広告スペース
      </div>
    );
  }

  return (
    <div className={className}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={responsive ? 'true' : 'false'}
      />
    </div>
  );
}

// ゲーム下部に表示するバナー広告
export function GameBottomAd() {
  return (
    <div className="mt-4 w-full max-w-md mx-auto">
      <AdBanner
        slot="9540249911"
        format="horizontal"
        className="min-h-[90px]"
      />
    </div>
  );
}

// ページ上部に表示するバナー広告
export function PageTopAd() {
  return (
    <div className="w-full max-w-4xl mx-auto mb-4">
      <AdBanner
        slot="9540249911"
        format="auto"
        responsive={true}
      />
    </div>
  );
}
