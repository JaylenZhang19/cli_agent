import path from 'path';
import { Message, AgentConfig, SkillMetadata } from './types.js';
import { SkillRegistry } from './skill-registry.js';
import { QwenClient, LLMResponse } from './llm/qwen-client.js';
import chalk from 'chalk';

/**
 * Main Agent class that coordinates LLM and skills
 */
export class Agent {
  private client: QwenClient;
  private registry: SkillRegistry;
  private messages: Message[] = [];
  private workingDirectory: string;
  private skillsDirectory: string;
  private baseSystemPrompt: string;

  private buildSystemPrompt(skillMetadata: SkillMetadata[]): string {
    let prompt = `You are a helpful AI assistant with access to various skills.
You can help users with file operations, running commands, and searching for files.

When you need to perform an action, use the available skills/functions.
Always explain what you're doing and provide clear, helpful responses.

If a skill call fails, try to recover gracefully or explain the issue to the user.

## Available Skills

You have access to the following skills. When the user's request matches a skill's description, use the corresponding function:

`;

    for (const skill of skillMetadata) {
      prompt += `- **${skill.name}**: ${skill.description}\n`;
    }

    return prompt;
  }

  constructor(config: AgentConfig = {}, skillsDirectoryOrRegistry?: string | SkillRegistry) {
    this.client = new QwenClient(config);

    // Support both string path and SkillRegistry for backward compatibility
    if (typeof skillsDirectoryOrRegistry === 'string') {
      this.skillsDirectory = skillsDirectoryOrRegistry;
      this.registry = new SkillRegistry(this.skillsDirectory);
    } else if (skillsDirectoryOrRegistry instanceof SkillRegistry) {
      this.skillsDirectory = skillsDirectoryOrRegistry['skillsDirectory'] || path.join(process.cwd(), 'src', 'skills');
      this.registry = skillsDirectoryOrRegistry;
    } else {
      this.skillsDirectory = path.join(process.cwd(), 'src', 'skills');
      this.registry = new SkillRegistry(this.skillsDirectory);
    }

    this.workingDirectory = config.workingDirectory || process.cwd();

    // Base system prompt (without skills - skills are added dynamically per request)
    this.baseSystemPrompt = `You are a helpful AI assistant with access to various skills.
You can help users with file operations, running commands, and searching for files.

When you need to perform an action, use the available skills/functions.
Always explain what you're doing and provide clear, helpful responses.

If a skill call fails, try to recover gracefully or explain the issue to the user.
`;

    // Initialize with base system prompt
    this.messages.push({
      role: 'system',
      content: this.baseSystemPrompt,
    });
  }

  /**
   * Get the skill registry
   */
  getSkillRegistry(): SkillRegistry {
    return this.registry;
  }

  /**
   * Build and update system prompt with current skills
   * Called before each LLM request to include newly generated skills
   */
  private updateSystemPromptWithSkills(): void {
    const skills = this.registry.getAllMetadata();
    const fullPrompt = this.buildSystemPrompt(skills);
    
    // Update the system message in history
    const systemMessageIndex = this.messages.findIndex(m => m.role === 'system');
    if (systemMessageIndex !== -1) {
      this.messages[systemMessageIndex] = {
        role: 'system',
        content: fullPrompt,
      };
    }
  }

  /**
   * Process a user message and get a response
   */
  async chat(userMessage: string, verbose = false): Promise<string> {
    // Update system prompt with current skills (discovers any new skills)
    this.updateSystemPromptWithSkills();

    // Add user message to history
    this.messages.push({
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
    });

    if (verbose) {
      console.log(chalk.dim('\n--- Thinking ---'));
    }

    // Get response from LLM with fresh tools definition
    const tools = this.registry.getToolsDefinition();
    let response = await this.client.chat(this.messages, tools);

    // Process tool calls iteratively
    while (response.toolCalls.length > 0) {
      if (verbose) {
        console.log(chalk.blue('\n--- Tool Calls ---'));
        for (const call of response.toolCalls) {
          console.log(`  ${chalk.cyan(call.name)}: ${JSON.stringify(call.parameters)}`);
        }
      }

      // Execute tool calls and add results to messages
      for (const toolCall of response.toolCalls) {
        try {
          const result = await this.registry.execute(toolCall.name, toolCall.parameters);
          
          // Add assistant's tool call to history
          this.messages.push({
            role: 'assistant',
            content: `Calling ${toolCall.name} with parameters: ${JSON.stringify(toolCall.parameters)}`,
          });

          // Add tool result to history
          this.messages.push({
            role: 'user',
            content: `Tool ${toolCall.name} result: ${result}`,
          });

          if (verbose) {
            console.log(chalk.green(`  ✓ ${toolCall.name} completed`));
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          
          this.messages.push({
            role: 'user',
            content: `Tool ${toolCall.name} failed: ${errorMessage}`,
          });

          if (verbose) {
            console.log(chalk.red(`  ✗ ${toolCall.name} failed: ${errorMessage}`));
          }
        }
      }

      // Get next response after tool execution
      response = await this.client.chat(this.messages, tools);
    }

    // Add assistant's final response to history
    this.messages.push({
      role: 'assistant',
      content: response.content,
      timestamp: new Date(),
    });

    if (verbose) {
      console.log(chalk.dim('\n--- Response ---'));
    }

    return response.content;
  }

  /**
   * Get conversation history
   */
  getHistory(): Message[] {
    return [...this.messages];
  }

  /**
   * Clear conversation history
   */
  clearHistory(): void {
    this.messages = [
      {
        role: 'system',
        content: this.baseSystemPrompt,
      },
    ];
  }

  /**
   * Set working directory
   */
  setWorkingDirectory(dir: string): void {
    this.workingDirectory = dir;
  }

  /**
   * Get working directory
   */
  getWorkingDirectory(): string {
    return this.workingDirectory;
  }
}
