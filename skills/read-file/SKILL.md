---
name: read-file
description: Read the content of a file at the specified path. Use when you need to examine file contents, review code, or inspect configuration files.
---

# Read File

## Quick start

Read file content using Node.js fs module:

```javascript
import fs from 'fs/promises';

const content = await fs.readFile('/path/to/file.txt', 'utf-8');
console.log(content);
```

## Workflows

### Read with encoding

```javascript
import fs from 'fs/promises';

async function readFileContent(filePath, encoding = 'utf-8') {
  const content = await fs.readFile(filePath, encoding);
  return content;
}
```

### Read as buffer (binary files)

```javascript
import fs from 'fs/promises';

async function readBinaryFile(filePath) {
  const buffer = await fs.readFile(filePath);
  return buffer;
}
```

### Read specific lines

```javascript
import fs from 'fs/promises';

async function readFileLines(filePath, startLine, endLine) {
  const content = await fs.readFile(filePath, 'utf-8');
  const lines = content.split('\n');
  return lines.slice(startLine, endLine + 1).join('\n');
}
```

## Best practices

1. Always use UTF-8 encoding for text files
2. Handle errors for non-existent files gracefully
3. Use buffers for binary files (images, etc.)
4. Consider file size before reading large files entirely into memory
5. Use streams for very large files (>100MB)

## Available scripts

- [scripts/read_file.js](scripts/read_file.js) - File reading utility
