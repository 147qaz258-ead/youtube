'use client';

import React from 'react';
import { Card } from '../ui/Card';

interface AnalysisReportProps {
  report: string;
}

export function AnalysisReport({ report }: AnalysisReportProps) {
  return (
    <div className="max-w-6xl mx-auto mt-12">
      <div className="flex items-center mb-6">
        <div className="w-2 h-8 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full mr-4" />
        <h2 className="text-3xl font-bold text-gray-900">AI Insights Report</h2>
      </div>
      <Card>
        <div className="flex items-center mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center mr-4">
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
              <path d="M15 7v2a4 4 0 01-4 4H9.828l-1.766 1.767c.28.149.599.233.938.233h2l3 3v-3h2a2 2 0 002-2V9a2 2 0 00-2-2h-1z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">Deep Analysis</h3>
        </div>
        <div className="prose prose-lg max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed">
          {report}
        </div>
      </Card>
    </div>
  );
}
