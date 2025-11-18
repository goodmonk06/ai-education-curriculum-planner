import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const samplePlans = [
  {
    title: 'ChatGPT活用入門セミナー',
    targetAudience: 'プログラミング未経験のビジネスパーソン',
    durationMinutes: 90,
    goal: 'ChatGPTを使って日常業務を効率化できるようになる',
    prohibitedTopics: 'コーディング不要、技術的な詳細は最小限に',
    tone: 'カジュアルで実践的',
    outline: [
      {
        title: 'ChatGPTとは？',
        durationMinutes: 15,
        description: 'ChatGPTの基本概念と活用シーンの紹介',
        topics: [
          'AIとChatGPTの違い',
          '業務での活用例',
          'アカウント作成の手順',
        ],
      },
      {
        title: '効果的なプロンプトの書き方',
        durationMinutes: 20,
        description: '良いプロンプトを書くための基本テクニック',
        topics: [
          '具体的な指示の重要性',
          'コンテキストの提供方法',
          'NG例とOK例の比較',
        ],
      },
      {
        title: '実践：メール作成を自動化',
        durationMinutes: 25,
        description: 'メール文面の自動生成ハンズオン',
        topics: [
          'ビジネスメールのテンプレート化',
          'トーンの調整方法',
          '個別カスタマイズのコツ',
        ],
      },
      {
        title: '実践：データ分析レポート作成',
        durationMinutes: 20,
        description: 'データから洞察を得るプロンプト実習',
        topics: [
          'CSVデータの読み込み',
          '分析結果の要約',
          'レポート形式への整形',
        ],
      },
      {
        title: 'まとめとQ&A',
        durationMinutes: 10,
        description: '学習内容の振り返りと質疑応答',
        topics: [
          '本日のポイント振り返り',
          'さらなる学習リソース',
          '質疑応答',
        ],
      },
    ],
  },
  {
    title: 'データサイエンス基礎ワークショップ',
    targetAudience: 'Python基礎を理解している初級者',
    durationMinutes: 180,
    goal: 'pandasとmatplotlibを使ったデータ分析の基礎を習得する',
    tone: 'ハンズオン形式で実践的',
    outline: [
      {
        title: 'データサイエンスの概要',
        durationMinutes: 20,
        description: 'データサイエンスの全体像とツールの紹介',
        topics: [
          'データサイエンスのワークフロー',
          'Python エコシステム',
          '今日使うライブラリの紹介',
        ],
      },
      {
        title: 'pandas基礎',
        durationMinutes: 40,
        description: 'DataFrameの基本操作を学ぶ',
        topics: [
          'DataFrameの作成と読み込み',
          '行と列の選択',
          'フィルタリングと並び替え',
          '基本的な集計関数',
        ],
      },
      {
        title: 'データのクレンジングと前処理',
        durationMinutes: 40,
        description: '実データを扱うための準備',
        topics: [
          '欠損値の処理',
          '重複データの削除',
          'データ型の変換',
          '異常値の検出',
        ],
      },
      {
        title: 'データの可視化',
        durationMinutes: 40,
        description: 'matplotlibでグラフを作成',
        topics: [
          '折れ線グラフと棒グラフ',
          '散布図とヒストグラム',
          'グラフのカスタマイズ',
          '複数グラフの配置',
        ],
      },
      {
        title: '総合演習：実データ分析',
        durationMinutes: 30,
        description: '実際のデータセットで分析を行う',
        topics: [
          'データの読み込みから可視化まで',
          '分析結果の解釈',
          'レポートの作成',
        ],
      },
      {
        title: 'まとめと次のステップ',
        durationMinutes: 10,
        description: '学習内容の振り返りと今後の学習方針',
        topics: [
          '本日の振り返り',
          '機械学習への展開',
          'おすすめリソース',
        ],
      },
    ],
  },
  {
    title: 'プロンプトエンジニアリング中級',
    targetAudience: 'ChatGPT/GPT-4を日常的に使っている中級者',
    durationMinutes: 120,
    goal: '高度なプロンプト技術を習得し、複雑なタスクを自動化できるようになる',
    tone: '実践的かつ技術的',
    outline: [
      {
        title: 'プロンプトエンジニアリングの基礎復習',
        durationMinutes: 15,
        description: '基本原則の確認と中級者向けの概要',
        topics: [
          '基本原則のおさらい',
          '中級テクニックの全体像',
          'Few-shot learningとは',
        ],
      },
      {
        title: 'Chain of Thought プロンプティング',
        durationMinutes: 25,
        description: '段階的思考を引き出すテクニック',
        topics: [
          'CoTの原理と効果',
          '実例：複雑な問題解決',
          'Zero-shot CoT vs Few-shot CoT',
        ],
      },
      {
        title: 'ロールプレイと視点の設定',
        durationMinutes: 20,
        description: 'AIに特定の役割を与える技術',
        topics: [
          '専門家ペルソナの設定',
          '複数視点からの分析',
          '創造的な出力の引き出し方',
        ],
      },
      {
        title: 'コンテキストウィンドウの最適化',
        durationMinutes: 20,
        description: '大量の情報を効率的に扱う',
        topics: [
          'トークン数の管理',
          '重要情報の優先順位付け',
          '長文ドキュメントの要約技術',
        ],
      },
      {
        title: 'プロンプトチェーンとワークフロー',
        durationMinutes: 30,
        description: '複数のプロンプトを連携させる',
        topics: [
          '段階的タスク分解',
          '中間出力の活用',
          'API連携の基礎',
        ],
      },
      {
        title: '総合演習とベストプラクティス',
        durationMinutes: 10,
        description: '実践的な課題に取り組む',
        topics: [
          '複雑なタスクの自動化',
          'エラーハンドリング',
          'プロンプトライブラリの構築',
        ],
      },
    ],
  },
];

async function main() {
  console.log('Start seeding...');

  for (const plan of samplePlans) {
    const created = await prisma.curriculumPlan.create({
      data: plan,
    });
    console.log(`Created plan with id: ${created.id} - ${created.title}`);
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
