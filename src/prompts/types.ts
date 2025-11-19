// ============================================
// Prompt Module Types
// ============================================

import type { AIMessage } from '@/src/types';

export interface PromptModule {
  role: string;           // 系统角色定义
  rules: string[];        // 编码/生成规范
  context: string;        // 产品背景
  outputFormat: string;   // 输出格式要求
}

export interface PromptBuilder {
  build(userInput: string, context?: Record<string, unknown>): AIMessage[];
}
