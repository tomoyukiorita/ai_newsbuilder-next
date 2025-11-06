'use client';

import React, { useState, useEffect, useRef } from 'react';
import { NewsletterComponent } from '../types';
import { EditorPanel } from './EditorPanel';

interface EditorModalProps {
  component: NewsletterComponent;
  onSave: (id: string, newHtml: string) => void;
  onClose: () => void;
}

export const EditorModal: React.FC<EditorModalProps> = ({ component, onSave, onClose }) => {
  const [html, setHtml] = useState(component.html);
  const [editingTarget, setEditingTarget] = useState<HTMLElement | null>(null);
  const [panelSelectedElement, setPanelSelectedElement] = useState<HTMLElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    setHtml(component.html);
  }, [component]);

  const attachIframeStyles = (doc: Document) => {
    const existingStyle = doc.querySelector('#editor-styles');
    if (existingStyle) existingStyle.remove();

    const style = doc.createElement('style');
    style.id = 'editor-styles';
    style.textContent = `
      [data-editable] {
        transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        position: relative;
      }
      [data-editable]:hover {
        outline: 2px solid rgba(99, 102, 241, 0.6) !important;
        outline-offset: 2px !important;
        background: rgba(99, 102, 241, 0.03) !important;
        box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1), 
                    0 4px 12px rgba(99, 102, 241, 0.15) !important;
        cursor: pointer;
      }
      [data-editable-selected] {
        outline: 2px solid rgba(79, 70, 229, 1) !important;
        outline-offset: 2px !important;
        background: rgba(79, 70, 229, 0.05) !important;
        box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.2),
                    0 8px 24px rgba(79, 70, 229, 0.25),
                    inset 0 0 0 1px rgba(255, 255, 255, 0.1) !important;
      }
      [data-panel-selected] {
        outline: 2px solid rgba(245, 158, 11, 1) !important;
        outline-offset: 2px !important;
        background: rgba(245, 158, 11, 0.05) !important;
        box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.25),
                    0 8px 24px rgba(245, 158, 11, 0.3),
                    inset 0 0 0 1px rgba(255, 255, 255, 0.15) !important;
      }
      [data-inline-editing] {
        outline: 2px solid rgba(59, 130, 246, 1) !important;
        outline-offset: 2px !important;
        background: rgba(59, 130, 246, 0.05) !important;
        box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.25),
                    0 8px 24px rgba(59, 130, 246, 0.3),
                    inset 0 1px 2px rgba(255, 255, 255, 0.2) !important;
      }
    `;
    doc.head.appendChild(style);
  };

  const attachIframeEvents = (doc: Document) => {
    doc.body.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      doc.querySelectorAll('[data-editable-selected]').forEach((el) => {
        el.removeAttribute('data-editable-selected');
      });

      const target = e.target as HTMLElement;
      const editableTarget = target.closest<HTMLElement>('[data-editable]');

      if (editableTarget) {
        editableTarget.setAttribute('data-editable-selected', 'true');
        setEditingTarget(editableTarget);
        setPanelSelectedElement(editableTarget);
      } else {
        setEditingTarget(null);
        setPanelSelectedElement(null);
      }
    });

    doc.body.addEventListener('dblclick', (e) => {
      const target = e.target as HTMLElement;
      const clickedElement = target.closest<HTMLElement>('[data-editable]');
      if (!clickedElement) return;

      const blockParents = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'td', 'th'];
      const parentBlock = clickedElement.closest<HTMLElement>(blockParents.join(','));

      const finalTarget = parentBlock || clickedElement;
      const isTextElement = !['IMG'].includes(finalTarget.tagName);

      if (isTextElement) {
        e.preventDefault();
        e.stopPropagation();
        setEditingTarget(null);
        setPanelSelectedElement(null);

        finalTarget.setAttribute('contenteditable', 'true');
        finalTarget.setAttribute('data-inline-editing', 'true');
        finalTarget.focus();

        const onBlur = () => {
          finalTarget.removeAttribute('contenteditable');
          finalTarget.removeAttribute('data-inline-editing');

          setTimeout(() => {
            const iframe = iframeRef.current;
            if (iframe?.contentDocument?.body) {
              const newBodyHtml = iframe.contentDocument.body.innerHTML;
              setHtml(newBodyHtml);
            }
          }, 50);

          finalTarget.removeEventListener('blur', onBlur);
        };

        finalTarget.addEventListener('blur', onBlur);
      }
    });
  };

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const handleLoad = () => {
      const doc = iframe.contentDocument;
      if (!doc) return;
      attachIframeStyles(doc);
      attachIframeEvents(doc);
    };

    iframe.addEventListener('load', handleLoad);
    
    return () => {
      if (iframe) {
        iframe.removeEventListener('load', handleLoad);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;

    doc.querySelectorAll('[data-panel-selected]').forEach((el) => {
      el.removeAttribute('data-panel-selected');
    });

    if (panelSelectedElement) {
      panelSelectedElement.setAttribute('data-panel-selected', 'true');
    }
  }, [panelSelectedElement]);

  const updateIframeContent = (content: string) => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const parser = new DOMParser();
    const doc = parser.parseFromString(content, 'text/html');
    const editableTags = [
      'p',
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'a',
      'img',
      'button',
      'span',
      'td',
      'tr',
      'th',
      'table',
      'tbody',
      'thead',
      'tfoot',
    ];

    doc.body.querySelectorAll('*').forEach((el) => {
      const tagName = el.tagName.toLowerCase();
      if (editableTags.includes(tagName)) {
        // Always make these tags editable
        if (['a', 'img', 'button'].includes(tagName)) {
          el.setAttribute('data-editable', 'true');
          return;
        }
        
        // For text containers, check if they have block-level children
        const hasBlockChildren = Array.from(el.children).some((child) =>
          ['table', 'tbody', 'thead', 'tfoot', 'tr', 'div'].includes(child.tagName.toLowerCase()),
        );
        
        // Make editable if no block children, or if it's a table cell/heading
        if (!hasBlockChildren || ['td', 'th', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span'].includes(tagName)) {
          el.setAttribute('data-editable', 'true');
        }
      }
    });

    if (iframe.contentDocument && iframe.contentDocument.body) {
      iframe.contentDocument.body.innerHTML = doc.body.innerHTML;
      // Re-attach styles and events after updating innerHTML
      attachIframeStyles(iframe.contentDocument);
      attachIframeEvents(iframe.contentDocument);
    } else {
      iframe.srcdoc = doc.documentElement.outerHTML;
    }
  };

  useEffect(() => {
    if (iframeRef.current?.contentDocument?.body?.innerHTML !== html) {
      updateIframeContent(html);
    }
  }, [html]);

  const handleSave = () => {
    const finalHtml = html;

    const parser = new DOMParser();
    const doc = parser.parseFromString(finalHtml, 'text/html');
    doc.body
      .querySelectorAll('[data-editable], [data-editable-selected], [data-panel-selected], [data-inline-editing], [contenteditable]')
      .forEach((el) => {
        el.removeAttribute('data-editable');
        el.removeAttribute('data-editable-selected');
        el.removeAttribute('data-panel-selected');
        el.removeAttribute('data-inline-editing');
        el.removeAttribute('contenteditable');
      });

    onSave(component.id, doc.body.innerHTML);
  };

  const syncHtmlStateFromIframe = () => {
    if (iframeRef.current?.contentDocument?.body) {
      const newHtml = iframeRef.current.contentDocument.body.innerHTML;
      setHtml(newHtml);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-4 backdrop-blur-md transition-opacity">
      <div
        className="glass-panel w-full max-w-7xl max-h-[96vh] flex flex-col transform rounded-3xl p-6 shadow-[0_32px_80px_rgba(15,23,42,0.35)] transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-700">
          <div>
            <span className="section-label">Component Studio</span>
            <h2 className="mt-2 text-xl font-semibold text-slate-800 dark:text-slate-100">HTMLコンポーネントを編集</h2>
          </div>
          <button
            onClick={onClose}
            className="text-3xl leading-none text-slate-400 transition hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-100"
          >
            &times;
          </button>
        </div>
        <div className="mt-6 grow overflow-hidden md:flex md:flex-row md:gap-6">
          <div className="flex flex-col md:w-1/3">
            {panelSelectedElement ? (
              <EditorPanel
                selectedElement={panelSelectedElement}
                onSelectElement={setPanelSelectedElement}
                onClose={() => {
                  editingTarget?.removeAttribute('data-editable-selected');
                  panelSelectedElement?.removeAttribute('data-panel-selected');
                  setEditingTarget(null);
                  setPanelSelectedElement(null);
                }}
                onDomUpdate={syncHtmlStateFromIframe}
              />
            ) : (
              <>
                <div className="mb-4 rounded-2xl bg-slate-100/80 p-5 text-sm text-slate-600 dark:bg-slate-900/60 dark:text-slate-300">
                  <p className="font-semibold">編集方法:</p>
                  <ul className="list-disc list-inside mt-1">
                    <li>
                      <span className="font-semibold">ダブルクリック:</span> プレビュー上のテキストを直接編集します。
                    </li>
                    <li>
                      <span className="font-semibold">シングルクリック:</span> 画像、リンク、背景色などを編集します。
                    </li>
                  </ul>
                </div>
                <label htmlFor="html-editor" className="mb-3 text-sm font-medium text-slate-600 dark:text-slate-300">
                  HTMLコード
                </label>
                <textarea
                  id="html-editor"
                  value={html}
                  onChange={(e) => setHtml(e.target.value)}
                  className="grow w-full resize-none rounded-2xl border border-slate-200 bg-white/90 p-3 font-mono text-sm text-slate-800 shadow-inner focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100"
                  onFocus={() => {
                    setEditingTarget(null);
                    setPanelSelectedElement(null);
                  }}
                />
              </>
            )}
          </div>
          <div className="mt-6 flex flex-col md:mt-0 md:w-2/3" style={{ minHeight: '600px' }}>
            <label className="mb-3 text-sm font-medium text-slate-600 dark:text-slate-300">
              ライブプレビュー (クリック/ダブルクリックで編集)
            </label>
            <div className="glass-panel grow overflow-hidden border border-slate-200 bg-white/95 p-3 dark:border-slate-700 dark:bg-slate-950/60">
              <iframe ref={iframeRef} title="Live Preview" className="h-full w-full border-0" />
            </div>
          </div>
        </div>
        <div className="mt-8 flex justify-end gap-3 border-t border-slate-200 pt-6 dark:border-slate-700">
          <button onClick={onClose} className="secondary-button">
            キャンセル
          </button>
          <button onClick={handleSave} className="primary-button">
            変更を保存
          </button>
        </div>
      </div>
    </div>
  );
};

