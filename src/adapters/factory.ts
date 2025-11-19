// ============================================
// AI Adapter Factory
// ============================================

import type { AIAdapter, AIProviderType } from './types';
import { GeminiAdapter } from './gemini.adapter';
import { OpenAIAdapter } from './openai.adapter';
import { ClaudeAdapter } from './claude.adapter';
import { GLMAdapter } from './glm.adapter';
import { ConfigurationError } from '@/src/utils/errors';
import { logger } from '@/src/utils/logger';

export class AdapterFactory {
  private static adapters: Map<AIProviderType, AIAdapter> = new Map();

  /**
   * Get an adapter instance (singleton pattern)
   * @param provider - AI provider type
   * @returns AI adapter instance
   */
  static getAdapter(provider: AIProviderType): AIAdapter {
    // Return cached adapter if exists
    if (this.adapters.has(provider)) {
      return this.adapters.get(provider)!;
    }

    // Create new adapter
    const adapter = this.createAdapter(provider);
    
    // Validate configuration
    if (!adapter.validateConfig()) {
      throw new ConfigurationError(
        `${provider.toUpperCase()} adapter is not configured. Please set the required API key.`
      );
    }

    // Cache and return
    this.adapters.set(provider, adapter);
    logger.info(`Initialized ${provider} adapter`);
    
    return adapter;
  }

  /**
   * Create a new adapter instance
   * @param provider - AI provider type
   * @returns AI adapter instance
   */
  private static createAdapter(provider: AIProviderType): AIAdapter {
    switch (provider) {
      case 'openai': {
        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey) {
          throw new ConfigurationError('OPENAI_API_KEY is not set');
        }
        return new OpenAIAdapter(apiKey);
      }

      case 'claude': {
        const apiKey = process.env.CLAUDE_API_KEY;
        if (!apiKey) {
          throw new ConfigurationError('CLAUDE_API_KEY is not set');
        }
        return new ClaudeAdapter(apiKey);
      }

      case 'gemini': {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
          throw new ConfigurationError('GEMINI_API_KEY is not set');
        }
        return new GeminiAdapter(apiKey);
      }

      case 'glm': {
        const apiKey = process.env.GLM_API_KEY;
        if (!apiKey) {
          throw new ConfigurationError('GLM_API_KEY is not set');
        }
        return new GLMAdapter(apiKey);
      }

      case 'local':
        throw new ConfigurationError('Local model adapter is not yet implemented');

      default:
        throw new ConfigurationError(`Unsupported AI provider: ${provider}`);
    }
  }

  /**
   * Clear all cached adapters (useful for testing)
   */
  static clearCache(): void {
    this.adapters.clear();
    logger.debug('Cleared adapter cache');
  }

  /**
   * Get all available providers (those with API keys configured)
   */
  static getAvailableProviders(): AIProviderType[] {
    const providers: AIProviderType[] = [];

    if (process.env.OPENAI_API_KEY) providers.push('openai');
    if (process.env.CLAUDE_API_KEY) providers.push('claude');
    if (process.env.GEMINI_API_KEY) providers.push('gemini');
    if (process.env.GLM_API_KEY) providers.push('glm');

    return providers;
  }
}
