import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { handleError, AppError } from '@/lib/errors';
import { ApiResponse, CurriculumPlanResponse, CurriculumSection } from '@/lib/types';

const updatePlanSchema = z.object({
  title: z.string().min(1).optional(),
  targetAudience: z.string().min(1).optional(),
  durationMinutes: z.number().min(10).optional(),
  goal: z.string().min(1).optional(),
  prohibitedTopics: z.string().optional(),
  tone: z.string().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const plan = await prisma.curriculumPlan.findUnique({
      where: { id },
    });

    if (!plan) {
      throw new AppError(404, 'プランが見つかりません');
    }

    const planResponse: CurriculumPlanResponse = {
      id: plan.id,
      title: plan.title,
      targetAudience: plan.targetAudience,
      durationMinutes: plan.durationMinutes,
      goal: plan.goal,
      prohibitedTopics: plan.prohibitedTopics,
      tone: plan.tone,
      outline: plan.outline as CurriculumSection[],
      createdAt: plan.createdAt.toISOString(),
      updatedAt: plan.updatedAt.toISOString(),
    };

    return NextResponse.json<ApiResponse<{ plan: CurriculumPlanResponse }>>({
      success: true,
      data: { plan: planResponse },
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // バリデーション
    const validatedData = updatePlanSchema.parse(body);

    const plan = await prisma.curriculumPlan.update({
      where: { id },
      data: validatedData,
    });

    const planResponse: CurriculumPlanResponse = {
      id: plan.id,
      title: plan.title,
      targetAudience: plan.targetAudience,
      durationMinutes: plan.durationMinutes,
      goal: plan.goal,
      prohibitedTopics: plan.prohibitedTopics,
      tone: plan.tone,
      outline: plan.outline as CurriculumSection[],
      createdAt: plan.createdAt.toISOString(),
      updatedAt: plan.updatedAt.toISOString(),
    };

    return NextResponse.json<ApiResponse<{ plan: CurriculumPlanResponse }>>({
      success: true,
      data: { plan: planResponse },
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.curriculumPlan.delete({
      where: { id },
    });

    return NextResponse.json<ApiResponse>({
      success: true,
    });
  } catch (error) {
    return handleError(error);
  }
}
