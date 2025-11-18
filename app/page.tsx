import CurriculumForm from '@/components/CurriculumForm';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              AI教育カリキュラムプランナー
            </h1>
            <p className="text-lg text-gray-600">
              受講者の属性とゴールを入力するだけで、最適なカリキュラム案を自動生成します
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8">
            <CurriculumForm />
          </div>

          <div className="mt-8 text-center text-sm text-gray-500">
            <p>OpenAI または Anthropic の API を使用してカリキュラムを生成します</p>
          </div>
        </div>
      </div>
    </div>
  );
}
