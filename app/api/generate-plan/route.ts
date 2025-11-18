import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { generateCurriculumPlan } from '@/lib/ai';
import { handleError } from '@/lib/errors';
import { ApiResponse, CurriculumPlanResponse } from '@/lib/types';

const generatePlanSchema = z.object({
  targetAudience: z.string().min(1, '対象者を入力してください'),
  durationMinutes: z.number().min(10, '時間は10分以上を指定してください'),
  goal: z.string().min(1, 'ゴールを入力してください'),
  prohibitedTopics: z.string().optional(),
  tone: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // バリデーション
    const validatedData = generatePlanSchema.parse(body);

    // AI でカリキュラムプラン生成
    const { title, outline } = await generateCurriculumPlan(validatedData);

    // DB に保存
    const plan = await prisma.curriculumPlan.create({
      data: {
        title,
        targetAudience: validatedData.targetAudience,
        durationMinutes: validatedData.durationMinutes,
        goal: validatedData.goal,
        prohibitedTopics: validatedData.prohibitedTopics,
        tone: validatedData.tone,
        outline: outline as any, // Prisma JsonValue
      },
    });

    return NextResponse.json<ApiResponse<{ planId: string; plan: CurriculumPlanResponse }>>(
      {
        success: true,
        data: {
          planId: plan.id,
          plan: {
            id: plan.id,
            title: plan.title,
            targetAudience: plan.targetAudience,
            durationMinutes: plan.durationMinutes,
            goal: plan.goal,
            prohibitedTopics: plan.prohibitedTopics,
            tone: plan.tone,
            outline: outline,
            createdAt: plan.createdAt.toISOString(),
            updatedAt: plan.updatedAt.toISOString(),
          },
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleError(error);
  }
}
