// ============================================
// Core Type Definitions
// ============================================

// ============================================
// AI Adapter Types
// ============================================

export type AIProviderType = 'openai' | 'claude' | 'gemini' | 'glm' | 'local';

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIRequest {
  messages: AIMessage[];
  temperature?: number;
  maxTokens?: number;
  model?: string;
}

export interface AIResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  model: string;
  finishReason: 'stop' | 'length' | 'error';
}

export interface AIAdapter {
  name: string;
  generate(request: AIRequest): Promise<AIResponse>;
  validateConfig(): boolean;
}

// ============================================
// API Response Types
// ============================================

export interface ApiSuccessResponse<T = unknown> {
  success: true;
  data: T;
  timestamp: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    message: string;
    code: string;
    details?: unknown;
  };
  timestamp: string;
}

export type ApiResponse<T = unknown> = ApiSuccessResponse<T> | ApiErrorResponse;


// ============================================
// Comment and Video Types
// ============================================

export interface Comment {
  id?: string;
  author: string;
  text: string;
  likeCount: number;
  publishedAt?: string;
  isReply?: boolean;
  parentId?: string;
}

export interface VideoMetadata {
  id: string;
  title: string;
  channelTitle?: string;
  publishedAt?: string;
  viewCount?: number;
  commentCount?: number;
}

// ============================================
// Analysis Types
// ============================================

export interface Evidence {
  insight: string;
  quote: string;
  sentiment: string;
}

export interface AnalysisResult {
  report: string;
  evidence: Evidence[];
}

// ============================================
// Configuration Types
// ============================================

export interface AppConfig {
  ai: {
    defaultProvider: AIProviderType;
    timeout: number;
    maxRetries: number;
  };
  youtube: {
    apiKey: string;
    maxComments: number;
  };
  api: {
    rateLimit: {
      windowMs: number;
      maxRequests: number;
    };
  };
}
