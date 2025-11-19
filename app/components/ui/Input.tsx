// ============================================
// Input Component
// ============================================

import React from 'react';

interface InputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  disabled?: boolean;
  type?: string;
  className?: string;
}

export function Input({
  value,
  onChange,
  placeholder = '',
  disabled = false,
  type = 'text',
  className = '',
}: InputProps) {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      className={`flex-1 px-6 py-5 text-gray-800 placeholder-gray-400 border-0 focus:outline-none focus:ring-0 text-lg ${className}`}
    />
  );
}
