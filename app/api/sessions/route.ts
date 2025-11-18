import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { handleError } from '@/lib/errors';
import { ApiResponse, SessionResponse, DifficultyLevel } from '@/lib/types';
import { logger } from '@/lib/logger';
import { metrics } from '@/lib/metrics';
import { eventBus, createEvent } from '@/lib/events';
import type { SessionScheduledEvent } from '@/lib/types';

const createSessionSchema = z.object({
  curriculumPlanId: z.string().min(1),
  instructorId: z.string().min(1),
  scheduledDate: z.string().datetime(),
  location: z.string().optional(),
  isOnline: z.boolean().default(false),
  meetingUrl: z.string().url().optional(),
  expectedParticipants: z.number().int().positive().optional(),
  notes: z.string().optional(),
});

const listSessionsSchema = z.object({
  page: z.string().optional().transform((v) => parseInt(v || '1')),
  limit: z.string().optional().transform((v) => parseInt(v || '20')),
  status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).optional(),
  instructorId: z.string().optional(),
  curriculumPlanId: z.string().optional(),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
});

export async function POST(request: NextRequest) {
  const requestId = crypto.randomUUID();
  const requestLogger = logger.withCorrelationId(requestId);
  const startTime = Date.now();

  try {
    requestLogger.info('Creating new session');

    const body = await request.json();
    const validatedData = createSessionSchema.parse(body);

    // Verify curriculum plan exists
    const plan = await prisma.curriculumPlan.findUnique({
      where: { id: validatedData.curriculumPlanId },
    });
    if (!plan) {
      requestLogger.warn('Curriculum plan not found', { planId: validatedData.curriculumPlanId });
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Curriculum plan not found' },
        { status: 404 }
      );
    }

    // Verify instructor exists
    const instructor = await prisma.instructor.findUnique({
      where: { id: validatedData.instructorId },
    });
    if (!instructor) {
      requestLogger.warn('Instructor not found', { instructorId: validatedData.instructorId });
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Instructor not found' },
        { status: 404 }
      );
    }

    // Create session
    const session = await prisma.session.create({
      data: {
        curriculumPlanId: validatedData.curriculumPlanId,
        instructorId: validatedData.instructorId,
        scheduledDate: new Date(validatedData.scheduledDate),
        location: validatedData.location,
        isOnline: validatedData.isOnline,
        meetingUrl: validatedData.meetingUrl,
        expectedParticipants: validatedData.expectedParticipants,
        notes: validatedData.notes,
        status: 'SCHEDULED',
      },
      include: {
        curriculumPlan: true,
        instructor: true,
      },
    });

    requestLogger.info('Session created successfully', { sessionId: session.id });

    // Emit event
    const event = createEvent<SessionScheduledEvent>(
      'session.scheduled',
      session.id,
      {
        sessionId: session.id,
        planId: session.curriculumPlanId,
        instructorId: session.instructorId,
        scheduledDate: session.scheduledDate.toISOString(),
      }
    );
    await eventBus.publish(event);

    // Record metrics
    const duration = Date.now() - startTime;
    metrics.recordApiDuration('/api/sessions', 'POST', duration, 201);
    metrics.recordApiRequest('/api/sessions', 'POST', 201);

    const response: SessionResponse = {
      id: session.id,
      curriculumPlanId: session.curriculumPlanId,
      instructorId: session.instructorId,
      scheduledDate: session.scheduledDate.toISOString(),
      actualStartTime: session.actualStartTime?.toISOString() || null,
      actualEndTime: session.actualEndTime?.toISOString() || null,
      location: session.location,
      isOnline: session.isOnline,
      meetingUrl: session.meetingUrl,
      expectedParticipants: session.expectedParticipants,
      actualParticipants: session.actualParticipants,
      status: session.status as any,
      notes: session.notes,
      createdAt: session.createdAt.toISOString(),
      updatedAt: session.updatedAt.toISOString(),
    };

    return NextResponse.json<ApiResponse<{ session: SessionResponse }>>(
      {
        success: true,
        data: { session: response },
      },
      { status: 201 }
    );
  } catch (error) {
    const duration = Date.now() - startTime;
    metrics.recordApiDuration('/api/sessions', 'POST', duration, 500);
    metrics.recordApiRequest('/api/sessions', 'POST', 500);
    return handleError(error);
  }
}

export async function GET(request: NextRequest) {
  const requestId = crypto.randomUUID();
  const requestLogger = logger.withCorrelationId(requestId);
  const startTime = Date.now();

  try {
    requestLogger.info('Listing sessions');

    const { searchParams } = new URL(request.url);
    const params = Object.fromEntries(searchParams.entries());

    const validatedParams = listSessionsSchema.parse(params);

    const { page, limit, status, instructorId, curriculumPlanId, fromDate, toDate } =
      validatedParams;
    const skip = (page - 1) * limit;

    // Build filter
    const where: any = {};
    if (status) where.status = status;
    if (instructorId) where.instructorId = instructorId;
    if (curriculumPlanId) where.curriculumPlanId = curriculumPlanId;
    if (fromDate || toDate) {
      where.scheduledDate = {};
      if (fromDate) where.scheduledDate.gte = new Date(fromDate);
      if (toDate) where.scheduledDate.lte = new Date(toDate);
    }

    const [sessions, total] = await Promise.all([
      prisma.session.findMany({
        where,
        skip,
        take: limit,
        orderBy: { scheduledDate: 'desc' },
        include: {
          curriculumPlan: true,
          instructor: true,
        },
      }),
      prisma.session.count({ where }),
    ]);

    requestLogger.info('Sessions retrieved', { count: sessions.length, total });

    const sessionsResponse: SessionResponse[] = sessions.map((session) => ({
      id: session.id,
      curriculumPlanId: session.curriculumPlanId,
      instructorId: session.instructorId,
      scheduledDate: session.scheduledDate.toISOString(),
      actualStartTime: session.actualStartTime?.toISOString() || null,
      actualEndTime: session.actualEndTime?.toISOString() || null,
      location: session.location,
      isOnline: session.isOnline,
      meetingUrl: session.meetingUrl,
      expectedParticipants: session.expectedParticipants,
      actualParticipants: session.actualParticipants,
      status: session.status as any,
      notes: session.notes,
      createdAt: session.createdAt.toISOString(),
      updatedAt: session.updatedAt.toISOString(),
    }));

    const duration = Date.now() - startTime;
    metrics.recordApiDuration('/api/sessions', 'GET', duration, 200);
    metrics.recordApiRequest('/api/sessions', 'GET', 200);

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        sessions: sessionsResponse,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    const duration = Date.now() - startTime;
    metrics.recordApiDuration('/api/sessions', 'GET', duration, 500);
    metrics.recordApiRequest('/api/sessions', 'GET', 500);
    return handleError(error);
  }
}
