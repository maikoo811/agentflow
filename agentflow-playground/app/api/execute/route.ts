import { NextRequest, NextResponse } from 'next/server';
import { Agent, Tool } from '@/lib/agent';

export async function POST(req: NextRequest) {
  try {
    const { code } = await req.json();

    if (!code || typeof code !== 'string') {
      return NextResponse.json(
        { error: 'Code is required' },
        { status: 400 }
      );
    }

    // console.log をキャプチャ
    const logs: string[] = [];
    const originalLog = console.log;

    console.log = (...args: any[]) => {
      const message = args
        .map(arg => {
          if (typeof arg === 'object') {
            return JSON.stringify(arg, null, 2);
          }
          return String(arg);
        })
        .join(' ');
      logs.push(message);
    };

    try {
      // コードを実行
      const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
      const fn = new AsyncFunction('Agent', 'Tool', 'console', code);

      await fn(Agent, Tool, console);

      console.log = originalLog;

      return NextResponse.json({
        output: logs.join('\n') || '(No output)',
      });

    } catch (executeError: any) {
      // console.log を復元
      console.log = originalLog;

      return NextResponse.json({
        error: `${executeError.message}\n\nStack:\n${executeError.stack}`,
      });
    }

  } catch (error: any) {
    return NextResponse.json({
      error: `Server error: ${error.message}`,
    }, { status: 500 });
  }
}
