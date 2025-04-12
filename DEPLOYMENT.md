# スマホアプリとしてのデプロイ手順

このプロジェクトはPWA（Progressive Web App）として設定されており、スマホアプリのように配布・使用できます。

## 1. Vercelへのデプロイ方法

1. [Vercel](https://vercel.com)にサインアップしてアカウントを作成

2. GitHubリポジトリと連携する場合：
   - Vercelダッシュボードで「New Project」をクリック
   - GitHubアカウントを連携し、このリポジトリを選択
   - 必要に応じて環境変数を設定
   - 「Deploy」をクリック

3. ローカルからデプロイする場合：
   ```
   npm install -g vercel
   vercel login
   vercel
   ```

## 2. スマホへのインストール方法（ユーザー向け）

### iOS (iPhone/iPad)の場合：
1. Safari ブラウザでアプリのURLにアクセス
2. 画面下部の「共有」ボタンをタップ
3. 「ホーム画面に追加」を選択
4. アプリ名を確認して「追加」をタップ

### Android の場合：
1. Chrome ブラウザでアプリのURLにアクセス
2. 「インストール」ポップアップが表示されたら「インストール」をタップ
   - または、メニューから「ホーム画面に追加」を選択

## 3. その他のデプロイオプション

### Firebase Hosting
```
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

### Netlify
```
npm install -g netlify-cli
netlify login
netlify deploy
```

## 4. 注意点

- PWAはオフライン機能をサポートしますが、サーバーとの通信が必要な機能（マルチプレイなど）は
  オフラインでは動作しません
- アプリのアップデートはウェブサイトの更新時に自動的に行われます
- iOS の場合、PWA はブラウザのキャッシュを共有するため、容量に制限があります 