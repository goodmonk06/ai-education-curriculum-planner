'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CurriculumForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    targetAudience: '',
    durationMinutes: 60,
    goal: '',
    prohibitedTopics: '',
    tone: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'カリキュラムの生成に失敗しました');
      }

      // 成功したら詳細ページへリダイレクト
      router.push(`/plans/${data.data?.planId || data.planId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '予期しないエラーが発生しました');
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="targetAudience" className="block text-sm font-medium mb-2">
          対象者レベル <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="targetAudience"
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="例: プログラミング初心者、データサイエンティスト候補生"
          value={formData.targetAudience}
          onChange={(e) =>
            setFormData({ ...formData, targetAudience: e.target.value })
          }
          disabled={isLoading}
        />
      </div>

      <div>
        <label htmlFor="durationMinutes" className="block text-sm font-medium mb-2">
          時間（分） <span className="text-red-500">*</span>
        </label>
        <input
          type="number"
          id="durationMinutes"
          required
          min="10"
          max="480"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          value={formData.durationMinutes}
          onChange={(e) =>
            setFormData({ ...formData, durationMinutes: parseInt(e.target.value) })
          }
          disabled={isLoading}
        />
      </div>

      <div>
        <label htmlFor="goal" className="block text-sm font-medium mb-2">
          学習ゴール <span className="text-red-500">*</span>
        </label>
        <textarea
          id="goal"
          required
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="例: ChatGPTを使った業務効率化の基礎を理解し、実際に簡単なプロンプトを書けるようになる"
          value={formData.goal}
          onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
          disabled={isLoading}
        />
      </div>

      <div>
        <label htmlFor="prohibitedTopics" className="block text-sm font-medium mb-2">
          禁止事項・注意点（任意）
        </label>
        <textarea
          id="prohibitedTopics"
          rows={3}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="例: コーディング不要、数学的な説明は最小限に"
          value={formData.prohibitedTopics}
          onChange={(e) =>
            setFormData({ ...formData, prohibitedTopics: e.target.value })
          }
          disabled={isLoading}
        />
      </div>

      <div>
        <label htmlFor="tone" className="block text-sm font-medium mb-2">
          トーン・雰囲気（任意）
        </label>
        <input
          type="text"
          id="tone"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="例: カジュアル、実践的、対話形式"
          value={formData.tone}
          onChange={(e) => setFormData({ ...formData, tone: e.target.value })}
          disabled={isLoading}
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? (
          <span className="flex items-center justify-center">
            <svg
              className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            生成中...
          </span>
        ) : (
          'カリキュラムを生成'
        )}
      </button>
    </form>
  );
}
