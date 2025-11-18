import { describe, it, expect } from 'vitest';
import type { CurriculumSection, CurriculumPlanResponse, ApiResponse } from '@/lib/types';

describe('Type definitions', () => {
  it('should validate CurriculumSection structure', () => {
    const section: CurriculumSection = {
      title: 'Introduction to AI',
      durationMinutes: 30,
      description: 'Basic concepts of AI',
      topics: ['Machine Learning', 'Deep Learning'],
    };

    expect(section.title).toBe('Introduction to AI');
    expect(section.durationMinutes).toBe(30);
    expect(section.topics).toHaveLength(2);
  });

  it('should validate CurriculumPlanResponse structure', () => {
    const plan: CurriculumPlanResponse = {
      id: '123',
      title: 'AI Basics',
      targetAudience: 'Beginners',
      durationMinutes: 90,
      goal: 'Learn AI fundamentals',
      outline: [
        {
          title: 'Introduction',
          durationMinutes: 30,
          description: 'Getting started',
          topics: ['Overview'],
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    expect(plan.id).toBe('123');
    expect(plan.outline).toHaveLength(1);
    expect(plan.outline[0].title).toBe('Introduction');
  });

  it('should validate ApiResponse structure for success', () => {
    const response: ApiResponse<{ message: string }> = {
      success: true,
      data: { message: 'Operation successful' },
    };

    expect(response.success).toBe(true);
    expect(response.data?.message).toBe('Operation successful');
    expect(response.error).toBeUndefined();
  });

  it('should validate ApiResponse structure for error', () => {
    const response: ApiResponse = {
      success: false,
      error: 'Something went wrong',
      details: { field: 'email' },
    };

    expect(response.success).toBe(false);
    expect(response.error).toBe('Something went wrong');
    expect(response.data).toBeUndefined();
  });
});
