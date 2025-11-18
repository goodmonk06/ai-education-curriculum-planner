# AI教育カリキュラムプランナー

受講者属性とゴールからカリキュラム案・ワークショッププランを自動生成する教育向けプランナー。

## Overview

このプロジェクトは、AI（OpenAI GPT-4 または Anthropic Claude）を活用して、教育セミナーやワークショップのカリキュラムを自動生成する Web アプリケーションです。対象者のレベル、時間、学習ゴールなどを入力するだけで、セクションごとの時間配分と詳細なトピックを含む実践的なカリキュラムを提案します。

### 主な機能

- **カリキュラム自動生成**: AI が対象者に最適化されたカリキュラムを提案
- **CRUD 操作**: プランの作成、閲覧、更新、削除
- **プラン一覧表示**: 過去に生成したプランの管理
- **データ永続化**: PostgreSQL でプランを保存
- **型安全**: TypeScript による完全な型付け
- **テスト**: Vitest によるユニットテスト

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL + Prisma ORM
- **AI**: OpenAI GPT-4 / Anthropic Claude
- **Testing**: Vitest
- **Containerization**: Docker + Docker Compose

## Domain Model

### CurriculumPlan

主要エンティティ：

```typescript
{
  id: string;                  // 一意識別子
  title: string;               // カリキュラムのタイトル
  targetAudience: string;      // 対象者（レベル・属性）
  durationMinutes: number;     // 総時間（分）
  goal: string;                // 学習ゴール
  prohibitedTopics?: string;   // 禁止事項・制約
  tone?: string;               // トーン・雰囲気
  outline: CurriculumSection[]; // カリキュラム内容
  createdAt: DateTime;         // 作成日時
  updatedAt: DateTime;         // 更新日時
}
```

### CurriculumSection

カリキュラムの各セクション：

```typescript
{
  title: string;          // セクションタイトル
  durationMinutes: number; // 所要時間（分）
  description: string;     // セクションの説明
  topics: string[];        // 主なトピック
}
```

## Getting Started

### Requirements

- Node.js 22 以上
- PostgreSQL 16 以上（Docker Compose 使用時は不要）
- OpenAI API キーまたは Anthropic API キー

### Setup Steps

#### 1. リポジトリのクローン

```bash
git clone https://github.com/yourusername/ai-education-curriculum-planner.git
cd ai-education-curriculum-planner
```

#### 2. 環境変数の設定

`.env.example` をコピーして `.env` を作成：

```bash
cp .env.example .env
```

`.env` を編集して必要な値を設定：

```env
# PostgreSQL URL
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/curriculum_planner?schema=public"

# AI Provider (openai または anthropic)
AI_PROVIDER="openai"

# API キー（どちらか一方または両方）
OPENAI_API_KEY="sk-..."
ANTHROPIC_API_KEY="sk-ant-..."
```

#### 3. Docker Compose で起動（推奨）

最も簡単な方法は Docker Compose を使用することです：

```bash
# PostgreSQL と アプリケーションを起動
docker compose up -d

# ログを確認
docker compose logs -f app
```

アプリケーションは http://localhost:3000 で起動します。

#### 4. ローカル開発環境でのセットアップ

Docker を使わない場合：

```bash
# 依存関係のインストール
npm install

# PostgreSQL を起動（別途必要）
# Docker で PostgreSQL だけ起動する場合：
docker compose up -d postgres

# データベースマイグレーション
npm run db:migrate

# シードデータの投入（オプション）
npm run db:seed

# 開発サーバーの起動
npm run dev
```

ブラウザで http://localhost:3000 を開きます。

### Available Scripts

- `npm run dev` - 開発サーバー起動（Turbopack）
- `npm run build` - プロダクションビルド
- `npm start` - プロダクションサーバー起動
- `npm test` - テスト実行
- `npm run lint` - ESLint でコードチェック
- `npm run db:migrate` - Prisma マイグレーション実行
- `npm run db:migrate:deploy` - プロダクション用マイグレーション
- `npm run db:seed` - シードデータ投入
- `npm run db:studio` - Prisma Studio で DB 管理
- `npm run db:reset` - DB リセット（データ削除）

## Example Flow

このアプリケーションは完全な垂直スライスを実装しています：

### 1. カリキュラムの作成

**UI**: トップページ `/`

フォームに以下を入力：
- 対象者レベル: 例）「プログラミング未経験のビジネスパーソン」
- 時間（分）: 例）90
- 学習ゴール: 例）「ChatGPT を使って日常業務を効率化できるようになる」
- 禁止事項（任意）: 例）「コーディング不要」
- トーン（任意）: 例）「カジュアルで実践的」

**API**: `POST /api/generate-plan`

AI がカリキュラムを生成し、データベースに保存します。

### 2. プラン一覧の閲覧

**UI**: プラン一覧ページ `/plans`

生成された全てのカリキュラムプランをカード形式で表示します。

**API**: `GET /api/plans?page=1&limit=10`

ページネーション対応でプランのリストを取得します。

### 3. プラン詳細の表示

**UI**: プラン詳細ページ `/plans/[id]`

選択したプランの詳細情報を表示：
- タイトル、対象者、総時間
- 学習ゴール
- セクションごとの時間配分とトピック

**API**: `GET /api/plans/[id]`

特定のプランを ID で取得します。

### 4. プランの更新

**API**: `PATCH /api/plans/[id]`

プランのタイトルや内容を更新できます。

```bash
curl -X PATCH http://localhost:3000/api/plans/[id] \
  -H "Content-Type: application/json" \
  -d '{"title": "更新されたタイトル"}'
```

### 5. プランの削除

**API**: `DELETE /api/plans/[id]`

不要になったプランを削除します。

```bash
curl -X DELETE http://localhost:3000/api/plans/[id]
```

## Demo Data

シードスクリプトで以下のサンプルプランが投入されます：

1. **ChatGPT活用入門セミナー**（90分）
   - 対象: プログラミング未経験のビジネスパーソン
   - ゴール: ChatGPT で日常業務を効率化

2. **データサイエンス基礎ワークショップ**（180分）
   - 対象: Python 基礎を理解している初級者
   - ゴール: pandas と matplotlib でデータ分析

3. **プロンプトエンジニアリング中級**（120分）
   - 対象: ChatGPT/GPT-4 を日常的に使っている中級者
   - ゴール: 高度なプロンプト技術の習得

シードデータを投入：

```bash
npm run db:seed
```

## API Endpoints

### Plans

- `POST /api/generate-plan` - 新しいカリキュラムを生成
- `GET /api/plans` - プラン一覧取得（ページネーション対応）
- `GET /api/plans/[id]` - 特定プランの取得
- `PATCH /api/plans/[id]` - プランの更新
- `DELETE /api/plans/[id]` - プランの削除

### レスポンス形式

すべての API は統一されたレスポンス形式を返します：

```typescript
// 成功時
{
  "success": true,
  "data": { ... }
}

// エラー時
{
  "success": false,
  "error": "エラーメッセージ",
  "details": { ... }  // オプション
}
```

## Project Structure

```
ai-education-curriculum-planner/
├── app/
│   ├── api/
│   │   ├── generate-plan/route.ts    # カリキュラム生成 API
│   │   └── plans/
│   │       ├── route.ts              # プラン一覧 API
│   │       └── [id]/route.ts         # プラン詳細・更新・削除 API
│   ├── plans/
│   │   ├── page.tsx                  # プラン一覧ページ
│   │   └── [id]/page.tsx             # プラン詳細ページ
│   ├── layout.tsx                    # ルートレイアウト
│   ├── page.tsx                      # トップページ（フォーム）
│   └── globals.css
├── components/
│   └── CurriculumForm.tsx            # フォームコンポーネント
├── lib/
│   ├── ai.ts                         # AI API 統合
│   ├── errors.ts                     # エラーハンドリング
│   ├── prisma.ts                     # Prisma クライアント
│   └── types.ts                      # 型定義
├── prisma/
│   ├── schema.prisma                 # DB スキーマ
│   ├── seed.ts                       # シードスクリプト
│   └── migrations/                   # マイグレーションファイル
├── __tests__/                        # テスト
│   └── lib/
│       ├── errors.test.ts
│       └── types.test.ts
├── docker-compose.yml                # Docker Compose 設定
├── Dockerfile                        # Docker イメージ定義
├── vitest.config.ts                  # Vitest 設定
├── .env.example                      # 環境変数のサンプル
└── package.json
```

## Testing

Vitest を使用したユニットテストを実装しています：

```bash
# テスト実行
npm test

# UI モードでテスト実行
npm run test:ui
```

現在のテストカバレッジ：
- エラーハンドリング（`lib/errors.ts`）
- 型定義（`lib/types.ts`）

## Deployment

### Docker を使用したデプロイ

```bash
# イメージのビルド
docker build -t curriculum-planner .

# コンテナの起動
docker run -p 3000:3000 \
  -e DATABASE_URL="..." \
  -e OPENAI_API_KEY="..." \
  curriculum-planner
```

### Vercel へのデプロイ

1. PostgreSQL データベースを用意（Supabase, Neon など）
2. Vercel プロジェクトを作成
3. 環境変数を設定
4. デプロイ

```bash
vercel deploy
```

## Future Extensions

以下の機能拡張を検討中：

- **PDF エクスポート**: カリキュラムを PDF でダウンロード
- **テンプレート機能**: よく使うカリキュラムをテンプレート化
- **コラボレーション**: 複数人でカリキュラムを共同編集
- **フィードバック機能**: 実施後のフィードバックを記録
- **AIによる最適化**: 過去のフィードバックを元に改善提案
- **認証機能**: ユーザーアカウントと権限管理
- **カテゴリ・タグ**: プランの分類と検索機能
- **スケジュール管理**: 実施日程の管理
- **参加者管理**: 受講者リストと出席管理

## Troubleshooting

### データベース接続エラー

`DATABASE_URL` が正しく設定されているか確認してください。PostgreSQL が起動していることも確認してください。

```bash
# Docker Compose で PostgreSQL を起動
docker compose up -d postgres

# 接続確認
npx prisma db pull
```

### AI API エラー

- `AI_PROVIDER` が `openai` または `anthropic` に設定されているか確認
- 対応する API キーが正しく設定されているか確認
- API キーの利用制限や残高を確認

### マイグレーションエラー

データベーススキーマに問題がある場合：

```bash
# DB をリセット（データが削除されます）
npm run db:reset

# マイグレーションを再実行
npm run db:migrate
```

## Contributing

Issue や Pull Request を歓迎します！

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT

---

**Built with ❤️ for educators and learners**
