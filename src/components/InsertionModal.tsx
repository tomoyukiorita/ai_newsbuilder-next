'use client';

import React, { useState, useEffect } from 'react';
import { SparklesIcon } from './icons';

interface InsertionModalProps {
  isLoading: boolean;
  onGenerate: (prompt: string) => void;
  onClose: () => void;
}

export const InsertionModal: React.FC<InsertionModalProps> = ({ isLoading, onGenerate, onClose }) => {
  const [prompt, setPrompt] = useState('');

  const handleGenerateClick = () => {
    if (prompt.trim() && !isLoading) {
      onGenerate(prompt);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleGenerateClick();
    }
  };

  const samplePrompts = [
    'キャッチーな見出しとCTAボタン付きのメインヒーロー画像',
    '画像、タイトル、短い説明付きで2つの製品を紹介する2カラムのセクション',
    'お客様の声や推薦文を3つ並べたセクション',
    'シンプルなテキストのみの段落コンポーネント',
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-md transition-opacity"
      onClick={onClose}
    >
      <div
        className="glass-panel w-full max-w-lg transform rounded-3xl p-6 shadow-[0_24px_50px_rgba(15,23,42,0.35)] transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <span className="section-label">Inline Generate</span>
            <h2 className="mt-2 text-xl font-semibold text-slate-800 dark:text-slate-100">ここにコンポーネントを挿入</h2>
          </div>
          <button
            onClick={onClose}
            className="text-2xl leading-none text-slate-400 transition hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-100"
          >
            &times;
          </button>
        </div>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="例: ロゴとウェルカムメッセージ付きのヘッダー"
          className="w-full rounded-2xl border border-slate-200 bg-white/90 p-4 text-sm text-slate-800 shadow-inner focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
          rows={3}
          disabled={isLoading}
          autoFocus
        />
        <div className="mt-3 mb-4">
          <h3 className="mb-2 text-sm font-semibold text-slate-600 dark:text-slate-300">サンプルプロンプト</h3>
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
        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="secondary-button px-6">
            キャンセル
          </button>
          <button
            onClick={handleGenerateClick}
            disabled={isLoading || !prompt.trim()}
            className="primary-button w-48 justify-center disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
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
                生成して挿入
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

