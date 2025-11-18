import type {
  SessionScheduledEvent,
  SessionCompletedEvent,
  FeedbackReceivedEvent,
  CurriculumPlanCreatedEvent,
} from '../types';
import { eventBus } from './EventBus';
import { logger } from '../logger';
import { metrics } from '../metrics';
import { notificationAdapter } from '../adapters/NotificationAdapter';
import { analyticsAdapter } from '../adapters/AnalyticsAdapter';

/**
 * Register all default event handlers
 */
export function registerDefaultEventHandlers() {
  // Session scheduled -> Send notification
  eventBus.on<SessionScheduledEvent>('session.scheduled', async (event) => {
    logger.info('Handling session.scheduled event', { sessionId: event.data.sessionId });

    // Send notification to instructor
    await notificationAdapter.sendSessionScheduledNotification({
      sessionId: event.data.sessionId,
      instructorId: event.data.instructorId,
      scheduledDate: event.data.scheduledDate,
    });

    // Track analytics
    await analyticsAdapter.trackEvent('session_scheduled', {
      sessionId: event.data.sessionId,
      planId: event.data.planId,
    });

    // Record metrics
    metrics.recordSessionScheduled();
  });

  // Session completed -> Request feedback
  eventBus.on<SessionCompletedEvent>('session.completed', async (event) => {
    logger.info('Handling session.completed event', { sessionId: event.data.sessionId });

    // Send feedback request notification
    await notificationAdapter.sendFeedbackRequest({
      sessionId: event.data.sessionId,
    });

    // Track analytics
    await analyticsAdapter.trackEvent('session_completed', {
      sessionId: event.data.sessionId,
      participants: event.data.actualParticipants,
    });
  });

  // Feedback received -> Update metrics
  eventBus.on<FeedbackReceivedEvent>('feedback.received', async (event) => {
    logger.info('Handling feedback.received event', { feedbackId: event.data.feedbackId });

    // Record metrics
    metrics.recordFeedbackReceived(event.data.overallRating);

    // Track analytics
    await analyticsAdapter.trackEvent('feedback_received', {
      feedbackId: event.data.feedbackId,
      sessionId: event.data.sessionId,
      rating: event.data.overallRating,
    });

    // If rating is low, notify administrators
    if (event.data.overallRating <= 2) {
      await notificationAdapter.sendLowRatingAlert({
        feedbackId: event.data.feedbackId,
        sessionId: event.data.sessionId,
        rating: event.data.overallRating,
      });
    }
  });

  // Plan created -> Track analytics
  eventBus.on<CurriculumPlanCreatedEvent>('curriculum_plan.created', async (event) => {
    logger.info('Handling curriculum_plan.created event', { planId: event.data.planId });

    // Track analytics
    await analyticsAdapter.trackEvent('plan_created', {
      planId: event.data.planId,
      title: event.data.title,
      category: event.data.category,
    });

    // Record metrics
    metrics.recordPlanCreated(event.data.category);
  });

  logger.info('Default event handlers registered');
}
