import { NextResponse } from 'next/server';
import { generateHtmlComponent } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';

    if (!prompt) {
      return NextResponse.json({ error: 'プロンプトが空です。' }, { status: 400 });
    }

    const html = await generateHtmlComponent(prompt);
    return NextResponse.json({ html });
  } catch (error) {
    console.error('Failed to handle /api/generate request:', error);
    const message = error instanceof Error ? error.message : '不明なエラーが発生しました。';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

