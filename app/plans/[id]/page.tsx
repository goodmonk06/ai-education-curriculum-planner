import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';

interface CurriculumSection {
  title: string;
  durationMinutes: number;
  description: string;
  topics: string[];
}

export default async function PlanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const plan = await prisma.curriculumPlan.findUnique({
    where: { id },
  });

  if (!plan) {
    notFound();
  }

  const outline = plan.outline as CurriculumSection[];
  const totalDuration = outline.reduce(
    (sum, section) => sum + section.durationMinutes,
    0
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* ヘッダー */}
          <div className="mb-8">
            <Link
              href="/"
              className="text-blue-600 hover:text-blue-800 mb-4 inline-block"
            >
              ← 新しいプランを作成
            </Link>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {plan.title}
            </h1>
            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
              <div className="bg-white px-4 py-2 rounded-lg shadow">
                <span className="font-medium">対象者:</span> {plan.targetAudience}
              </div>
              <div className="bg-white px-4 py-2 rounded-lg shadow">
                <span className="font-medium">総時間:</span> {totalDuration}分
              </div>
              <div className="bg-white px-4 py-2 rounded-lg shadow">
                <span className="font-medium">作成日:</span>{' '}
                {new Date(plan.createdAt).toLocaleDateString('ja-JP')}
              </div>
            </div>
          </div>

          {/* ゴール */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">学習ゴール</h2>
            <p className="text-gray-700">{plan.goal}</p>
          </div>

          {/* 禁止事項・トーン */}
          {(plan.prohibitedTopics || plan.tone) && (
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-3">
                カリキュラム設計の条件
              </h2>
              {plan.prohibitedTopics && (
                <div className="mb-3">
                  <span className="font-medium text-gray-700">禁止事項:</span>{' '}
                  <span className="text-gray-600">{plan.prohibitedTopics}</span>
                </div>
              )}
              {plan.tone && (
                <div>
                  <span className="font-medium text-gray-700">トーン:</span>{' '}
                  <span className="text-gray-600">{plan.tone}</span>
                </div>
              )}
            </div>
          )}

          {/* カリキュラム内容 */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">カリキュラム内容</h2>
            {outline.map((section, index) => (
              <div
                key={index}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="bg-blue-600 text-white text-sm font-bold px-3 py-1 rounded">
                        {index + 1}
                      </span>
                      <h3 className="text-xl font-bold text-gray-900">
                        {section.title}
                      </h3>
                    </div>
                    <p className="text-gray-700 mb-4">{section.description}</p>
                  </div>
                  <div className="ml-4 bg-indigo-50 px-4 py-2 rounded-lg">
                    <div className="text-sm text-gray-600">時間</div>
                    <div className="text-2xl font-bold text-indigo-600">
                      {section.durationMinutes}
                      <span className="text-sm font-normal">分</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                    主なトピック
                  </h4>
                  <ul className="space-y-1">
                    {section.topics.map((topic, topicIndex) => (
                      <li
                        key={topicIndex}
                        className="flex items-start text-gray-600"
                      >
                        <span className="mr-2">•</span>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          {/* フッター */}
          <div className="mt-12 text-center">
            <Link
              href="/"
              className="inline-block bg-blue-600 text-white py-3 px-8 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              新しいカリキュラムを作成
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
