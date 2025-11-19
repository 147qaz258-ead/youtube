// ============================================
// Analysis Form Component
// ============================================

'use client';

import React, { useState } from 'react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Select } from '../ui/Select';
import type { AIProviderType } from '@/src/types';

interface AnalysisFormProps {
  onSubmit: (url: string, provider: AIProviderType) => void;
  isLoading: boolean;
}

const AI_PROVIDERS = [
  { value: 'gemini', label: 'Google Gemini' },
  { value: 'glm', label: 'GLM (智谱AI)' },
  { value: 'openai', label: 'OpenAI GPT' },
  { value: 'claude', label: 'Anthropic Claude' },
];

export function AnalysisForm({ onSubmit, isLoading }: AnalysisFormProps) {
  const [url, setUrl] = useState('');
  const [provider, setProvider] = useState<AIProviderType>('gemini');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onSubmit(url, provider);
    }
  };

  return (
    <form className="max-w-3xl mx-auto mt-12" onSubmit={handleSubmit}>
      <div className="space-y-4">
        {/* URL Input */}
        <div className="flex bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <Input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste YouTube video URL here..."
            disabled={isLoading}
          />
          <Button type="submit" loading={isLoading} disabled={!url.trim()}>
            {isLoading ? 'Analyzing...' : 'Analyze Comments'}
          </Button>
        </div>

        {/* AI Provider Selection */}
        <div className="flex items-center justify-center gap-3">
          <span className="text-sm text-gray-600">AI Provider:</span>
          <Select
            value={provider}
            onChange={(value) => setProvider(value as AIProviderType)}
            options={AI_PROVIDERS}
            disabled={isLoading}
            className="text-sm"
          />
        </div>
      </div>
    </form>
  );
}
