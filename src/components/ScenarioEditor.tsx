'use client';

import React, { useState } from 'react';
import { ScenarioStep, Email } from '../types';
import { MailIcon, DeleteIcon, ClockIcon, DragHandleIcon } from './icons';

interface ScenarioEditorProps {
  scenario: ScenarioStep[];
  emails: Email[];
  onAddEmailStep: (emailId: string) => void;
  onAddWaitStep: (days: number) => void;
  onRemoveStep: (id: string) => void;
  onUpdateEmailStep: (id: string, emailId: string) => void;
  onUpdateWaitStep: (id: string, days: number) => void;
  onReorderSteps: (steps: ScenarioStep[]) => void;
}

export const ScenarioEditor: React.FC<ScenarioEditorProps> = ({
  scenario,
  emails,
  onAddEmailStep,
  onAddWaitStep,
  onRemoveStep,
  onUpdateEmailStep,
  onUpdateWaitStep,
  onReorderSteps,
}) => {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const handleDragStart = (event: React.DragEvent<HTMLElement>, id: string) => {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', id);
    setDraggingId(id);
  };

  const handleDropOnTarget = (event: React.DragEvent<HTMLElement>, targetId: string | null) => {
    event.preventDefault();
    const dragged = draggingId ?? event.dataTransfer.getData('text/plain');
    if (!dragged) return;
    const fromIndex = scenario.findIndex((step) => step.id === dragged);
    if (fromIndex === -1) return;

    let working = [...scenario];
    const [item] = working.splice(fromIndex, 1);

    if (targetId) {
      const toIndex = working.findIndex((step) => step.id === targetId);
      if (toIndex === -1) {
        working.push(item);
      } else {
        working.splice(toIndex, 0, item);
      }
    } else {
      working.push(item);
    }

    onReorderSteps(working);
    setDraggingId(null);
    setOverId(null);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setOverId(null);
  };

  const handleDeleteStep = (id: string) => {
    if (window.confirm('このステップを削除しますか？')) {
      onRemoveStep(id);
    }
  };

  return (
    <div className="glass-panel flex h-full w-full flex-col p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-500 dark:bg-sky-500/20 dark:text-sky-300">
            <ClockIcon className="h-4 w-4" />
          </span>
          <h2 className="text-lg font-semibold">シナリオエディター</h2>
        </div>
        <span className="text-xs font-medium text-slate-400 dark:text-slate-500">ドラッグで順序変更</span>
      </div>
      <div
        className="mt-4 grow overflow-y-auto pr-2 -mr-2 scrollbar-thin scrollbar-thumb-indigo-200 dark:scrollbar-thumb-slate-700 scrollbar-track-transparent"
        onDragOver={(e) => {
          if (!draggingId) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
        }}
        onDrop={(e) => handleDropOnTarget(e, null)}
      >
        {scenario.map((step, index) => (
          <React.Fragment key={step.id}>
            <div className="my-3">
              <div className="flex items-center">
                <div className="grow border-t border-slate-200 dark:border-slate-700" />
                <span className="mx-2 rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-200">
                  STEP {index + 1}
                </span>
                <div className="grow border-t border-slate-200 dark:border-slate-700" />
              </div>
              <div
                className={`mt-2 rounded-2xl border border-slate-200/80 bg-white/80 shadow-sm transition-all dark:border-slate-700 dark:bg-slate-900/60 ${
                  draggingId === step.id ? 'opacity-60' : 'opacity-100'
                } ${
                  overId === step.id ? 'ring-2 ring-indigo-400 border-indigo-300' : ''
                }`}
                onDragOver={(e) => {
                  if (!draggingId || draggingId === step.id) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  setOverId(step.id);
                }}
                onDragEnter={(e) => {
                  if (!draggingId || draggingId === step.id) return;
                  e.preventDefault();
                  setOverId(step.id);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  if (overId === step.id) {
                    setOverId(null);
                  }
                }}
                onDrop={(e) => handleDropOnTarget(e, step.id)}
              >
                <div className="grid gap-4 sm:grid-cols-[auto_1fr_auto] sm:items-start sm:px-1">
                  <button
                    type="button"
                    className="justify-self-start self-start text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-grab"
                    draggable
                    onDragStart={(e) => handleDragStart(e, step.id)}
                    onDragEnd={handleDragEnd}
                    onMouseDown={(e) => e.preventDefault()}
                    aria-label="並べ替え"
                    title="ドラッグして並べ替え"
                  >
                    <DragHandleIcon />
                  </button>
                  <div className="space-y-3">
                    {step.type === 'email' ? (
                      <div className="flex items-center gap-2 text-blue-600 dark:text-blue-300">
                        <MailIcon className="w-4 h-4" />
                        <span className="font-medium">メール送信</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-purple-600 dark:text-purple-300">
                        <ClockIcon className="w-4 h-4" />
                        <span className="font-medium">待機</span>
                      </div>
                    )}

                    {step.type === 'email' ? (
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <label className="text-xs font-semibold text-slate-400 dark:text-slate-500 sm:w-28">送信メール</label>
                        <select
                          value={step.emailId}
                          onChange={(e) => onUpdateEmailStep(step.id, e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-sm text-slate-700 shadow-inner focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100"
                        >
                          {emails.map((email) => (
                            <option key={email.id} value={email.id}>
                              {email.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="grid gap-2 sm:grid-cols-[auto_auto] sm:items-center">
                        <label className="text-xs font-semibold text-slate-400 dark:text-slate-500">待機日数</label>
                        <div className="flex items-center gap-2 sm:justify-end">
                          <input
                            type="number"
                            min={1}
                            value={step.days}
                            onChange={(e) => {
                              const parsed = parseInt(e.target.value, 10);
                              if (!Number.isNaN(parsed) && parsed > 0) {
                                onUpdateWaitStep(step.id, parsed);
                              }
                            }}
                            className="w-full rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-right text-sm text-slate-700 focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100 sm:w-24 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100"
                          />
                          <span className="text-sm text-slate-400 dark:text-slate-500">日</span>
                        </div>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200/60 bg-white/90 px-3 py-1.5 text-sm font-semibold text-red-500 shadow-sm transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 dark:border-red-500/40 dark:bg-red-900/30 dark:text-red-300 dark:hover:border-red-500/60 dark:hover:bg-red-900/50"
                    onClick={() => handleDeleteStep(step.id)}
                    aria-label="ステップを削除"
                  >
                    <DeleteIcon className="h-4 w-4" />
                    削除
                  </button>
                </div>
              </div>
            </div>
          </React.Fragment>
        ))}
        {scenario.length === 0 && (
          <div className="py-10 text-center text-slate-500 dark:text-slate-400">
            <p>シナリオは空です。</p>
            <p className="text-sm">下のボタンでステップを追加してください。</p>
          </div>
        )}
      </div>
      <div className="mt-5 flex gap-3 border-t border-slate-200 pt-4 dark:border-slate-700">
        <select
          onChange={(e) => {
            if (e.target.value) onAddEmailStep(e.target.value);
            e.target.value = '';
          }}
          className="grow rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-sm text-slate-700 shadow-inner focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100"
          value=""
        >
          <option value="" disabled>
            追加するメールを選択...
          </option>
          {emails.map((email) => (
            <option key={email.id} value={email.id}>
              {email.name}
            </option>
          ))}
        </select>
        <button
          onClick={() => onAddWaitStep(1)}
          className="secondary-button px-6"
        >
          待機を追加
        </button>
      </div>
    </div>
  );
};

