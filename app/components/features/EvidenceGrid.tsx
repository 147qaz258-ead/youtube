'use client';

import React from 'react';

interface Evidence {
  insight: string;
  quote: string;
  sentiment: string;
}

interface EvidenceGridProps {
  evidence: Evidence[];
}

const getSentimentColor = (sentiment: string) => {
  const colors: Record<string, string> = {
    '愤怒': 'bg-red-100 text-red-700 border-red-200',
    '不满': 'bg-red-100 text-red-700 border-red-200',
    '期待': 'bg-blue-100 text-blue-700 border-blue-200',
    '渴望': 'bg-blue-100 text-blue-700 border-blue-200',
    '失望': 'bg-orange-100 text-orange-700 border-orange-200',
  };
  return colors[sentiment] || 'bg-gray-100 text-gray-700 border-gray-200';
};

export function EvidenceGrid({ evidence }: EvidenceGridProps) {
  return (
    <div className="max-w-6xl mx-auto mt-12">
      <div className="flex items-center mb-6">
        <div className="w-2 h-8 bg-gradient-to-b from-green-500 to-teal-500 rounded-full mr-4" />
        <h2 className="text-3xl font-bold text-gray-900">User Evidence</h2>
        <span className="ml-4 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
          {evidence.length} insights
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {evidence.map((item, index) => (
          <div
            key={index}
            className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 hover:shadow-xl transition-all duration-200 hover:-translate-y-1"
          >
            <div className="mb-4">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-bold text-gray-900 text-base leading-tight flex-1 mr-2">
                  {item.insight}
                </h3>
                <span className={`text-xs px-3 py-1 rounded-full border font-medium ${getSentimentColor(item.sentiment)}`}>
                  {item.sentiment}
                </span>
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 border-l-4 border-indigo-400">
              <svg className="w-5 h-5 text-indigo-400 mb-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-gray-600 italic leading-relaxed">"{item.quote}"</p>
            </div>
            <div className="mt-4 flex items-center text-xs text-gray-400">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
              </svg>
              User feedback
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
