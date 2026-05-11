import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';

export class Agent {
  private openai?: OpenAI;
  private anthropic?: Anthropic;
  private config: {
    model: string;
    systemPrompt?: string;
    tools?: Tool[];
    temperature?: number;
  };

  constructor(config: {
    model: string;
    systemPrompt?: string;
    tools?: Tool[];
    temperature?: number;
  }) {
    this.config = {
      temperature: 0.7,
      ...config,
    };

    // モデル名でプロバイダーを判定
    if (config.model.startsWith('claude')) {
      // Claudeモデルを使用
      this.anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
      });
    } else {
      // OpenAIモデルを使用
      if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your-openai-key-here') {
        throw new Error('OpenAI API key is not configured. Please set OPENAI_API_KEY in .env.local');
      }
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
    }
  }

  async run(input: string): Promise<string> {
    // Claudeを使用する場合
    if (this.anthropic) {
      return this.runClaude(input);
    }

    // OpenAIを使用する場合
    return this.runOpenAI(input);
  }

  private async runClaude(input: string): Promise<string> {
    if (!this.anthropic) throw new Error('Anthropic client not initialized');

    const systemPrompt = this.config.systemPrompt || 'You are a helpful assistant.';

    // ツールがある場合
    if (this.config.tools && this.config.tools.length > 0) {
      const tools = this.config.tools.map(tool => ({
        name: tool.getName(),
        description: tool.getDescription(),
        input_schema: tool.getParameters(),
      }));

      const response = await this.anthropic.messages.create({
        model: this.config.model,
        max_tokens: 4096,
        system: systemPrompt,
        messages: [{ role: 'user', content: input }],
        tools,
        temperature: this.config.temperature,
      });

      // ツール呼び出しがある場合
      const toolUseBlock = response.content.find(
        (block): block is Anthropic.Messages.ToolUseBlock => block.type === 'tool_use'
      );

      if (toolUseBlock) {
        const tool = this.config.tools.find(
          t => t.getName() === toolUseBlock.name
        );

        if (tool) {
          const result = await tool.execute(toolUseBlock.input);

          // ツール実行結果を含めて再度リクエスト
          const finalResponse = await this.anthropic.messages.create({
            model: this.config.model,
            max_tokens: 4096,
            system: systemPrompt,
            messages: [
              { role: 'user', content: input },
              { role: 'assistant', content: response.content },
              {
                role: 'user',
                content: [
                  {
                    type: 'tool_result',
                    tool_use_id: toolUseBlock.id,
                    content: String(result),
                  },
                ],
              },
            ],
            tools,
            temperature: this.config.temperature,
          });

          const textBlock = finalResponse.content.find(
            (block): block is Anthropic.Messages.TextBlock => block.type === 'text'
          );
          return textBlock?.text || '';
        }
      }

      const textBlock = response.content.find(
        (block): block is Anthropic.Messages.TextBlock => block.type === 'text'
      );
      return textBlock?.text || '';
    }

    // ツールなしの場合
    const response = await this.anthropic.messages.create({
      model: this.config.model,
      max_tokens: 4096,
      system: systemPrompt,
      messages: [{ role: 'user', content: input }],
      temperature: this.config.temperature,
    });

    const textBlock = response.content.find(
      (block): block is Anthropic.Messages.TextBlock => block.type === 'text'
    );
    return textBlock?.text || '';
  }

  private async runOpenAI(input: string): Promise<string> {
    if (!this.openai) throw new Error('OpenAI client not initialized');

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      {
        role: 'system',
        content: this.config.systemPrompt || 'You are a helpful assistant.',
      },
      {
        role: 'user',
        content: input,
      },
    ];

    // ツールがある場合
    if (this.config.tools && this.config.tools.length > 0) {
      const tools = this.config.tools.map(tool => ({
        type: 'function' as const,
        function: {
          name: tool.getName(),
          description: tool.getDescription(),
          parameters: tool.getParameters(),
        },
      }));

      const response = await this.openai.chat.completions.create({
        model: this.config.model,
        messages,
        tools,
        temperature: this.config.temperature,
      });

      const message = response.choices[0].message;

      // ツール呼び出しがある場合
      if (message.tool_calls && message.tool_calls.length > 0) {
        for (const toolCall of message.tool_calls) {
          const tool = this.config.tools.find(
            t => t.getName() === toolCall.function.name
          );

          if (tool) {
            const args = JSON.parse(toolCall.function.arguments);
            const result = await tool.execute(args.input || args);

            // ツール実行結果を追加
            messages.push(message);
            messages.push({
              role: 'tool',
              tool_call_id: toolCall.id,
              content: String(result),
            });
          }
        }

        // 最終応答を取得
        const finalResponse = await this.openai.chat.completions.create({
          model: this.config.model,
          messages,
          temperature: this.config.temperature,
        });

        return finalResponse.choices[0].message.content || '';
      }

      return message.content || '';
    }

    // ツールなしの場合
    const response = await this.openai.chat.completions.create({
      model: this.config.model,
      messages,
      temperature: this.config.temperature,
    });

    return response.choices[0].message.content || '';
  }
}

export class Tool {
  private config: {
    name: string;
    description: string;
    parameters?: any;
    execute: (input: any) => Promise<any>;
  };

  constructor(config: {
    name: string;
    description: string;
    parameters?: any;
    execute: (input: any) => Promise<any>;
  }) {
    this.config = {
      parameters: {
        type: 'object',
        properties: {
          input: { type: 'string' },
        },
        required: ['input'],
      },
      ...config,
    };
  }

  getName() {
    return this.config.name;
  }

  getDescription() {
    return this.config.description;
  }

  getParameters() {
    return this.config.parameters;
  }

  async execute(input: any) {
    return await this.config.execute(input);
  }
}
