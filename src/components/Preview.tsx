'use client';

import React from 'react';
import { Email } from '../types';
import { EditIcon, DeleteIcon, UpArrowIcon, DownArrowIcon, CopyIcon, PlusIcon } from './icons';

interface PreviewProps {
  email: Email | null;
  onEditComponent: (id: string) => void;
  onDeleteComponent: (id: string) => void;
  onDuplicateComponent: (id: string) => void;
  onMoveComponent: (id: string, direction: 'up' | 'down') => void;
  onAddComponent: (index: number) => void;
}

const AddComponentButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <div className="group relative my-3 h-5">
    <div className="pointer-events-none absolute inset-0 flex items-center" aria-hidden>
      <div className="w-full border-t border-dashed border-slate-300 dark:border-slate-600" />
    </div>
    <div className="absolute inset-0 flex items-center justify-center">
      <button
        onClick={onClick}
        className="flex items-center gap-1 rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-xs font-medium text-slate-500 opacity-0 transition-all group-hover:opacity-100 group-hover:shadow-sm dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200"
      >
        <PlusIcon className="h-3 w-3" />
        ここに追加
      </button>
    </div>
  </div>
);

export const Preview: React.FC<PreviewProps> = ({
  email,
  onEditComponent,
  onDeleteComponent,
  onDuplicateComponent,
  onMoveComponent,
  onAddComponent,
}) => {
  if (!email) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-center text-slate-500 dark:text-slate-400">
        <h2 className="text-lg font-semibold">メールを選択してプレビューと編集を行います</h2>
        <p className="mt-2 text-sm">左のパネルからメールを選択するか、新規作成してください。</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">メールプレビュー</h2>
          <span className="mt-1 inline-block rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
            {email.name}
          </span>
        </div>
        <span className="text-xs font-medium text-slate-400 dark:text-slate-500">ライブ更新</span>
      </div>
      <div className="grow overflow-y-auto rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-indigo-50 p-5 shadow-inner dark:border-slate-700 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="mx-auto w-full max-w-3xl rounded-2xl bg-white/95 shadow-xl dark:bg-slate-900/90">
          <AddComponentButton onClick={() => onAddComponent(0)} />

          {email.components.length === 0 && (
            <div className="py-16 text-center text-slate-500 dark:text-slate-400">
              <p>このメールにはコンポーネントがありません。</p>
              <p className="mt-1 text-sm">「新規コンポーネント作成」で生成したブロックを追加しましょう。</p>
            </div>
          )}

          {email.components.map((component, index) => (
            <div key={component.id} className="component-wrapper group relative">
              <div className="overflow-hidden border-b border-slate-200 last:border-none dark:border-slate-700">
                <div className="bg-white p-3 text-sm leading-relaxed text-slate-700 dark:bg-slate-900 dark:text-slate-100" dangerouslySetInnerHTML={{ __html: component.html }} />
              </div>

              <div className="absolute top-3 right-3 z-10 flex items-center gap-1 rounded-full border border-slate-200/90 bg-white/90 p-1.5 shadow-md opacity-0 transition-all group-hover:opacity-100 dark:border-slate-700 dark:bg-slate-900/90">
                <button
                  title="上に移動"
                  onClick={() => onMoveComponent(component.id, 'up')}
                  disabled={index === 0}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-500 dark:hover:bg-slate-700/60 dark:hover:text-slate-200"
                >
                  <UpArrowIcon className="w-4 h-4" />
                </button>
                <button
                  title="下に移動"
                  onClick={() => onMoveComponent(component.id, 'down')}
                  disabled={index === email.components.length - 1}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-500 dark:hover:bg-slate-700/60 dark:hover:text-slate-200"
                >
                  <DownArrowIcon className="w-4 h-4" />
                </button>
                <button
                  title="複製"
                  onClick={() => onDuplicateComponent(component.id)}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-700/60 dark:hover:text-slate-200"
                >
                  <CopyIcon className="w-4 h-4" />
                </button>
                <button
                  title="編集"
                  onClick={() => onEditComponent(component.id)}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-700/60 dark:hover:text-slate-200"
                >
                  <EditIcon className="w-4 h-4" />
                </button>
                <button
                  title="削除"
                  onClick={() => onDeleteComponent(component.id)}
                  className="rounded-full p-1.5 text-red-400 hover:bg-red-100 hover:text-red-600 dark:text-red-400 dark:hover:bg-red-900/40"
                >
                  <DeleteIcon className="w-4 h-4" />
                </button>
              </div>
              <AddComponentButton onClick={() => onAddComponent(index + 1)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

