// ============================================
// GLM AI Adapter
// ============================================

import type { AIAdapter, AIRequest, AIResponse, AIMessage } from './types';
import { AIProviderError } from '@/src/utils/errors';
import { withTimeout } from '@/src/utils/timeout';
import { logger } from '@/src/utils/logger';

interface GLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface GLMRequest {
  model: string;
  messages: GLMMessage[];
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

interface GLMResponse {
  choices: Array<{
    message: {
      content: string;
      role: string;
    };
    finish_reason: string;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  model: string;
}

export class GLMAdapter implements AIAdapter {
  name = 'glm';
  private apiKey: string;
  private baseURL = 'https://open.bigmodel.cn/api/paas/v4';
  private modelNames = ['glm-4-flash', 'glm-4-plus', 'glm-4-long'];

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  validateConfig(): boolean {
    return !!process.env.GLM_API_KEY;
  }

  async generate(request: AIRequest): Promise<AIResponse> {
    const { messages, temperature = 0.7, maxTokens = 2000, model } = request;

    // Try specified model first, then fallback to default models
    const modelsToTry = model ? [model, ...this.modelNames] : this.modelNames;

    let lastError: Error | null = null;

    for (const modelName of modelsToTry) {
      try {
        logger.debug(`Attempting GLM model: ${modelName}`);

        const result = await withTimeout(
          this.callGLM(modelName, messages, temperature, maxTokens),
          30000,
          `GLM ${modelName} generation`
        );

        logger.info(`GLM model ${modelName} succeeded`);
        return result;
      } catch (error) {
        lastError = error as Error;
        logger.warn(`GLM model ${modelName} failed`, { error });
        // Continue to next model
      }
    }

    // All models failed
    throw new AIProviderError(
      'glm',
      `All models failed. Last error: ${lastError?.message || 'Unknown error'}`
    );
  }

  private async callGLM(
    modelName: string,
    messages: AIMessage[],
    temperature: number,
    maxTokens: number
  ): Promise<AIResponse> {
    const request: GLMRequest = {
      model: modelName,
      messages: this.convertMessages(messages),
      temperature,
      max_tokens: maxTokens,
      stream: false,
    };

    const response = await fetch(`${this.baseURL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error('GLM API HTTP error', {
        status: response.status,
        statusText: response.statusText,
        errorText,
        request: JSON.stringify(request, null, 2)
      });
      throw new AIProviderError(
        'glm',
        `GLM API request failed: ${response.status} ${response.statusText} - ${errorText}`
      );
    }

    const data = await response.json();
    logger.debug('GLM API response data', {
      data: JSON.stringify(data, null, 2)
    });

    // Type assertion with additional validation
    const glmData = data as any;

    // Log the actual structure for debugging
    logger.debug('GLM API structure analysis', {
      hasChoices: !!glmData.choices,
      choicesLength: glmData.choices?.length || 0,
      firstChoice: glmData.choices?.[0],
      hasUsage: !!glmData.usage,
      usage: glmData.usage,
      model: glmData.model
    });

    if (!glmData.choices || !Array.isArray(glmData.choices) || glmData.choices.length === 0) {
      throw new AIProviderError('glm', `No choices returned from GLM API. Response: ${JSON.stringify(data)}`);
    }

    const choice = glmData.choices[0];
    if (!choice || !choice.message) {
      throw new AIProviderError('glm', `Invalid choice format from GLM API. Choice: ${JSON.stringify(choice)}`);
    }

    const content = choice.message.content || '';
    if (!content || typeof content !== 'string') {
      throw new AIProviderError('glm', `Invalid content from GLM API. Content: ${JSON.stringify(choice.message)}`);
    }

    return {
      content,
      usage: glmData.usage ? {
        promptTokens: glmData.usage.prompt_tokens || 0,
        completionTokens: glmData.usage.completion_tokens || 0,
        totalTokens: glmData.usage.total_tokens || 0,
      } : undefined,
      model: glmData.model || modelName,
      finishReason: this.mapFinishReason(choice.finish_reason),
    };
  }

  private convertMessages(messages: AIMessage[]): GLMMessage[] {
    return messages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));
  }

  private mapFinishReason(reason?: string): 'stop' | 'length' | 'error' {
    switch (reason) {
      case 'stop':
        return 'stop';
      case 'length':
        return 'length';
      case 'content_filter':
      case 'function_call':
      case 'tool_calls':
      default:
        return 'stop';
    }
  }
}