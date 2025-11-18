interface MetricLabels {
  [key: string]: string | number;
}

interface MetricEntry {
  name: string;
  value: number;
  labels?: MetricLabels;
  timestamp: string;
  type: 'counter' | 'gauge' | 'histogram';
}

class MetricsCollector {
  private metrics: MetricEntry[] = [];
  private readonly maxMetrics = 10000; // Keep last 10k metrics in memory

  private addMetric(metric: MetricEntry) {
    this.metrics.push(metric);

    // Keep memory bounded
    if (this.metrics.length > this.maxMetrics) {
      this.metrics = this.metrics.slice(-this.maxMetrics);
    }

    // In production, send to metrics service (Prometheus, DataDog, CloudWatch, etc.)
    if (process.env.NODE_ENV === 'production') {
      // TODO: Send to external metrics service
    }
  }

  /**
   * Record a counter metric (monotonically increasing)
   */
  recordCounter(name: string, value: number = 1, labels?: MetricLabels) {
    this.addMetric({
      name,
      value,
      labels,
      timestamp: new Date().toISOString(),
      type: 'counter',
    });
  }

  /**
   * Record a gauge metric (can go up or down)
   */
  recordGauge(name: string, value: number, labels?: MetricLabels) {
    this.addMetric({
      name,
      value,
      labels,
      timestamp: new Date().toISOString(),
      type: 'gauge',
    });
  }

  /**
   * Record a histogram metric (for measuring distributions)
   */
  recordHistogram(name: string, value: number, labels?: MetricLabels) {
    this.addMetric({
      name,
      value,
      labels,
      timestamp: new Date().toISOString(),
      type: 'histogram',
    });
  }

  /**
   * Record API request duration
   */
  recordApiDuration(endpoint: string, method: string, durationMs: number, statusCode: number) {
    this.recordHistogram('api.request.duration', durationMs, {
      endpoint,
      method,
      status: statusCode,
    });
  }

  /**
   * Record API request count
   */
  recordApiRequest(endpoint: string, method: string, statusCode: number) {
    this.recordCounter('api.request.count', 1, {
      endpoint,
      method,
      status: statusCode,
    });
  }

  /**
   * Record database query duration
   */
  recordDbQueryDuration(operation: string, durationMs: number) {
    this.recordHistogram('db.query.duration', durationMs, {
      operation,
    });
  }

  /**
   * Record AI generation duration
   */
  recordAiGenerationDuration(provider: string, durationMs: number, success: boolean) {
    this.recordHistogram('ai.generation.duration', durationMs, {
      provider,
      success: success.toString(),
    });
  }

  /**
   * Record business metrics
   */
  recordPlanCreated(category?: string, difficulty?: string) {
    this.recordCounter('business.plan.created', 1, {
      category: category || 'uncategorized',
      difficulty: difficulty || 'unknown',
    });
  }

  recordSessionScheduled(category?: string) {
    this.recordCounter('business.session.scheduled', 1, {
      category: category || 'uncategorized',
    });
  }

  recordFeedbackReceived(rating: number) {
    this.recordCounter('business.feedback.received', 1, {
      rating: rating.toString(),
    });
  }

  /**
   * Get all metrics (for debugging or export)
   */
  getMetrics(): MetricEntry[] {
    return [...this.metrics];
  }

  /**
   * Clear all metrics
   */
  clear() {
    this.metrics = [];
  }

  /**
   * Get metrics summary
   */
  getSummary(): {
    totalMetrics: number;
    byType: Record<string, number>;
    byName: Record<string, number>;
  } {
    const byType: Record<string, number> = {};
    const byName: Record<string, number> = {};

    for (const metric of this.metrics) {
      byType[metric.type] = (byType[metric.type] || 0) + 1;
      byName[metric.name] = (byName[metric.name] || 0) + 1;
    }

    return {
      totalMetrics: this.metrics.length,
      byType,
      byName,
    };
  }
}

// Default metrics collector instance
export const metrics = new MetricsCollector();

// Middleware helper for timing API requests
export function withMetrics<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  metricName: string
): T {
  return (async (...args: any[]) => {
    const start = Date.now();
    try {
      const result = await fn(...args);
      const duration = Date.now() - start;
      metrics.recordHistogram(metricName, duration);
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      metrics.recordHistogram(metricName, duration, { error: 'true' });
      throw error;
    }
  }) as T;
}
