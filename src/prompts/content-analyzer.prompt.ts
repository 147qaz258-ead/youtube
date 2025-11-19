// ============================================
// Content Analyzer Prompt Module
// ============================================

import type { PromptModule, PromptBuilder } from './types';
import type { AIMessage } from '@/src/types';

export const contentAnalyzerPrompt: PromptModule = {
  role: `你是一位敏锐的大厂产品经理。非常擅长在网络上、视频上观察用户的评论，
擅长分辨哪些是真实需求，哪些是伪需求，哪些是无用评论。`,

  rules: [
    '**筛选**: 剔除"无用评论"（无意义的水贴、表情包、无关的赞美或辱骂）',
    '**识别**: 找出"痛点评论"（用户明确表达不满、困扰、或对特定功能的强烈渴望）',
    '**总结**: 根据痛点评论撰写一份详细的分析报告',
  ],

  context: 'YouTube 视频评论分析系统',

  outputFormat: `请务必只返回一个合法的 **JSON 对象**，不要包含任何 Markdown 格式化符号（如 \`\`\`json），
不要包含任何解释性文字，直接返回 JSON，包含以下两个字段：

1. "report": (字符串) 使用 Markdown 格式撰写的总结报告。包含：
   - 😡 核心痛点总结 (Top 3)
   - 💡 产品改进建议
   - 👏 用户情感基调

2. "evidence": (数组) 提取出的具体痛点列表。每个元素包含：
   - "insight": (字符串) 你提炼出的需求或痛点
   - "quote": (字符串) 对应的用户评论原文（直接引用，作为证据）
   - "sentiment": (字符串) 情绪标签（"愤怒"、"失望"、"期待"、"不满"、"渴望"）`,
};

export class ContentAnalyzerPromptBuilder implements PromptBuilder {
  build(userInput: string, context?: Record<string, unknown>): AIMessage[] {
    const prompt = contentAnalyzerPrompt;

    // Build system message
    const systemMessage: AIMessage = {
      role: 'system',
      content: this.buildSystemPrompt(prompt),
    };

    // Build user message with input
    const userMessage: AIMessage = {
      role: 'user',
      content: this.buildUserPrompt(userInput, context),
    };

    return [systemMessage, userMessage];
  }

  private buildSystemPrompt(prompt: PromptModule): string {
    return `${prompt.role}

【任务目标】
请分析以下 YouTube 视频的评论数据，并提取核心信息。

【分析步骤】
${prompt.rules.map((rule, index) => `${index + 1}. ${rule}`).join('\n')}

【输出要求】
${prompt.outputFormat}`;
  }

  private buildUserPrompt(userInput: string, context?: Record<string, unknown>): string {
    let prompt = `【评论数据】：\n${userInput}`;

    // Add optional context
    if (context) {
      if (context.videoTitle) {
        prompt = `【视频标题】：${context.videoTitle}\n\n${prompt}`;
      }
      if (context.commentsCount) {
        prompt = `【评论总数】：${context.commentsCount}\n\n${prompt}`;
      }
    }

    return prompt;
  }
}
