'use client';

import React from 'react';

interface Comment {
  author: string;
  text: string;
  likeCount: number;
}

interface CommentListProps {
  comments: Comment[];
}

export function CommentList({ comments }: CommentListProps) {
  return (
    <div className="max-w-6xl mx-auto mt-12">
      <div className="flex items-center mb-6">
        <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-indigo-500 rounded-full mr-4" />
        <h2 className="text-3xl font-bold text-gray-900">Raw Comments</h2>
        <span className="ml-4 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
          {comments.length} total
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto p-2">
        {comments.map((comment, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center mb-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3">
                {comment.author?.charAt(0) || 'U'}
              </div>
              <p className="font-semibold text-gray-900 text-sm">{comment.author}</p>
            </div>
            <p className="text-gray-700 text-sm leading-relaxed line-clamp-3">{comment.text}</p>
            <div className="flex items-center mt-3 text-xs text-gray-400">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
              </svg>
              {comment.likeCount}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
