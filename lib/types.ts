// ============================================================================
// API Response Types
// ============================================================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  details?: any;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ============================================================================
// Enums
// ============================================================================

export enum DifficultyLevel {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
  EXPERT = 'EXPERT',
}

export enum SessionStatus {
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

// ============================================================================
// Curriculum Plan Types
// ============================================================================

export interface CurriculumSection {
  title: string;
  durationMinutes: number;
  description: string;
  topics: string[];
}

export interface CurriculumPlanResponse {
  id: string;
  title: string;
  targetAudience: string;
  durationMinutes: number;
  goal: string;
  prohibitedTopics?: string | null;
  tone?: string | null;
  outline: CurriculumSection[];

  // Enhanced metadata
  difficulty: DifficultyLevel;
  prerequisites?: string | null;
  category?: string | null;
  maxParticipants?: number | null;
  estimatedCost?: number | null;
  language: string;
  isPublic: boolean;
  templateId?: string | null;

  createdAt: string;
  updatedAt: string;

  // Optional relations
  sessions?: SessionResponse[];
  materials?: MaterialResponse[];
  tags?: TagResponse[];
  template?: TemplateResponse;
}

// ============================================================================
// Template Types
// ============================================================================

export interface TemplateResponse {
  id: string;
  name: string;
  description?: string | null;
  targetAudience: string;
  durationMinutes: number;
  difficulty: DifficultyLevel;
  category: string;
  outlineTemplate: CurriculumSection[];
  usageCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;

  // Optional relations
  tags?: TagResponse[];
}

// ============================================================================
// Session Types
// ============================================================================

export interface SessionResponse {
  id: string;
  curriculumPlanId: string;
  instructorId: string;

  // Session details
  scheduledDate: string;
  actualStartTime?: string | null;
  actualEndTime?: string | null;
  location?: string | null;
  isOnline: boolean;
  meetingUrl?: string | null;

  // Participants
  expectedParticipants?: number | null;
  actualParticipants?: number | null;

  // Status
  status: SessionStatus;
  notes?: string | null;

  createdAt: string;
  updatedAt: string;

  // Optional relations
  curriculumPlan?: CurriculumPlanResponse;
  instructor?: InstructorResponse;
  feedback?: FeedbackResponse[];
}

// ============================================================================
// Instructor Types
// ============================================================================

export interface InstructorResponse {
  id: string;
  name: string;
  email: string;
  bio?: string | null;
  specialties: string[];
  yearsOfExperience?: number | null;
  rating?: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;

  // Optional relations
  sessions?: SessionResponse[];
}

// ============================================================================
// Feedback Types
// ============================================================================

export interface FeedbackResponse {
  id: string;
  sessionId: string;

  // Participant info
  participantName?: string | null;
  participantEmail?: string | null;

  // Ratings (1-5 scale)
  overallRating: number;
  contentRating?: number | null;
  instructorRating?: number | null;
  paceRating?: number | null;
  materialsRating?: number | null;

  // Qualitative feedback
  comments?: string | null;
  suggestions?: string | null;
  wouldRecommend?: boolean | null;

  submittedAt: string;

  // Optional relations
  session?: SessionResponse;
}

export interface FeedbackStatistics {
  totalCount: number;
  averageOverallRating: number;
  averageContentRating: number;
  averageInstructorRating: number;
  averagePaceRating: number;
  averageMaterialsRating: number;
  recommendationRate: number; // percentage who would recommend
  ratingDistribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

// ============================================================================
// Material Types
// ============================================================================

export interface MaterialResponse {
  id: string;
  curriculumPlanId: string;
  title: string;
  description?: string | null;
  type: string; // "slides", "handout", "video", "link", "code", etc.
  url?: string | null;
  fileSize?: number | null;
  order: number;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// Tag Types
// ============================================================================

export interface TagResponse {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  color?: string | null;
  createdAt: string;
}

// ============================================================================
// Analytics & Metrics Types
// ============================================================================

export interface CurriculumAnalytics {
  totalPlans: number;
  totalSessions: number;
  totalFeedback: number;
  averageSatisfaction: number;
  popularCategories: Array<{
    category: string;
    count: number;
  }>;
  difficultyDistribution: Record<DifficultyLevel, number>;
  recentActivity: Array<{
    type: 'plan_created' | 'session_scheduled' | 'session_completed' | 'feedback_received';
    timestamp: string;
    details: any;
  }>;
}

// ============================================================================
// Event Types
// ============================================================================

export type DomainEvent =
  | CurriculumPlanCreatedEvent
  | CurriculumPlanUpdatedEvent
  | SessionScheduledEvent
  | SessionStartedEvent
  | SessionCompletedEvent
  | SessionCancelledEvent
  | FeedbackReceivedEvent
  | TemplateUsedEvent;

export interface BaseDomainEvent {
  id: string;
  timestamp: string;
  aggregateId: string;
}

export interface CurriculumPlanCreatedEvent extends BaseDomainEvent {
  type: 'curriculum_plan.created';
  data: {
    planId: string;
    title: string;
    category?: string;
  };
}

export interface CurriculumPlanUpdatedEvent extends BaseDomainEvent {
  type: 'curriculum_plan.updated';
  data: {
    planId: string;
    changes: string[];
  };
}

export interface SessionScheduledEvent extends BaseDomainEvent {
  type: 'session.scheduled';
  data: {
    sessionId: string;
    planId: string;
    instructorId: string;
    scheduledDate: string;
  };
}

export interface SessionStartedEvent extends BaseDomainEvent {
  type: 'session.started';
  data: {
    sessionId: string;
    startTime: string;
  };
}

export interface SessionCompletedEvent extends BaseDomainEvent {
  type: 'session.completed';
  data: {
    sessionId: string;
    endTime: string;
    actualParticipants: number;
  };
}

export interface SessionCancelledEvent extends BaseDomainEvent {
  type: 'session.cancelled';
  data: {
    sessionId: string;
    reason?: string;
  };
}

export interface FeedbackReceivedEvent extends BaseDomainEvent {
  type: 'feedback.received';
  data: {
    feedbackId: string;
    sessionId: string;
    overallRating: number;
  };
}

export interface TemplateUsedEvent extends BaseDomainEvent {
  type: 'template.used';
  data: {
    templateId: string;
    planId: string;
  };
}
