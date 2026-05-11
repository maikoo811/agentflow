'use client';

import { useState } from 'react';
import Link from 'next/link';

// サンプルコード
const SAMPLES = {
  hello: {
    name: 'Hello World',
    code: `// Example: Simple Agent
const agent = new Agent({
  model: 'claude-sonnet-4-5-20250929',
  systemPrompt: 'You are a helpful assistant'
});

const result = await agent.run('Say hello in Japanese');
console.log(result);`
  },
  tool: {
    name: 'With Tool',
    code: `// Example: Agent with Tool
const calculator = new Tool({
  name: 'calculator',
  description: 'Calculate math expressions like 2+2 or 100*456',
  parameters: {
    type: 'object',
    properties: {
      expression: {
        type: 'string',
        description: 'Math expression to calculate'
      }
    },
    required: ['expression']
  },
  execute: async (input) => {
    const result = eval(input.expression);
    console.log('[Calculator]', input.expression, '=', result);
    return String(result);
  }
});

const agent = new Agent({
  model: 'claude-sonnet-4-5-20250929',
  tools: [calculator],
});

console.log('Agent is thinking...');
console.log('');
const result = await agent.run('What is 123 * 456?');
console.log('');
console.log('Final answer:', result);`
  },
  research: {
    name: 'Research Agent',
    code: `// Example: Multi-step Agent
const agent = new Agent({
  model: 'claude-sonnet-4-5-20250929',
  systemPrompt: 'You are a research assistant'
});

// Step 1: Research
const trends = await agent.run('List 3 AI trends in 2025');
console.log('Step 1:', trends);

// Step 2: Summarize
const summary = await agent.run('Summarize in one sentence: ' + trends);
console.log('Step 2:', summary);`
  },
  autonomous: {
    name: 'Autonomous Agent',
    code: `// Autonomous problem-solving agent
const calculator = new Tool({
  name: 'calculator',
  description: 'Calculate math expressions',
  parameters: {
    type: 'object',
    properties: {
      expression: {
        type: 'string',
        description: 'Math expression like "2+2" or "365*24"'
      }
    },
    required: ['expression']
  },
  execute: async (input) => {
    const result = eval(input.expression);
    console.log('[Calculator]', input.expression, '=', result);
    return String(result);
  }
});

const getCurrentDate = new Tool({
  name: 'get_current_date',
  description: 'Get current date and time',
  execute: async () => {
    const now = new Date().toISOString().split('T')[0];
    console.log('[Date]', now);
    return now;
  }
});

const agent = new Agent({
  model: 'claude-sonnet-4-5-20250929',
  tools: [calculator, getCurrentDate],
});

console.log('Question: What date is 100 days from today?');
console.log('');
const result = await agent.run('What date is 100 days from today? Calculate and tell me.');
console.log('');
console.log('Answer:', result);`
  }
};

export default function PlaygroundPage() {
  const [code, setCode] = useState(SAMPLES.hello.code);
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRun = async () => {
    setLoading(true);
    setError('');
    setOutput('🔄 Running...\n\n');

    try {
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.error);
        setOutput('');
      } else {
        setOutput(data.output || '✅ Done (no output)');
      }
    } catch (err: any) {
      setError(`Failed to execute: ${err.message}`);
      setOutput('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-gray-900 text-white p-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-xl font-bold hover:text-purple-400 transition">
            ← AgentFlow
          </Link>
          <span className="text-gray-500">|</span>
          <span className="text-gray-400">Playground</span>
        </div>

        {/* Sample Selector */}
        <div className="flex items-center gap-4">
          <select
            className="bg-gray-800 px-4 py-2 rounded border border-gray-700 hover:border-gray-600 transition"
            onChange={(e) => setCode(SAMPLES[e.target.value as keyof typeof SAMPLES].code)}
            defaultValue="hello"
          >
            {Object.entries(SAMPLES).map(([key, sample]) => (
              <option key={key} value={key}>
                {sample.name}
              </option>
            ))}
          </select>

          <button
            onClick={handleRun}
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-700 px-6 py-2 rounded font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition shadow"
          >
            {loading ? '⏳ Running...' : '▶ Run'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 grid md:grid-cols-2 gap-0 overflow-hidden">
        {/* Left: Code Editor */}
        <div className="flex flex-col border-r border-gray-300">
          <div className="bg-gray-200 px-4 py-2 font-semibold text-sm border-b border-gray-300">
            📝 Code
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="flex-1 p-4 font-mono text-sm border-0 resize-none focus:outline-none"
            spellCheck={false}
            placeholder="Write your agent code here..."
          />
        </div>

        {/* Right: Output */}
        <div className="flex flex-col">
          <div className="bg-gray-200 px-4 py-2 font-semibold text-sm border-b border-gray-300">
            📤 Output
          </div>
          <div className="flex-1 p-4 bg-gray-900 text-green-400 font-mono text-sm overflow-auto">
            {error && (
              <div className="text-red-400 mb-4 p-3 bg-red-900/20 rounded">
                <div className="font-bold mb-1">❌ Error</div>
                <pre className="whitespace-pre-wrap text-sm">{error}</pre>
              </div>
            )}
            <pre className="whitespace-pre-wrap">{output}</pre>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-200 p-2 text-center text-sm text-gray-600 border-t border-gray-300">
        💡 Tip: Use <code className="bg-gray-300 px-1 rounded">console.log()</code> to see output
      </footer>
    </div>
  );
}
