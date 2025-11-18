export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  details?: any;
}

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
  createdAt: string;
  updatedAt: string;
}
