import { Command } from 'commander';
import * as readline from 'readline';
import chalk from 'chalk';
import { Agent } from './agent.js';
import { SkillRegistry } from './skill-registry.js';

/**
 * Create and configure the CLI
 */
export function createCLI(): Command {
  const program = new Command();

  program
    .name('qwen-agent')
    .description('AI Agent with skills powered by Qwen')
    .version('1.0.0')
    .option('-k, --key <key>', 'DashScope API key (or set DASHSCOPE_API_KEY env var)')
    .option('-m, --model <model>', 'Model to use', 'qwen-plus')
    .option('-v, --verbose', 'Enable verbose output')
    .option('-c, --command <cmd>', 'Run a single command and exit')
    .action(async (options) => {
      await runAgent(options);
    });

  // Skills command
  program
    .command('skills')
    .description('List available skills')
    .action(() => {
      const registry = new SkillRegistry();
      registry.loadFromDirectory();

      console.log(chalk.bold('\nAvailable Skills:\n'));
      for (const skill of registry.getAll()) {
        console.log(chalk.cyan(`  ${skill.metadata.name}`));
        console.log(chalk.dim(`    ${skill.metadata.description}`));
        console.log();
      }
    });

  return program;
}

/**
 * Run the interactive agent
 */
async function runAgent(options: {
  key?: string;
  model?: string;
  verbose?: boolean;
  command?: string;
}): Promise<void> {
  const apiKey = options.key || process.env.DASHSCOPE_API_KEY;

  const registry = new SkillRegistry();
  registry.loadFromDirectory();

  const agent = new Agent(
    {
      apiKey,
      model: options.model,
    },
    registry
  );

  // Single command mode
  if (options.command) {
    try {
      const response = await agent.chat(options.command, options.verbose);
      console.log(response);
      process.exit(0);
    } catch (error) {
      console.error(chalk.red('Error:', error instanceof Error ? error.message : error));
      process.exit(1);
    }
  }

  // Interactive REPL mode
  console.log(chalk.bold.green('\n🤖 Qwen Agent'));
  console.log(chalk.dim('Type "exit" to quit, "clear" to clear history, "skills" to list skills\n'));

  if (!apiKey) {
    console.log(chalk.yellow('⚠️  Running without API key. Set DASHSCOPE_API_KEY for full functionality.\n'));
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const prompt = () => {
    rl.question(chalk.blue('➤ ') + ' ', async (input) => {
      const trimmed = input.trim();

      if (trimmed.toLowerCase() === 'exit' || trimmed.toLowerCase() === 'quit') {
        console.log(chalk.dim('Goodbye!'));
        rl.close();
        process.exit(0);
      } else if (trimmed.toLowerCase() === 'clear') {
        agent.clearHistory();
        console.log(chalk.dim('Conversation history cleared.\n'));
        prompt();
        return;
      } else if (trimmed.toLowerCase() === 'skills') {
        console.log(chalk.bold('\nAvailable Skills:\n'));
        for (const skill of registry.getAll()) {
          console.log(chalk.cyan(`  ${skill.metadata.name}`));
          console.log(chalk.dim(`    ${skill.metadata.description}`));
        }
        console.log();
        prompt();
        return;
      } else if (trimmed.toLowerCase() === 'help') {
        console.log(chalk.bold('\nCommands:'));
        console.log(chalk.dim('  exit    - Exit the agent'));
        console.log(chalk.dim('  clear   - Clear conversation history'));
        console.log(chalk.dim('  skills  - List available skills'));
        console.log(chalk.dim('  help    - Show this help message\n'));
        prompt();
        return;
      }

      if (!trimmed) {
        prompt();
        return;
      }

      try {
        const response = await agent.chat(trimmed, options.verbose);
        console.log('\n' + response + '\n');
      } catch (error) {
        console.log(chalk.red('Error:', error instanceof Error ? error.message : error) + '\n');
      }

      prompt();
    });
  };

  prompt();
}
