'use client';

import React from 'react';
import { Card } from '../ui/Card';

interface VideoInfoProps {
  title: string;
  commentsCount: number;
}

export function VideoInfo({ title, commentsCount }: VideoInfoProps) {
  return (
    <Card className="max-w-3xl mx-auto mt-12">
      <div className="flex items-center mb-4">
        <div className="w-2 h-8 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full mr-4" />
        <h2 className="text-2xl font-bold text-gray-900">Video Analysis</h2>
      </div>
      <h3 className="text-xl font-semibold text-gray-800 mb-2">Title</h3>
      <p className="text-gray-700 text-lg">{title}</p>
      <div className="mt-6 flex items-center text-sm text-gray-500">
        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
        </svg>
        {commentsCount} comments analyzed
      </div>
    </Card>
  );
}
