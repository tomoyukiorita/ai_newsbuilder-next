'use client';

import React, { useState } from 'react';
import { SparklesIcon } from './icons';

interface PromptControlsProps {
  onGenerate: (prompt: string) => void;
  isLoading: boolean;
}

export const PromptControls: React.FC<PromptControlsProps> = ({ onGenerate, isLoading }) => {
  const [prompt, setPrompt] = useState('');

  const handleGenerateClick = () => {
    if (prompt.trim() && !isLoading) {
      onGenerate(prompt);
      setPrompt('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleGenerateClick();
    }
  };

  const samplePrompts = [
    '会社のロゴと「ブラウザで表示」リンク付きのヘッダー',
    'キャッチーな見出しとCTAボタン付きのメインヒーロー画像',
    '画像、タイトル、短い説明付きで2つの製品を紹介する2カラムのセクション',
    'SNSアイコン（Facebook, Twitter, Instagram）と購読解除リンク付きのフッター',
  ];

  return (
    <div className="glass-panel w-full p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">新規コンポーネント作成</h2>
        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
          <SparklesIcon className="h-4 w-4" /> Gemini 生成
        </span>
      </div>
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="例: ロゴとウェルカムメッセージ付きのヘッダー"
        className="mt-4 w-full rounded-2xl border border-slate-200/70 bg-white/80 p-4 text-sm text-slate-800 shadow-inner focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
        rows={4}
        disabled={isLoading}
      />
      <div className="mt-5 space-y-2">
        <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300">サンプルプロンプト</h3>
        <div className="flex flex-wrap gap-2">
          {samplePrompts.map((p, i) => (
            <button
              key={i}
              onClick={() => setPrompt(p)}
              className="rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-indigo-200 hover:text-indigo-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:text-indigo-300"
              disabled={isLoading}
            >
              {p}
            </button>
          ))}
        </div>
      </div>
      <button
        onClick={handleGenerateClick}
        disabled={isLoading || !prompt.trim()}
        className="primary-button mt-6 w-full justify-center disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? (
          <>
            <svg
              className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            生成中...
          </>
        ) : (
          <>
            <SparklesIcon className="w-5 h-5 mr-2" />
            コンポーネントを生成
          </>
        )}
      </button>
    </div>
  );
};

