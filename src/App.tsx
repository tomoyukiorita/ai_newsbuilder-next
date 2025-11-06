'use client';

import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Email, NewsletterComponent, ScenarioStep, WaitStep, EmailStep } from './types';
import { PromptControls } from './components/PromptControls';
import { EmailList } from './components/EmailList';
import { ScenarioEditor } from './components/ScenarioEditor';
import { Preview } from './components/Preview';
import { EditorModal } from './components/EditorModal';
import { InsertionModal } from './components/InsertionModal';
import { generateHtmlComponent } from './services/geminiService';
import { SparklesIcon } from './components/icons';

const createInitialData = () => {
  const headerComponentId = uuidv4();
  const bodyComponentId = uuidv4();
  const footerComponentId = uuidv4();
  const emailId = uuidv4();

  return {
    emails: [
      {
        id: emailId,
        name: 'Welcome Newsletter',
        components: [
          {
            id: headerComponentId,
            html: `<table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #ffffff;"><tr><td align="center" style="padding: 20px 0;"><img src="https://picsum.photos/150/50" alt="Company Logo" style="display: block;"/></td></tr></table>`,
          },
          {
            id: bodyComponentId,
            html: `<table width="100%" border="0" cellspacing="0" cellpadding="20" style="background-color: #ffffff;"><tr><td style="font-family: Arial, sans-serif; font-size: 16px; color: #333333; padding: 20px;"><h1 style="color: #1a1a1a; font-family: Georgia, serif;">Welcome to our Newsletter!</h1><p>We are so happy to have you here. This is where you can write a compelling welcome message to your new subscribers.</p><table border="0" cellspacing="0" cellpadding="0"><tr><td align="center" style="border-radius: 5px;" bgcolor="#007bff"><a href="#" target="_blank" style="font-size: 16px; font-family: Arial, sans-serif; color: #ffffff; text-decoration: none; border-radius: 5px; padding: 12px 25px; border: 1px solid #007bff; display: inline-block;">Get Started</a></td></tr></table></td></tr></table>`,
          },
          {
            id: footerComponentId,
            html: `<table width="100%" border="0" cellspacing="0" cellpadding="10" style="background-color: #f2f2f2;"><tr><td align="center" style="font-family: Arial, sans-serif; font-size: 12px; color: #666666; padding: 20px;">© 2024 Your Company. All rights reserved.<br><a href="#" style="color: #666666;">Unsubscribe</a></td></tr></table>`,
          },
        ],
      },
    ],
    scenario: [{ type: 'email' as const, id: uuidv4(), emailId }],
  };
};

function App() {
  const [emails, setEmails] = useState<Email[]>(() => {
    try {
      const saved = typeof window !== 'undefined' ? localStorage.getItem('emails') : null;
      return saved ? JSON.parse(saved) : createInitialData().emails;
    } catch (error) {
      console.error('Failed to parse emails from localStorage', error);
      return createInitialData().emails;
    }
  });
  const [scenario, setScenario] = useState<ScenarioStep[]>(() => {
    try {
      const saved = typeof window !== 'undefined' ? localStorage.getItem('scenario') : null;
      return saved ? JSON.parse(saved) : createInitialData().scenario;
    } catch (error) {
      console.error('Failed to parse scenario from localStorage', error);
      return createInitialData().scenario;
    }
  });

  const [activeEmailId, setActiveEmailId] = useState<string | null>(() => emails[0]?.id || null);
  const [isLoading, setIsLoading] = useState(false);
  const [editingComponent, setEditingComponent] = useState<NewsletterComponent | null>(null);
  const [insertionIndex, setInsertionIndex] = useState<number | null>(null);

  useEffect(() => {
    localStorage.setItem('emails', JSON.stringify(emails));
  }, [emails]);

  useEffect(() => {
    localStorage.setItem('scenario', JSON.stringify(scenario));
  }, [scenario]);

  const activeEmail = emails.find((e) => e.id === activeEmailId);

  const handleAddEmail = () => {
    const newEmail: Email = {
      id: uuidv4(),
      name: `新規メール ${emails.length + 1}`,
      components: [],
    };
    setEmails([...emails, newEmail]);
    setActiveEmailId(newEmail.id);
  };

  const handleDeleteEmail = (id: string) => {
    if (emails.length <= 1) {
      alert('最後のメールは削除できません。');
      return;
    }
    const newEmails = emails.filter((e) => e.id !== id);
    setEmails(newEmails);
    setScenario(scenario.filter((step) => step.type === 'wait' || step.emailId !== id));
    if (activeEmailId === id) {
      setActiveEmailId(newEmails[0]?.id || null);
    }
  };

  const handleDuplicateEmail = (id: string) => {
    const emailToDuplicate = emails.find((e) => e.id === id);
    if (!emailToDuplicate) return;
    const newEmail: Email = {
      ...emailToDuplicate,
      id: uuidv4(),
      name: `${emailToDuplicate.name} のコピー`,
      components: emailToDuplicate.components.map((c) => ({ ...c, id: uuidv4() })),
    };
    setEmails([...emails, newEmail]);
    setActiveEmailId(newEmail.id);
  };

  const handleRenameEmail = (id: string, newName: string) => {
    setEmails(emails.map((e) => (e.id === id ? { ...e, name: newName } : e)));
  };

  const handleAddComponentAtIndex = (html: string, index: number) => {
    if (!activeEmail) return;
    const newComponent: NewsletterComponent = { id: uuidv4(), html };
    const newComponents = [...activeEmail.components];
    newComponents.splice(index, 0, newComponent);

    setEmails(
      emails.map((e) => (e.id === activeEmailId ? { ...e, components: newComponents } : e)),
    );
  };

  const handleRequestInsertion = (index: number) => {
    setInsertionIndex(index);
  };

  const handleDeleteComponent = (componentId: string) => {
    if (!activeEmail) return;
    const newComponents = activeEmail.components.filter((c) => c.id !== componentId);
    setEmails(
      emails.map((e) => (e.id === activeEmailId ? { ...e, components: newComponents } : e)),
    );
  };

  const handleDuplicateComponent = (componentId: string) => {
    if (!activeEmail) return;
    const componentIndex = activeEmail.components.findIndex((c) => c.id === componentId);
    if (componentIndex === -1) return;

    const originalComponent = activeEmail.components[componentIndex];
    const newComponent: NewsletterComponent = {
      ...originalComponent,
      id: uuidv4(),
    };

    const newComponents = [...activeEmail.components];
    newComponents.splice(componentIndex + 1, 0, newComponent);
    setEmails(
      emails.map((e) => (e.id === activeEmailId ? { ...e, components: newComponents } : e)),
    );
  };

  const handleMoveComponent = (componentId: string, direction: 'up' | 'down') => {
    if (!activeEmail) return;
    const index = activeEmail.components.findIndex((c) => c.id === componentId);
    if (index === -1) return;

    const newComponents = [...activeEmail.components];
    const [item] = newComponents.splice(index, 1);
    const newIndex = direction === 'up' ? index - 1 : index + 1;

    if (newIndex >= 0 && newIndex <= newComponents.length) {
      newComponents.splice(newIndex, 0, item);
      setEmails(
        emails.map((e) => (e.id === activeEmailId ? { ...e, components: newComponents } : e)),
      );
    }
  };

  const handleEditComponent = (componentId: string) => {
    const component = activeEmail?.components.find((c) => c.id === componentId);
    if (component) setEditingComponent(component);
  };

  const handleSaveComponent = (id: string, newHtml: string) => {
    if (!activeEmail) return;
    const newComponents = activeEmail.components.map((c) =>
      c.id === id ? { ...c, html: newHtml } : c,
    );
    setEmails(
      emails.map((e) => (e.id === activeEmailId ? { ...e, components: newComponents } : e)),
    );
    setEditingComponent(null);
  };

  const handleAddEmailStep = (emailId: string) => {
    const newStep: EmailStep = { type: 'email', id: uuidv4(), emailId };
    setScenario([...scenario, newStep]);
  };

  const handleAddWaitStep = (days: number) => {
    const newStep: WaitStep = { type: 'wait', id: uuidv4(), days };
    setScenario([...scenario, newStep]);
  };

  const handleRemoveStep = (id: string) => {
    setScenario((prev) => prev.filter((step) => step.id !== id));
  };

  const handleUpdateEmailStep = (id: string, emailId: string) => {
    setScenario((prev) =>
      prev.map((step) => (step.id === id && step.type === 'email' ? { ...step, emailId } : step)),
    );
  };

  const handleUpdateWaitStep = (id: string, days: number) => {
    setScenario((prev) =>
      prev.map((step) => (step.id === id && step.type === 'wait' ? { ...step, days } : step)),
    );
  };

  const handleReorderScenario = (steps: ScenarioStep[]) => {
    setScenario(steps);
  };

  const handleGenerateFromMainPanel = async (prompt: string) => {
    if (!activeEmail) {
      alert('コンポーネントを生成する前に、メールを選択してください。');
      return;
    }
    setIsLoading(true);
    try {
      const html = await generateHtmlComponent(prompt);
      if (!html.startsWith('<p style="color: red')) {
        handleAddComponentAtIndex(html, activeEmail.components.length);
      } else {
        alert(`コンポーネントの生成に失敗しました:\n${html.replace(/<[^>]*>?/gm, '')}`);
      }
    } catch (error) {
      console.error('Generation failed:', error);
      alert('コンポーネント生成中に予期せぬエラーが発生しました。');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateAndInsert = async (prompt: string) => {
    if (insertionIndex === null || !activeEmail) {
      return;
    }

    setIsLoading(true);
    try {
      const html = await generateHtmlComponent(prompt);
      if (!html.startsWith('<p style="color: red')) {
        handleAddComponentAtIndex(html, insertionIndex);
        setInsertionIndex(null);
      } else {
        alert(`コンポーネントの生成に失敗しました:\n${html.replace(/<[^>]*>?/gm, '')}`);
      }
    } catch (error) {
      console.error('Generation failed:', error);
      alert('コンポーネント生成中に予期せぬエラーが発生しました。');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-60 blur-3xl dark:opacity-40" aria-hidden>
        <div className="absolute left-[10%] top-[15%] h-56 w-56 rounded-full bg-indigo-200/40 dark:bg-indigo-500/30" />
        <div className="absolute right-[8%] top-[5%] h-72 w-72 rounded-full bg-cyan-200/40 dark:bg-cyan-500/25" />
        <div className="absolute bottom-[12%] left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-pink-200/40 dark:bg-pink-500/20" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col gap-10 px-4 pb-16 pt-12 sm:px-6 lg:px-10">
        <header className="glass-panel overflow-hidden px-8 py-7">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="space-y-4">
              <div className="section-label">AI Newsletter Studio</div>
              <div className="flex items-center gap-3 text-3xl font-semibold text-slate-900 dark:text-white sm:text-4xl">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-500 dark:bg-indigo-400/10 dark:text-indigo-300">
                  <SparklesIcon className="h-6 w-6" />
                </span>
                <span>AIニュースレタービルダー</span>
              </div>
              <p className="max-w-3xl text-base text-slate-600 dark:text-slate-300">
                Gemini を活用してテンプレート生成からシナリオ設計までを一気通貫で。洗練されたメール体験を最短で届けましょう。
              </p>
            </div>
            <div className="flex flex-col items-end gap-3">
              <button className="primary-button">
                <SparklesIcon className="h-5 w-5" />
                新しいキャンペーンを構築
              </button>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Gemini 2.5 Flash 連携 / 2025年版</span>
            </div>
          </div>
          <div className="card-divider mt-8" />
          <div className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/70 px-4 py-3 text-slate-600 shadow-sm dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-300">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-500 dark:bg-indigo-500/20 dark:text-indigo-300">
                ✨
              </span>
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest text-indigo-500 dark:text-indigo-300">AI生成</div>
                <div className="font-semibold">ワンクリックで HTML ブロック作成</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/70 px-4 py-3 text-slate-600 shadow-sm dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-300">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-500 dark:bg-sky-500/20 dark:text-sky-300">
                🧭
              </span>
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest text-sky-500 dark:text-sky-300">シナリオ</div>
                <div className="font-semibold">ドラッグ操作で配信順を調整</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/70 px-4 py-3 text-slate-600 shadow-sm dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-300">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500 dark:bg-amber-500/20 dark:text-amber-300">
                📊
              </span>
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest text-amber-500 dark:text-amber-300">プレビュー</div>
                <div className="font-semibold">リアルタイムで仕上がりを確認</div>
              </div>
            </div>
          </div>
        </header>

        <main className="grid flex-1 grid-cols-1 gap-8 2xl:grid-cols-[380px_minmax(0,1fr)] xl:grid-cols-[350px_minmax(0,1fr)] xl:gap-10">
          <aside className="flex w-full max-w-xl flex-col gap-7">
            <PromptControls onGenerate={handleGenerateFromMainPanel} isLoading={isLoading} />
            <EmailList
              emails={emails}
              activeEmailId={activeEmailId}
              onSelectEmail={setActiveEmailId}
              onAddEmail={handleAddEmail}
              onDeleteEmail={handleDeleteEmail}
              onDuplicateEmail={handleDuplicateEmail}
              onRenameEmail={handleRenameEmail}
            />
            <ScenarioEditor
              scenario={scenario}
              emails={emails}
              onAddEmailStep={handleAddEmailStep}
              onAddWaitStep={handleAddWaitStep}
              onRemoveStep={handleRemoveStep}
              onUpdateEmailStep={handleUpdateEmailStep}
              onUpdateWaitStep={handleUpdateWaitStep}
              onReorderSteps={handleReorderScenario}
            />
          </aside>

          <section className="glass-panel w-full p-6 xl:p-8">
            <Preview
              email={activeEmail || null}
              onEditComponent={handleEditComponent}
              onDeleteComponent={handleDeleteComponent}
              onDuplicateComponent={handleDuplicateComponent}
              onMoveComponent={handleMoveComponent}
              onAddComponent={handleRequestInsertion}
            />
          </section>
        </main>

        <footer className="pb-4 text-center text-xs text-slate-500 dark:text-slate-400">
          © {new Date().getFullYear()} AI Newsletter Builder — Crafted with Tailwind CSS &amp; Next.js 15
        </footer>
      </div>

      {editingComponent && activeEmail && (
        <EditorModal
          key={editingComponent.id}
          component={editingComponent}
          onSave={handleSaveComponent}
          onClose={() => setEditingComponent(null)}
        />
      )}

      {insertionIndex !== null && (
        <InsertionModal
          isLoading={isLoading}
          onGenerate={handleGenerateAndInsert}
          onClose={() => setInsertionIndex(null)}
        />
      )}
    </div>
  );
}

export default App;

