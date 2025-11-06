'use client';

const ERROR_HTML = (message: string) =>
  `<p style="color: red; font-family: sans-serif;">エラー: ${message}</p>`;

export const generateHtmlComponent = async (prompt: string): Promise<string> => {
  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      const text = await response.text();
      return ERROR_HTML(`コンポーネントの生成に失敗しました: ${text || response.statusText}`);
    }

    const data: { html?: string; error?: string } = await response.json();

    if (data.error) {
      return ERROR_HTML(data.error);
    }

    return data.html ?? ERROR_HTML('生成結果が空です');
  } catch (error) {
    console.error('Error calling /api/generate:', error);
    if (error instanceof Error) {
      return ERROR_HTML(error.message);
    }
    return ERROR_HTML('コンポーネントの生成中に不明なエラーが発生しました。');
  }
};

