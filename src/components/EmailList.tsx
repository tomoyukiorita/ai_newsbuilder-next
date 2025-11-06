'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Email } from '../types';
import { PlusIcon, MailIcon, EditIcon, CopyIcon, DeleteIcon } from './icons';

interface EmailListProps {
  emails: Email[];
  activeEmailId: string | null;
  onSelectEmail: (id: string) => void;
  onAddEmail: () => void;
  onDeleteEmail: (id: string) => void;
  onDuplicateEmail: (id: string) => void;
  onRenameEmail: (id: string, newName: string) => void;
}

export const EmailList: React.FC<EmailListProps> = ({
  emails,
  activeEmailId,
  onSelectEmail,
  onAddEmail,
  onDeleteEmail,
  onDuplicateEmail,
  onRenameEmail,
}) => {
  const [editingEmail, setEditingEmail] = useState<{ id: string; name: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingEmail && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingEmail]);

  const handleStartEdit = (email: Email) => {
    setEditingEmail({ id: email.id, name: email.name });
  };

  const handleSaveRename = () => {
    if (editingEmail && editingEmail.name.trim()) {
      onRenameEmail(editingEmail.id, editingEmail.name.trim());
    }
    setEditingEmail(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveRename();
    } else if (e.key === 'Escape') {
      setEditingEmail(null);
    }
  };

  return (
    <div className="glass-panel w-full p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-500 dark:bg-indigo-500/20 dark:text-indigo-300">
            <MailIcon className="h-4 w-4" />
          </span>
          <h2 className="text-lg font-semibold">メール一覧</h2>
        </div>
        <span className="text-xs font-medium text-slate-400 dark:text-slate-500">{emails.length} 通</span>
      </div>
      <div className="mt-4 max-h-64 overflow-y-auto pr-2 -mr-2 scrollbar-thin scrollbar-thumb-indigo-200 dark:scrollbar-thumb-slate-700 scrollbar-track-transparent">
        <ul className="space-y-1">
          {emails.map((email) => (
            <li key={email.id}>
              <div
                className={`group flex items-center justify-between rounded-2xl border border-transparent px-3 py-2 transition-all ${
                  activeEmailId === email.id
                    ? 'bg-indigo-500/10 text-indigo-600 shadow-sm dark:bg-indigo-500/20 dark:text-indigo-200'
                    : 'text-slate-600 hover:border-indigo-100 hover:bg-white/70 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-900/70'
                }`}
                onClick={() => onSelectEmail(email.id)}
              >
                {editingEmail?.id === email.id ? (
                  <input
                    ref={inputRef}
                    type="text"
                    value={editingEmail.name}
                    onChange={(e) => setEditingEmail({ ...editingEmail, name: e.target.value })}
                    onBlur={handleSaveRename}
                    onKeyDown={handleKeyDown}
                    className="w-full rounded-lg border border-indigo-200 bg-white/90 px-2 py-1 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 dark:border-indigo-500/50 dark:bg-slate-900/80 dark:text-slate-100"
                  />
                ) : (
                  <span className="truncate font-medium">{email.name}</span>
                )}

                <div
                  className={`flex items-center gap-1 transition-opacity ${
                    editingEmail?.id === email.id ? 'opacity-0' : 'opacity-0 group-hover:opacity-100'
                  }`}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartEdit(email);
                    }}
                    className="rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-700/60 dark:hover:text-slate-200"
                  >
                    <EditIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDuplicateEmail(email.id);
                    }}
                    className="rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-700/60 dark:hover:text-slate-200"
                  >
                    <CopyIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteEmail(email.id);
                    }}
                    className="rounded-full p-1 text-red-400 hover:bg-red-100 hover:text-red-600 dark:text-red-400 dark:hover:bg-red-900/40"
                    disabled={emails.length <= 1}
                  >
                    <DeleteIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <button
        onClick={onAddEmail}
        className="secondary-button mt-5 w-full justify-center"
      >
        <PlusIcon />
        新規メールを追加
      </button>
    </div>
  );
};

