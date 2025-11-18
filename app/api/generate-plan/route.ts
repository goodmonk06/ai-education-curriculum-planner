import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { generateCurriculumPlan } from '@/lib/ai';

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

    return NextResponse.json(
      {
        success: true,
        planId: plan.id,
        plan: {
          id: plan.id,
          title: plan.title,
          outline: plan.outline,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error generating plan:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: '入力データが不正です', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'カリキュラムプランの生成に失敗しました' },
      { status: 500 }
    );
  }
}
