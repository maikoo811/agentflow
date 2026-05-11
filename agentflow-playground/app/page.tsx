import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-purple-600">
      <div className="max-w-5xl mx-auto px-4 py-20">
        {/* Header */}
        <div className="text-center text-white mb-20">
          <h1 className="text-6xl md:text-7xl font-bold mb-6">
            Build AI Agents<br />in 5 Minutes
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-white/90">
            LangGraphよりシンプル。TypeScriptで型安全。<br />
            3行のコードでエージェントが動く。
          </p>

          {/* Code Example */}
          <div className="bg-gray-900/90 backdrop-blur rounded-xl p-6 mb-8 max-w-2xl mx-auto">
            <pre className="text-left">
              <code className="text-green-400 font-mono text-sm">
{`const agent = new Agent({ model: 'gpt-4o' });
const result = await agent.run('Research AI trends');
console.log(result);`}
              </code>
            </pre>
          </div>

          <Link
            href="/playground"
            className="inline-block bg-white text-purple-600 px-8 py-4 rounded-lg text-lg font-bold hover:bg-purple-50 transition shadow-lg"
          >
            Try Playground →
          </Link>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 text-white">
          <div className="text-center">
            <div className="text-5xl mb-4">🚀</div>
            <h3 className="text-2xl font-bold mb-3">シンプル</h3>
            <p className="text-white/80 text-lg">
              LangGraphの1/10のコード量。<br />
              学習コストほぼゼロ。
            </p>
          </div>

          <div className="text-center">
            <div className="text-5xl mb-4">⚡</div>
            <h3 className="text-2xl font-bold mb-3">高速</h3>
            <p className="text-white/80 text-lg">
              余計なオーバーヘッドなし。<br />
              直接LLM APIを叩く。
            </p>
          </div>

          <div className="text-center">
            <div className="text-5xl mb-4">🔒</div>
            <h3 className="text-2xl font-bold mb-3">型安全</h3>
            <p className="text-white/80 text-lg">
              TypeScript完全対応。<br />
              IDEの補完が効く。
            </p>
          </div>
        </div>

        {/* Comparison */}
        <div className="mt-20 text-white">
          <h2 className="text-3xl font-bold text-center mb-10">
            LangGraph vs AgentFlow
          </h2>

          <div className="grid md:grid-cols-2 gap-8">
            {/* LangGraph */}
            <div className="bg-white/10 backdrop-blur rounded-xl p-6">
              <h3 className="text-xl font-bold mb-4 text-red-300">
                ❌ LangGraph
              </h3>
              <pre className="text-sm text-white/70 overflow-auto">
{`from langgraph.graph import StateGraph
from langgraph.prebuilt import ToolExecutor

# 20+ lines of setup code...
graph = StateGraph(AgentState)
graph.add_node("agent", call_model)
graph.add_node("action", tool_executor)
graph.add_edge("agent", "action")
# ... more configuration`}
              </pre>
            </div>

            {/* AgentFlow */}
            <div className="bg-white/10 backdrop-blur rounded-xl p-6">
              <h3 className="text-xl font-bold mb-4 text-green-300">
                ✅ AgentFlow
              </h3>
              <pre className="text-sm text-green-400 overflow-auto">
{`const agent = new Agent({
  model: 'gpt-4o',
  tools: [myTool],
});

await agent.run('Do something');

// That's it!`}
              </pre>
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="mt-20 text-center">
          <Link
            href="/playground"
            className="inline-block bg-white text-purple-600 px-10 py-5 rounded-lg text-xl font-bold hover:bg-purple-50 transition shadow-lg"
          >
            Start Building Now →
          </Link>
          <p className="text-white/70 mt-4">
            No installation required. Try in browser.
          </p>
        </div>
      </div>
    </div>
  );
}
