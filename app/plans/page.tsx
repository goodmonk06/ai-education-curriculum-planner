import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export default async function PlansPage() {
  const plans = await prisma.curriculumPlan.findMany({
    orderBy: { createdAt: 'desc' },
    take: 20,
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <Link
              href="/"
              className="text-blue-600 hover:text-blue-800 mb-4 inline-block"
            >
              ← 新しいプランを作成
            </Link>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              カリキュラムプラン一覧
            </h1>
            <p className="text-gray-600">
              これまでに生成されたカリキュラムプランの一覧です
            </p>
          </div>

          {/* Plans Grid */}
          {plans.length === 0 ? (
            <div className="bg-white rounded-xl shadow-lg p-12 text-center">
              <p className="text-gray-500 text-lg mb-4">
                まだカリキュラムプランがありません
              </p>
              <Link
                href="/"
                className="inline-block bg-blue-600 text-white py-3 px-8 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                最初のプランを作成
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {plans.map((plan) => {
                const outline = plan.outline as any[];
                const totalDuration = outline.reduce(
                  (sum, section) => sum + (section.durationMinutes || 0),
                  0
                );

                return (
                  <Link
                    key={plan.id}
                    href={`/plans/${plan.id}`}
                    className="block bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow p-6 group"
                  >
                    <h2 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                      {plan.title}
                    </h2>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-gray-600">
                        <span className="font-medium mr-2">対象者:</span>
                        <span className="line-clamp-1">{plan.targetAudience}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <span className="font-medium mr-2">時間:</span>
                        <span>{totalDuration}分</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <span className="font-medium mr-2">セクション数:</span>
                        <span>{outline.length}</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 line-clamp-2 mb-4">
                      {plan.goal}
                    </p>
                    <div className="text-xs text-gray-400">
                      作成日: {new Date(plan.createdAt).toLocaleDateString('ja-JP')}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
