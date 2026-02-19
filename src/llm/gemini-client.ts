import { AgentConfig, Message, ToolCall } from '../types.js';

/**
 * Response from LLM
 */
export interface LLMResponse {
  content: string;
  toolCalls: ToolCall[];
}

/**
 * Gemini LLM Client
 */
export class GeminiClient {
  private apiKey: string;
  private model: string;
  private baseUrl = 'https://generativelanguage.googleapis.com/v1beta';

  constructor(config: AgentConfig) {
    this.apiKey = config.apiKey || process.env.GEMINI_API_KEY || '';
    this.model = config.model || 'gemini-2.0-flash';

    if (!this.apiKey) {
      console.warn('Warning: GEMINI_API_KEY not set. Some features may not work.');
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
      // Mock response when no API key
      return this.getMockResponse(messages);
    }

    try {
      const url = `${this.baseUrl}/models/${this.model}:generateContent?key=${this.apiKey}`;

      const contents = messages
        .filter(m => m.role !== 'system')
        .map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        }));

      const systemInstruction = messages
        .filter(m => m.role === 'system')
        .map(m => m.content)
        .join('\n');

      const body: Record<string, unknown> = {
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 8192,
        },
      };

      if (systemInstruction) {
        body.systemInstruction = {
          parts: [{ text: systemInstruction }],
        };
      }

      if (tools && tools.length > 0) {
        body.tools = [{ functionDeclarations: tools.map(t => (t as Record<string, unknown>).function) }];
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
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
    const candidates = data.candidates as Array<{
      content?: { parts?: Array<{ text?: string; functionCall?: Record<string, unknown> }> };
    }> | undefined;

    if (!candidates || candidates.length === 0) {
      return { content: 'No response from model', toolCalls: [] };
    }

    const parts = candidates[0]?.content?.parts || [];
    let content = '';
    const toolCalls: ToolCall[] = [];

    for (const part of parts) {
      if (part.text) {
        content += part.text;
      }
      if (part.functionCall) {
        toolCalls.push({
          name: part.functionCall.name as string,
          parameters: (part.functionCall.args as Record<string, unknown>) || {},
        });
      }
    }

    return { content, toolCalls };
  }

  private async getMockResponse(messages: Message[]): Promise<LLMResponse> {
    // Return a helpful mock response when no API key is set
    const lastMessage = messages[messages.length - 1];
    return {
      content: `[Mock Mode] No API key configured. To use the agent with Gemini:\n\n1. Get an API key from https://aistudio.google.com/apikey\n2. Set GEMINI_API_KEY environment variable\n\nYour message: "${lastMessage?.content || ''}"`,
      toolCalls: [],
    };
  }
}
