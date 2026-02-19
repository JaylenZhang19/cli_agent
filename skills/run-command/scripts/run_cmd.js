/**
 * Run shell command
 * Usage: node run_cmd.js <command> [cwd]
 */

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function runCommand(command, cwd) {
  try {
    const { stdout, stderr } = await execAsync(command, {
      cwd: cwd || process.cwd(),
      maxBuffer: 10 * 1024 * 1024, // 10MB buffer
    });

    const output = [stdout, stderr].filter(Boolean).join('\n') || 'Command executed successfully (no output)';
    console.log(output);
    process.exit(0);
  } catch (error) {
    const execError = error;
    const fullError = execError.stderr
      ? `${error.message}\n${execError.stderr}`
      : error.message;
    console.error(fullError);
    process.exit(1);
  }
}

const command = process.argv[2];
const cwd = process.argv[3];

if (!command) {
  console.error('Usage: node run_cmd.js <command> [cwd]');
  process.exit(1);
}

runCommand(command, cwd);
