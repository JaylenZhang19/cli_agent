---
name: list-directory
description: List the contents of a directory showing files and subdirectories. Use when you need to explore directory structure or see what files exist in a folder.
---

# List Directory

## Quick start

List directory contents using Node.js fs module:

```javascript
import fs from 'fs/promises';
import path from 'path';

const entries = await fs.readdir('/path/to/dir', { withFileTypes: true });
for (const entry of entries) {
  const type = entry.isDirectory() ? '[DIR]' : '[FILE]';
  console.log(`${type} ${entry.name}`);
}
```

## Workflows

### List with file types

```javascript
import fs from 'fs/promises';

async function listDirectory(dirPath) {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  return entries.map(entry => ({
    name: entry.name,
    type: entry.isDirectory() ? 'directory' : 'file',
  }));
}
```

### List with sorting

```javascript
import fs from 'fs/promises';

async function listDirectorySorted(dirPath) {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  return entries
    .sort((a, b) => {
      // Directories first, then alphabetically
      if (a.isDirectory() && !b.isDirectory()) return -1;
      if (!a.isDirectory() && b.isDirectory()) return 1;
      return a.name.localeCompare(b.name);
    })
    .map(entry => ({
      name: entry.name,
      type: entry.isDirectory() ? 'directory' : 'file',
    }));
}
```

## Best practices

1. Always handle errors for non-existent directories
2. Use `withFileTypes: true` for efficient type detection
3. Skip hidden files (starting with `.`) unless explicitly needed
4. Skip `node_modules` directories in searches to avoid performance issues
5. Use absolute paths when possible to avoid confusion

## Available scripts

- [scripts/list_dir.js](scripts/list_dir.js) - Directory listing utility
