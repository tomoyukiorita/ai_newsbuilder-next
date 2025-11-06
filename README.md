## AI Newsletter Builder (Next.js 15)

`ai_newsbuilder-next` is the Next.js 15 migration of the original Vite+React AI ステップメールビルダー。メールコンポーネントの生成・編集・シナリオ管理の UI/ロジックをそのまま Next.js の App Router 上に移植しています。

## セットアップ

```bash
npm install
```

環境変数 `API_KEY` に Google Generative AI の API キーを設定してください（`.env.local` など）。キーはサーバー側でのみ参照されます。

```bash
API_KEY="your-gemini-api-key"
```

## 利用方法

- 開発サーバー起動: `npm run dev`
- 静的ビルド: `npm run build`
- 本番サーバー起動: `npm run start` (ビルド済みが必要)

`npm run lint` は Next.js 15 + ESLint 9 の互換性対応が完了次第追って整備します（現在は `eslint.config.mjs` の更新が必要です）。

## プロジェクト構成（主なもの）

- `src/App.tsx` — 旧 Vite プロジェクトのメインコンポーネントをクライアントコンポーネント化
- `src/components/*` — 編集 UI、プレビュー、モーダルなどのサブコンポーネント
- `src/services/geminiService.ts` — クライアントから Next API 経由で Gemini を呼び出すラッパー
- `src/app/api/generate/route.ts` — Gemini との通信を行うサーバーサイド API ルート
- `src/lib/gemini.ts` — サーバー側で Gemini クライアントを管理

## メモ

- `next.config.ts` の `eslint.ignoreDuringBuilds` を `true` に設定しており、ビルド時の lint は一時的にスキップしています。
- Tailwind CSS v4（`@tailwindcss/postcss`）を利用しています。スタイルは `src/app/globals.css` にて一括読み込みされます。
