// ============================================
// Gemini AI Adapter
// ============================================

import { GoogleGenerativeAI } from '@google/generative-ai';
import type { AIAdapter, AIRequest, AIResponse, AIMessage } from './types';
import { AIProviderError } from '@/src/utils/errors';
import { withTimeout } from '@/src/utils/timeout';
import { logger } from '@/src/utils/logger';

export class GeminiAdapter implements AIAdapter {
  name = 'gemini';
  private client: GoogleGenerativeAI;
  private modelNames = ['gemini-2.5-pro', 'gemini-2.0-flash-exp', 'gemini-exp-1206', 'gemini-2.0-flash-thinking-exp-1219'];

  constructor(apiKey: string) {
    this.client = new GoogleGenerativeAI(apiKey);
  }

  validateConfig(): boolean {
    return !!process.env.GEMINI_API_KEY;
  }

  async generate(request: AIRequest): Promise<AIResponse> {
    const { messages, temperature = 0.7, maxTokens = 2000, model } = request;

    // Try specified model first, then fallback to default models
    const modelsToTry = model ? [model, ...this.modelNames] : this.modelNames;

    let lastError: Error | null = null;

    for (const modelName of modelsToTry) {
      try {
        logger.debug(`Attempting Gemini model: ${modelName}`);

        const result = await withTimeout(
          this.callGemini(modelName, messages, temperature, maxTokens),
          30000,
          `Gemini ${modelName} generation`
        );

        logger.info(`Gemini model ${modelName} succeeded`);
        return result;
      } catch (error) {
        lastError = error as Error;
        logger.warn(`Gemini model ${modelName} failed`, { error });
        // Continue to next model
      }
    }

    // All models failed
    throw new AIProviderError(
      'gemini',
      `All models failed. Last error: ${lastError?.message || 'Unknown error'}`
    );
  }

  private async callGemini(
    modelName: string,
    messages: AIMessage[],
    temperature: number,
    maxTokens: number
  ): Promise<AIResponse> {
    const model = this.client.getGenerativeModel({
      model: modelName,
      generationConfig: {
        temperature,
        maxOutputTokens: maxTokens,
      },
    });

    // Convert messages to Gemini format
    const prompt = this.convertMessages(messages);

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    // Parse usage information if available
    const usage = response.usageMetadata
      ? {
          promptTokens: response.usageMetadata.promptTokenCount || 0,
          completionTokens: response.usageMetadata.candidatesTokenCount || 0,
          totalTokens: response.usageMetadata.totalTokenCount || 0,
        }
      : undefined;

    return {
      content: text,
      usage,
      model: modelName,
      finishReason: this.mapFinishReason(response.candidates?.[0]?.finishReason),
    };
  }

  private convertMessages(messages: AIMessage[]): string {
    // Gemini uses a simple string prompt format
    // Combine system and user messages
    return messages.map((msg) => {
      if (msg.role === 'system') {
        return `System: ${msg.content}`;
      }
      return msg.content;
    }).join('\n\n');
  }

  private mapFinishReason(reason?: string): 'stop' | 'length' | 'error' {
    switch (reason) {
      case 'STOP':
        return 'stop';
      case 'MAX_TOKENS':
        return 'length';
      default:
        return 'stop';
    }
  }
}
