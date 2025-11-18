import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { handleError } from '@/lib/errors';
import { ApiResponse, CurriculumPlanResponse, CurriculumSection } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    const [plans, total] = await Promise.all([
      prisma.curriculumPlan.findMany({
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.curriculumPlan.count(),
    ]);

    const plansResponse: CurriculumPlanResponse[] = plans.map((plan) => ({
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
    }));

    return NextResponse.json<ApiResponse<{
      plans: CurriculumPlanResponse[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    }>>({
      success: true,
      data: {
        plans: plansResponse,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    return handleError(error);
  }
}
