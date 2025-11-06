'use client';

import React, { useState, useEffect } from 'react';
import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon, UpArrowIcon } from './icons';

interface EditorPanelProps {
  selectedElement: HTMLElement;
  onSelectElement: (element: HTMLElement | null) => void;
  onClose: () => void;
  onDomUpdate: () => void;
}

const Section: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({
  title,
  children,
  className = '',
}) => (
  <div className={`border-t border-gray-200 dark:border-gray-700 pt-3 mt-3 first:mt-0 first:pt-0 first:border-t-0 ${className}`}>
    <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">{title}</h4>
    <div className="space-y-2">{children}</div>
  </div>
);

const LabeledInput: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block text-xs text-gray-500 dark:text-gray-400">
    <span className="mb-1 block">{label}</span>
    {children}
  </label>
);

const parseRgbToHex = (rgbString: string): string => {
  if (!rgbString || !rgbString.startsWith('rgb')) {
    return '#000000';
  }
  const match = rgbString.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) return '#000000';
  const toHex = (c: number) => ('0' + c.toString(16)).slice(-2);
  return `#${toHex(parseInt(match[1], 10))}${toHex(parseInt(match[2], 10))}${toHex(parseInt(match[3], 10))}`;
};

export const EditorPanel: React.FC<EditorPanelProps> = ({ selectedElement, onSelectElement, onClose, onDomUpdate }) => {
  const [tagName, setTagName] = useState('');
  const [textContent, setTextContent] = useState('');
  const [href, setHref] = useState('');
  const [src, setSrc] = useState('');
  const [alt, setAlt] = useState('');
  const [bgColor, setBgColor] = useState('');
  const [textColor, setTextColor] = useState('');

  useEffect(() => {
    if (!selectedElement) return;

    const tag = selectedElement.tagName.toLowerCase();
    setTagName(tag);

    const childNodes = Array.from(selectedElement.childNodes) as ChildNode[];

    const directText = childNodes
      .filter((n): n is ChildNode => n.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent)
      .join('')
      .trim();
    setTextContent(directText);

    if (selectedElement instanceof HTMLAnchorElement) setHref(selectedElement.getAttribute('href') || '');
    if (selectedElement instanceof HTMLImageElement) {
      setSrc(selectedElement.getAttribute('src') || '');
      setAlt(selectedElement.getAttribute('alt') || '');
    }

    const computedStyle = window.getComputedStyle(selectedElement);
    setBgColor(parseRgbToHex(selectedElement.style.backgroundColor || computedStyle.backgroundColor));
    setTextColor(parseRgbToHex(selectedElement.style.color || computedStyle.color));
  }, [selectedElement]);

  const handleStyleChange = (property: string, value: string) => {
    (selectedElement.style as any)[property] = value;
    onDomUpdate();
  };

  const handleAttributeChange = (attribute: string, value: string) => {
    selectedElement.setAttribute(attribute, value);
    onDomUpdate();
  };

  const handleTextContentChange = (newText: string) => {
    const textNodes = Array.from(selectedElement.childNodes) as ChildNode[];
    let textNode = textNodes.find((node): node is ChildNode => node.nodeType === Node.TEXT_NODE);
    if (!textNode) {
      textNode = selectedElement.ownerDocument?.createTextNode('') ?? document.createTextNode('');
      selectedElement.insertBefore(textNode, selectedElement.firstChild);
    }
    textNode.textContent = newText;
    onDomUpdate();
  };

  const handleAlignmentChange = (value: 'left' | 'center' | 'right') => {
    if (!selectedElement) return;

    const computedDisplay = window.getComputedStyle(selectedElement);
    const tag = selectedElement.tagName.toLowerCase();
    const inlineLikeTags = ['img', 'button', 'a', 'span'];
    const alignmentParentSelector = 'td, th, div, section, article, header, footer, main, p';
    const ancestorAlignmentTags = ['td', 'th', 'tr', 'table', 'div', 'section', 'article', 'header', 'footer', 'main', 'p'];

    const applyMarginAlignment = (element: HTMLElement | null) => {
      if (!element) return;
      const elementStyle = element.style as any;

      if (value === 'center') {
        elementStyle.marginLeft = 'auto';
        elementStyle.marginRight = 'auto';
      } else if (value === 'right') {
        elementStyle.marginLeft = 'auto';
        elementStyle.marginRight = '0';
      } else {
        elementStyle.marginLeft = '0';
        elementStyle.marginRight = 'auto';
      }
    };

    const setAlignmentAttributes = (element: HTMLElement | null) => {
      if (!element) return;
      (element.style as any).textAlign = value;

      const elementTag = element.tagName.toLowerCase();
      if (['td', 'th', 'table', 'tr'].includes(elementTag)) {
        element.setAttribute('align', value);
      }
    };

    let target: HTMLElement = selectedElement;

    if (
      inlineLikeTags.includes(tag) ||
      computedDisplay.display === 'inline' ||
      computedDisplay.display === 'inline-block'
    ) {
      const ancestor = selectedElement.closest(alignmentParentSelector);
      if (ancestor instanceof HTMLElement) {
        target = ancestor;
      }
    }

    setAlignmentAttributes(target);
    if (target !== selectedElement) {
      const closestCell = selectedElement.closest('td, th');
      setAlignmentAttributes(closestCell instanceof HTMLElement ? closestCell : null);
    }

    const ancestorTargets: HTMLElement[] = [];
    let ancestorCursor = target.parentElement;
    while (ancestorCursor) {
      const ancestorTag = ancestorCursor.tagName.toLowerCase();
      if (ancestorAlignmentTags.includes(ancestorTag)) {
        if (!ancestorTargets.includes(ancestorCursor)) {
          ancestorTargets.push(ancestorCursor);
        }
      }
      ancestorCursor = ancestorCursor.parentElement;
    }

    ancestorTargets.forEach((alignmentTarget) => {
      setAlignmentAttributes(alignmentTarget);
      if (alignmentTarget.tagName.toLowerCase() === 'table') {
        applyMarginAlignment(alignmentTarget);
      }
    });

    if (inlineLikeTags.includes(tag)) {
      const elStyle = selectedElement.style as any;
      if (!elStyle.display || elStyle.display === 'inline') {
        elStyle.display = 'inline-block';
      }

      applyMarginAlignment(selectedElement);
    }

    const relevantChildren = Array.from(target.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    );

    relevantChildren.forEach((child) => {
      const childTag = child.tagName.toLowerCase();

      if (childTag === 'table') {
        const childStyle = child.style as any;
        if (!childStyle.display || childStyle.display === 'inline') {
          childStyle.display = 'block';
        }
        setAlignmentAttributes(child);
        applyMarginAlignment(child);
        return;
      }

      if (['a', 'button', 'span', 'img'].includes(childTag)) {
        if (!child.style.display || child.style.display === 'inline') {
          child.style.display = 'inline-block';
        }
        applyMarginAlignment(child);
      }
    });

    const nestedTables = target.querySelectorAll('table');
    nestedTables.forEach((table) => {
      if (!(table instanceof HTMLElement)) return;
      setAlignmentAttributes(table);

      table.querySelectorAll('td, th').forEach((cell) => {
        if (cell instanceof HTMLElement) {
          setAlignmentAttributes(cell);
        }
      });

      applyMarginAlignment(table as HTMLElement);
    });

    onDomUpdate();
  };

  const handleSelectParent = () => {
    const parent = selectedElement.parentElement?.closest('[data-editable]');
    if (parent) {
      onSelectElement(parent as HTMLElement);
    }
  };

  const canEditText = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'a', 'span', 'button', 'td', 'th'].includes(tagName);
  const canHaveBgColor = ['td', 'tr', 'th', 'table', 'tbody', 'thead', 'tfoot', 'p', 'h1', 'h2'].includes(tagName);
  const canHaveTextColor = canEditText;

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900 rounded-md border border-gray-200 dark:border-gray-700 text-sm">
      <div className="p-3 border-b dark:border-gray-700 flex justify-between items-center bg-white dark:bg-gray-800 rounded-t-md">
        <h3 className="font-semibold text-gray-800 dark:text-gray-200">
          Editing:{' '}
          <code className="bg-gray-200 dark:bg-gray-700 px-1.5 py-0.5 rounded">&lt;{tagName}&gt;</code>
        </h3>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white text-2xl leading-none"
        >
          &times;
        </button>
      </div>

      <div className="grow p-4 overflow-y-auto">
        {tagName === 'a' && (
          <Section title="Link">
            <LabeledInput label="URL (href)">
              <input
                type="text"
                value={href}
                onChange={(e) => {
                  setHref(e.target.value);
                  handleAttributeChange('href', e.target.value);
                }}
                className="w-full p-1.5 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
              />
            </LabeledInput>
          </Section>
        )}
        {tagName === 'img' && (
          <Section title="Image">
            <LabeledInput label="Source (src)">
              <input
                type="text"
                value={src}
                onChange={(e) => {
                  setSrc(e.target.value);
                  handleAttributeChange('src', e.target.value);
                }}
                className="w-full p-1.5 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
              />
            </LabeledInput>
            <LabeledInput label="Alt Text">
              <input
                type="text"
                value={alt}
                onChange={(e) => {
                  setAlt(e.target.value);
                  handleAttributeChange('alt', e.target.value);
                }}
                className="w-full p-1.5 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
              />
            </LabeledInput>
          </Section>
        )}
        {canEditText && (
          <Section title="Text Content">
            <textarea
              value={textContent ?? ''}
              onChange={(e) => {
                setTextContent(e.target.value);
                handleTextContentChange(e.target.value);
              }}
              rows={3}
              className="w-full p-1.5 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
            />
          </Section>
        )}

        <Section title="Styling">
          <div className="grid grid-cols-2 gap-4">
            {canHaveTextColor && (
              <LabeledInput label="Text Color">
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => {
                      setTextColor(e.target.value);
                      handleStyleChange('color', e.target.value);
                    }}
                    className="w-8 h-8 p-0 border-none rounded cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={textColor}
                    onChange={(e) => {
                      setTextColor(e.target.value);
                      handleStyleChange('color', e.target.value);
                    }}
                    className="w-full p-1.5 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                  />
                </div>
              </LabeledInput>
            )}
            {canHaveBgColor && (
              <LabeledInput label="Background">
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => {
                      setBgColor(e.target.value);
                      handleStyleChange('backgroundColor', e.target.value);
                    }}
                    className="w-8 h-8 p-0 border-none rounded cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={bgColor}
                    onChange={(e) => {
                      setBgColor(e.target.value);
                      handleStyleChange('backgroundColor', e.target.value);
                    }}
                    className="w-full p-1.5 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                  />
                </div>
              </LabeledInput>
            )}
          </div>
        </Section>
        <Section title="Alignment">
          <div className="flex items-center gap-2">
            <button
              title="Align Left"
              onClick={() => handleAlignmentChange('left')}
              className="p-2 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              <AlignLeftIcon />
            </button>
            <button
              title="Align Center"
              onClick={() => handleAlignmentChange('center')}
              className="p-2 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              <AlignCenterIcon />
            </button>
            <button
              title="Align Right"
              onClick={() => handleAlignmentChange('right')}
              className="p-2 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              <AlignRightIcon />
            </button>
          </div>
        </Section>
      </div>

      <div className="p-2 border-t dark:border-gray-700 bg-white dark:bg-gray-800 rounded-b-md">
        <button
          onClick={handleSelectParent}
          className="w-full flex items-center justify-center gap-2 text-sm px-3 py-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition"
        >
          <UpArrowIcon className="w-4 h-4" />
          Select Parent
        </button>
      </div>
    </div>
  );
};

