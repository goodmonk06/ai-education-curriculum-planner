import type { DomainEvent } from '../types';
import { logger } from '../logger';

type EventHandler<T extends DomainEvent = DomainEvent> = (event: T) => Promise<void> | void;

class EventBus {
  private handlers: Map<string, Set<EventHandler>> = new Map();
  private eventHistory: DomainEvent[] = [];
  private readonly maxHistorySize = 1000;

  /**
   * Subscribe to a specific event type
   */
  on<T extends DomainEvent>(eventType: T['type'], handler: EventHandler<T>) {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, new Set());
    }

    this.handlers.get(eventType)!.add(handler as EventHandler);

    logger.debug(`Event handler registered for: ${eventType}`);

    // Return unsubscribe function
    return () => {
      this.off(eventType, handler);
    };
  }

  /**
   * Unsubscribe from a specific event type
   */
  off<T extends DomainEvent>(eventType: T['type'], handler: EventHandler<T>) {
    const handlers = this.handlers.get(eventType);
    if (handlers) {
      handlers.delete(handler as EventHandler);
      if (handlers.size === 0) {
        this.handlers.delete(eventType);
      }
      logger.debug(`Event handler unregistered for: ${eventType}`);
    }
  }

  /**
   * Publish an event to all subscribed handlers
   */
  async publish(event: DomainEvent) {
    // Add to history
    this.eventHistory.push(event);
    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory = this.eventHistory.slice(-this.maxHistorySize);
    }

    logger.info(`Event published: ${event.type}`, {
      eventId: event.id,
      aggregateId: event.aggregateId,
    });

    const handlers = this.handlers.get(event.type);
    if (!handlers || handlers.size === 0) {
      logger.debug(`No handlers registered for event: ${event.type}`);
      return;
    }

    // Execute all handlers
    const promises = Array.from(handlers).map(async (handler) => {
      try {
        await handler(event);
      } catch (error) {
        logger.error(
          `Error in event handler for ${event.type}`,
          error as Error,
          {
            eventId: event.id,
            aggregateId: event.aggregateId,
          }
        );
        // Don't throw - we want other handlers to still execute
      }
    });

    await Promise.all(promises);
  }

  /**
   * Get event history (for debugging)
   */
  getHistory(): DomainEvent[] {
    return [...this.eventHistory];
  }

  /**
   * Clear event history
   */
  clearHistory() {
    this.eventHistory = [];
  }

  /**
   * Get all registered event types
   */
  getRegisteredEventTypes(): string[] {
    return Array.from(this.handlers.keys());
  }

  /**
   * Get handler count for an event type
   */
  getHandlerCount(eventType: string): number {
    return this.handlers.get(eventType)?.size || 0;
  }
}

// Global event bus instance
export const eventBus = new EventBus();

// Helper to create events with generated ID and timestamp
export function createEvent<T extends DomainEvent>(
  type: T['type'],
  aggregateId: string,
  data: T['data']
): T {
  return {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    type,
    aggregateId,
    data,
  } as T;
}
