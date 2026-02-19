---
name: run-command
description: Execute a shell command and return its output. Use with caution for build commands, git operations, file system tasks, and other terminal operations.
---

# Run Command

## Quick start

Execute shell commands using Node.js child_process:

```javascript
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const { stdout, stderr } = await execAsync('ls -la');
console.log(stdout);
```

## Workflows

### Run with working directory

```javascript
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function runCommand(command, cwd) {
  const { stdout, stderr } = await execAsync(command, {
    cwd: cwd || process.cwd(),
    maxBuffer: 10 * 1024 * 1024, // 10MB buffer
  });
  return { stdout, stderr };
}
```

### Run with error handling

```javascript
async function runCommandSafe(command) {
  try {
    const { stdout, stderr } = await execAsync(command);
    return { success: true, output: stdout || stderr };
  } catch (error) {
    return { 
      success: false, 
      error: error.message,
      stderr: error.stderr 
    };
  }
}
```

## Best practices

1. **Use with caution**: Commands can modify or delete files
2. **Avoid destructive commands**: Be careful with `rm -rf`, `DROP TABLE`, etc.
3. **Validate inputs**: Never pass untrusted input directly to shell commands
4. **Set reasonable buffer limits**: Use `maxBuffer` to prevent memory issues
5. **Capture stderr**: Always check stderr for errors
6. **Use absolute paths**: Avoid issues with working directory

## Common use cases

- Build commands: `npm run build`, `cargo build`
- Git operations: `git status`, `git diff`, `git log`
- File operations: `ls`, `find`, `cp`, `mv`
- Process management: `ps aux`, `kill`

## Available scripts

- [scripts/run_cmd.js](scripts/run_cmd.js) - Command execution utility
