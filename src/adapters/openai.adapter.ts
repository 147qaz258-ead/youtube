// ============================================
// OpenAI Adapter
// ============================================

import OpenAI from 'openai';
import type { AIAdapter, AIRequest, AIResponse } from './types';
import { AIProviderError } from '@/src/utils/errors';
import { withTimeout } from '@/src/utils/timeout';
import { logger } from '@/src/utils/logger';

export class OpenAIAdapter implements AIAdapter {
  name = 'openai';
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  validateConfig(): boolean {
    return !!process.env.OPENAI_API_KEY;
  }

  async generate(request: AIRequest): Promise<AIResponse> {
    const { messages, temperature = 0.7, maxTokens = 2000, model = 'gpt-4o-mini' } = request;

    try {
      logger.debug(`Calling OpenAI with model: ${model}`);

      const completion = await withTimeout(
        this.client.chat.completions.create({
          model,
          messages: messages.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
          temperature,
          max_tokens: maxTokens,
        }),
        30000,
        `OpenAI ${model} generation`
      );

      const choice = completion.choices[0];
      if (!choice || !choice.message.content) {
        throw new AIProviderError('openai', 'No response content from OpenAI');
      }

      logger.info(`OpenAI model ${model} succeeded`);

      return {
        content: choice.message.content,
        usage: completion.usage
          ? {
              promptTokens: completion.usage.prompt_tokens,
              completionTokens: completion.usage.completion_tokens,
              totalTokens: completion.usage.total_tokens,
            }
          : undefined,
        model: completion.model,
        finishReason: this.mapFinishReason(choice.finish_reason),
      };
    } catch (error) {
      if (error instanceof Error) {
        logger.error(`OpenAI error: ${error.message}`);
        throw new AIProviderError('openai', error.message);
      }
      throw error;
    }
  }

  private mapFinishReason(reason: string): 'stop' | 'length' | 'error' {
    switch (reason) {
      case 'stop':
        return 'stop';
      case 'length':
        return 'length';
      default:
        return 'error';
    }
  }
}
