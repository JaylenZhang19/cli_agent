import { AgentConfig, Message, ToolCall } from '../types.js';

/**
 * Response from LLM
 */
export interface LLMResponse {
  content: string;
  toolCalls: ToolCall[];
}

/**
 * Qwen LLM Client (DashScope API)
 */
export class QwenClient {
  private apiKey: string;
  private model: string;
  private baseUrl = 'https://dashscope.aliyuncs.com/compatible-mode/v1';

  constructor(config: AgentConfig) {
    this.apiKey = config.apiKey || process.env.DASHSCOPE_API_KEY || '';
    this.model = config.model || 'qwen-plus';

    if (!this.apiKey) {
      console.warn('Warning: DASHSCOPE_API_KEY not set. Some features may not work.');
    }
  }

  /**
   * Send a message to the LLM and get a response
   */
  async chat(
    messages: Message[],
    tools?: unknown[]
  ): Promise<LLMResponse> {
    if (!this.apiKey) {
      return this.getMockResponse(messages);
    }

    try {
      const url = `${this.baseUrl}/chat/completions`;

      const body: Record<string, unknown> = {
        model: this.model,
        messages: messages.map(m => ({
          role: m.role,
          content: m.content,
        })),
        stream: false,
      };

      if (tools && tools.length > 0) {
        body.tools = tools;
        body.tool_choice = 'auto';
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`API request failed: ${response.status} ${error}`);
      }

      const data = await response.json();
      return this.parseResponse(data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('LLM Error:', errorMessage);
      return {
        content: `Error: ${errorMessage}`,
        toolCalls: [],
      };
    }
  }

  private parseResponse(data: Record<string, unknown>): LLMResponse {
    const choices = data.choices as Array<{
      message?: {
        content?: string;
        tool_calls?: Array<{
          function?: {
            name?: string;
            arguments?: string;
          };
        }>;
      };
    }> | undefined;

    if (!choices || choices.length === 0) {
      return { content: 'No response from model', toolCalls: [] };
    }

    const message = choices[0]?.message;
    let content = message?.content || '';
    const toolCalls: ToolCall[] = [];

    if (message?.tool_calls) {
      for (const toolCall of message.tool_calls) {
        const func = toolCall.function;
        if (func?.name && func.arguments) {
          try {
            toolCalls.push({
              name: func.name,
              parameters: JSON.parse(func.arguments),
            });
          } catch {
            console.warn('Failed to parse tool call arguments:', func.arguments);
          }
        }
      }
    }

    return { content, toolCalls };
  }

  private async getMockResponse(messages: Message[]): Promise<LLMResponse> {
    const lastMessage = messages[messages.length - 1];
    return {
      content: `[Mock Mode] No API key configured. To use the agent with Qwen:\n\n1. Get an API key from https://dashscope.console.aliyun.com/\n2. Set DASHSCOPE_API_KEY environment variable\n\nYour message: "${lastMessage?.content || ''}"`,
      toolCalls: [],
    };
  }
}
