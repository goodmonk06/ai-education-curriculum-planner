import { logger } from '../logger';

/**
 * Notification Adapter Interface
 * Implement this to connect to email services, SMS, push notifications, etc.
 */
export interface INotificationAdapter {
  sendSessionScheduledNotification(params: {
    sessionId: string;
    instructorId: string;
    scheduledDate: string;
  }): Promise<void>;

  sendFeedbackRequest(params: { sessionId: string }): Promise<void>;

  sendLowRatingAlert(params: {
    feedbackId: string;
    sessionId: string;
    rating: number;
  }): Promise<void>;

  sendSessionReminder(params: {
    sessionId: string;
    recipientEmail: string;
    hoursUntilSession: number;
  }): Promise<void>;
}

/**
 * Default stub implementation (logs notifications instead of sending)
 */
class StubNotificationAdapter implements INotificationAdapter {
  async sendSessionScheduledNotification(params: {
    sessionId: string;
    instructorId: string;
    scheduledDate: string;
  }): Promise<void> {
    logger.info('[STUB] Session scheduled notification', params);
    // In production: integrate with SendGrid, AWS SES, Twilio, etc.
  }

  async sendFeedbackRequest(params: { sessionId: string }): Promise<void> {
    logger.info('[STUB] Feedback request notification', params);
    // In production: send email/SMS to participants
  }

  async sendLowRatingAlert(params: {
    feedbackId: string;
    sessionId: string;
    rating: number;
  }): Promise<void> {
    logger.warn('[STUB] Low rating alert notification', params);
    // In production: alert admins/managers
  }

  async sendSessionReminder(params: {
    sessionId: string;
    recipientEmail: string;
    hoursUntilSession: number;
  }): Promise<void> {
    logger.info('[STUB] Session reminder notification', params);
    // In production: send reminder emails
  }
}

// Global adapter instance (can be swapped)
export let notificationAdapter: INotificationAdapter = new StubNotificationAdapter();

/**
 * Set a custom notification adapter
 */
export function setNotificationAdapter(adapter: INotificationAdapter) {
  notificationAdapter = adapter;
  logger.info('Notification adapter updated');
}
