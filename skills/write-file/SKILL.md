---
name: write-file
description: Write content to a file at the specified path. Creates the file and any missing parent directories if they do not exist. Use when creating new files or updating existing ones.
---

# Write File

## Quick start

Write content to a file using Node.js fs module:

```javascript
import fs from 'fs/promises';
import path from 'path';

const filePath = '/path/to/file.txt';
const content = 'Hello, World!';

// Ensure directory exists
const dir = path.dirname(filePath);
await fs.mkdir(dir, { recursive: true });

// Write the file
await fs.writeFile(filePath, content, 'utf-8');
```

## Workflows

### Write with directory creation

```javascript
import fs from 'fs/promises';
import path from 'path';

async function writeFileSafe(filePath, content) {
  const resolvedPath = path.resolve(filePath);
  const dir = path.dirname(resolvedPath);
  
  // Create directories if they don't exist
  await fs.mkdir(dir, { recursive: true });
  
  // Write the file
  await fs.writeFile(resolvedPath, content, 'utf-8');
  return resolvedPath;
}
```

### Write JSON data

```javascript
async function writeJSON(filePath, data) {
  const content = JSON.stringify(data, null, 2);
  await writeFileSafe(filePath, content);
}
```

### Append to file

```javascript
import fs from 'fs/promises';

async function appendToFile(filePath, content) {
  await fs.appendFile(filePath, content, 'utf-8');
}
```

## Best practices

1. Always create parent directories with `recursive: true`
2. Use UTF-8 encoding for text files
3. Validate file paths to prevent writing to unexpected locations
4. Use `JSON.stringify(data, null, 2)` for readable JSON files
5. Handle errors gracefully, especially for permission issues

## Available scripts

- [scripts/write_file.js](scripts/write_file.js) - File writing utility
