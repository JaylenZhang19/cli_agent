---
name: search-files
description: Search for files matching a pattern in a directory recursively. Use when you need to find files by name, extension, or glob pattern.
---

# Search Files

## Quick start

Search for files using glob patterns:

```javascript
import fs from 'fs/promises';
import path from 'path';

async function searchFiles(dir, pattern) {
  const results = [];
  const regex = patternToRegex(pattern);
  
  async function search(currentDir) {
    const entries = await fs.readdir(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
      
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        await search(fullPath);
      } else if (entry.isFile() && regex.test(entry.name)) {
        results.push(fullPath);
      }
    }
  }
  
  await search(dir);
  return results;
}
```

## Workflows

### Search by extension

```javascript
// Find all TypeScript files
const tsFiles = await searchFiles('./src', '*.ts');

// Find all test files
const testFiles = await searchFiles('./src', '*.test.ts');
```

### Search with glob pattern

```javascript
// Find all JS/TS files
const codeFiles = await searchFiles('./src', '**/*.{js,ts}');

// Find config files
const configFiles = await searchFiles('.', '*.config.{js,ts,json}');
```

## Best practices

1. Skip hidden files (starting with `.`) unless explicitly needed
2. Skip `node_modules` directories to avoid performance issues
3. Use specific patterns when possible for faster searches
4. Handle errors gracefully for inaccessible directories
5. Consider using `glob` or `fast-glob` packages for complex patterns

## Pattern examples

| Pattern | Description |
|---------|-------------|
| `*.ts` | All TypeScript files in current directory |
| `**/*.ts` | All TypeScript files recursively |
| `*.test.ts` | All test files |
| `**/utils/*.ts` | TypeScript files in any utils directory |

## Available scripts

- [scripts/search_files.js](scripts/search_files.js) - File search utility
