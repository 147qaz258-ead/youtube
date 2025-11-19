// ============================================
// Claude (Anthropic) Adapter
// ============================================

import Anthropic from '@anthropic-ai/sdk';
import type { AIAdapter, AIRequest, AIResponse, AIMessage } from './types';
import { AIProviderError } from '@/src/utils/errors';
import { withTimeout } from '@/src/utils/timeout';
import { logger } from '@/src/utils/logger';

export class ClaudeAdapter implements AIAdapter {
  name = 'claude';
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  validateConfig(): boolean {
    return !!process.env.CLAUDE_API_KEY;
  }

  async generate(request: AIRequest): Promise<AIResponse> {
    const { messages, temperature = 0.7, maxTokens = 2000, model = 'claude-3-5-sonnet-20241022' } = request;

    try {
      logger.debug(`Calling Claude with model: ${model}`);

      // Separate system messages from user/assistant messages
      const systemMessages = messages.filter((m) => m.role === 'system');
      const conversationMessages = messages.filter((m) => m.role !== 'system');

      const systemPrompt = systemMessages.map((m) => m.content).join('\n\n');

      const response = await withTimeout(
        this.client.messages.create({
          model,
          max_tokens: maxTokens,
          temperature,
          system: systemPrompt || undefined,
          messages: conversationMessages.map((msg) => ({
            role: msg.role === 'assistant' ? 'assistant' : 'user',
            content: msg.content,
          })),
        }),
        30000,
        `Claude ${model} generation`
      );

      const content = response.content[0];
      if (content.type !== 'text') {
        throw new AIProviderError('claude', 'Unexpected response type from Claude');
      }

      logger.info(`Claude model ${model} succeeded`);

      return {
        content: content.text,
        usage: {
          promptTokens: response.usage.input_tokens,
          completionTokens: response.usage.output_tokens,
          totalTokens: response.usage.input_tokens + response.usage.output_tokens,
        },
        model: response.model,
        finishReason: this.mapFinishReason(response.stop_reason),
      };
    } catch (error) {
      if (error instanceof Error) {
        logger.error(`Claude error: ${error.message}`);
        throw new AIProviderError('claude', error.message);
      }
      throw error;
    }
  }

  private mapFinishReason(reason: string | null): 'stop' | 'length' | 'error' {
    switch (reason) {
      case 'end_turn':
        return 'stop';
      case 'max_tokens':
        return 'length';
      default:
        return 'stop';
    }
  }
}
