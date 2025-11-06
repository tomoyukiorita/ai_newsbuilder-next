import 'server-only';

import { GoogleGenAI } from '@google/genai';

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | undefined;

const getClient = () => {
  const apiKey = process.env.API_KEY ?? process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('API_KEY environment variable not set');
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({ apiKey });
    cachedApiKey = apiKey;
  }
  return cachedClient;
};

export const generateHtmlComponent = async (prompt: string): Promise<string> => {
  const fullPrompt = `
    You are an expert HTML email developer. Your task is to generate a single, self-contained HTML component for an email newsletter based on the user's request.

    **CRITICAL RULES:**
    1. **Use Table-Based Layouts:** All layouts must be created using \`<table>\` elements for maximum compatibility with email clients like Outlook. Do not use \`div\`s with flexbox or grid for layout.
    2. **Use Inline CSS:** All styles MUST be inline CSS attributes (e.g., \`<td style="font-family: Arial, sans-serif; color: #333333;">\`). Do not use \`<style>\` blocks or external stylesheets.
    3. **Be Self-Contained:** The generated HTML should be a complete, ready-to-use snippet. Do not include \`<html>\`, \`<head>\`, or \`<body>\` tags.
    4. **Use Placeholder Images:** If images are requested, use \`https://picsum.photos/width/height\` for placeholders. Make sure width and height are specified.
    5. **Do not output any text other than the HTML code itself.** Do not add explanations, markdown backticks for code blocks, or any other surrounding text. Just provide the raw HTML.

    **User Request:**
    "${prompt}"

    **OUTPUT ONLY THE RAW HTML CODE.**
  `;

  try {
    const client = getClient();
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPrompt,
    });

    const rawText = response.text?.trim() ?? '';
    if (!rawText) {
      return '<p style="color: red; font-family: sans-serif;">コンポーネントの生成結果が空でした。</p>';
    }
    return rawText.replace(/^```html\s*|```\s*$/g, '').trim();
  } catch (error) {
    console.error('Error generating HTML component:', error);
    if (error instanceof Error) {
      return `<p style="color: red; font-family: sans-serif;">エラー: ${error.message}</p>`;
    }
    return '<p style="color: red; font-family: sans-serif;">コンポーネントの生成中に不明なエラーが発生しました。</p>';
  }
};

