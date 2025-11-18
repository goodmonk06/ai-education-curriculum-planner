# AI教育カリキュラムプランナー

受講者属性とゴールからカリキュラム案・ワークショッププランを自動生成する教育向けプランナー。

## 機能

- 📝 対象者レベル、時間、学習ゴールなどを入力
- 🤖 OpenAI または Anthropic API を使って最適なカリキュラムを自動生成
- 📊 セクションごとの時間配分と詳細なトピックを提案
- 💾 生成したプランをデータベースに保存
- 🎨 見やすいカード形式でカリキュラムを表示

## Tech Stack

- **フロントエンド**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **バックエンド**: Next.js API Routes
- **データベース**: PostgreSQL + Prisma
- **AI**: OpenAI GPT-4 または Anthropic Claude

## セットアップ

### 1. リポジトリのクローン

```bash
git clone https://github.com/yourusername/ai-education-curriculum-planner.git
cd ai-education-curriculum-planner
```

### 2. 依存関係のインストール

```bash
npm install
```

### 3. 環境変数の設定

`.env.example` をコピーして `.env` ファイルを作成します。

```bash
cp .env.example .env
```

`.env` ファイルを編集して、必要な環境変数を設定してください：

```env
# PostgreSQLデータベースのURL
DATABASE_URL="postgresql://username:password@localhost:5432/curriculum_planner?schema=public"

# AI Provider (openai または anthropic)
AI_PROVIDER="openai"

# OpenAI API キー（AI_PROVIDER=openai の場合）
OPENAI_API_KEY="sk-..."

# Anthropic API キー（AI_PROVIDER=anthropic の場合）
ANTHROPIC_API_KEY="sk-ant-..."
```

### 4. データベースのセットアップ

PostgreSQLデータベースを作成し、Prismaでスキーマを同期します。

```bash
# Prismaスキーマをデータベースに反映
npm run db:push
```

開発中にPrisma Studioでデータを確認する場合：

```bash
npm run db:studio
```

### 5. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いてください。

## 使い方

### カリキュラムの生成

1. トップページで以下の情報を入力：
   - **対象者レベル**: 例）プログラミング初心者、データサイエンス経験者
   - **時間（分）**: セミナーの総時間
   - **学習ゴール**: このカリキュラムで達成したいこと
   - **禁止事項**: （任意）避けたいトピックや制約
   - **トーン**: （任意）カジュアル、実践的など

2. 「カリキュラムを生成」ボタンをクリック

3. AIが自動でカリキュラムを生成し、詳細ページにリダイレクトされます

### 生成されたプランの閲覧

- `/plans/[id]` で各プランの詳細を確認できます
- セクションごとの時間配分、説明、トピックが表示されます
- 新しいプランを作成するリンクもあります

## 利用例

### 例1: ChatGPT 入門セミナー

**入力:**
- 対象者: プログラミング未経験のビジネスパーソン
- 時間: 90分
- ゴール: ChatGPTを使って日常業務を効率化できるようになる
- 禁止事項: コーディング不要
- トーン: カジュアルで実践的

**生成されるカリキュラム例:**
1. ChatGPT とは？（15分）
2. 効果的なプロンプトの書き方（20分）
3. 実践：メール作成を自動化（25分）
4. 実践：データ分析レポート作成（20分）
5. まとめと Q&A（10分）

### 例2: データサイエンス基礎ワークショップ

**入力:**
- 対象者: Python 基礎を理解している初級者
- 時間: 180分
- ゴール: pandasとmatplotlibを使ったデータ分析の基礎を習得
- トーン: ハンズオン形式

**生成されるカリキュラム例:**
1. データサイエンスの概要（20分）
2. pandas 基礎（40分）
3. データのクレンジングと前処理（40分）
4. データの可視化（40分）
5. 総合演習：実データ分析（30分）
6. まとめ（10分）

## プロジェクト構成

```
ai-education-curriculum-planner/
├── app/
│   ├── api/
│   │   └── generate-plan/      # カリキュラム生成API
│   ├── plans/
│   │   └── [id]/               # プラン詳細ページ
│   ├── layout.tsx              # ルートレイアウト
│   ├── page.tsx                # トップページ
│   └── globals.css             # グローバルスタイル
├── components/
│   └── CurriculumForm.tsx      # フォームコンポーネント
├── lib/
│   ├── ai.ts                   # AI API統合
│   └── prisma.ts               # Prismaクライアント
├── prisma/
│   └── schema.prisma           # データベーススキーマ
├── .env.example                # 環境変数のサンプル
└── package.json
```

## スクリプト

- `npm run dev` - 開発サーバーを起動（Turbopack）
- `npm run build` - プロダクションビルド
- `npm start` - プロダクションサーバーを起動
- `npm run lint` - ESLint でコードチェック
- `npm run db:push` - Prismaスキーマをデータベースに同期
- `npm run db:studio` - Prisma Studio でデータベースを管理

## トラブルシューティング

### データベース接続エラー

`DATABASE_URL` が正しく設定されているか確認してください。PostgreSQLが起動していることも確認してください。

### AI API エラー

- `AI_PROVIDER` が `openai` または `anthropic` に設定されているか確認
- 対応するAPIキーが正しく設定されているか確認
- APIキーの利用制限や残高を確認

## ライセンス

MIT

## 貢献

Issue や Pull Request を歓迎します！
