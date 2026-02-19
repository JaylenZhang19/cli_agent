/**
 * List directory contents
 * Usage: node list_dir.js <path>
 */

import fs from 'fs/promises';
import path from 'path';

async function listDirectory(dirPath) {
  try {
    const resolvedPath = path.resolve(dirPath);
    const entries = await fs.readdir(resolvedPath, { withFileTypes: true });

    const output = entries
      .map((entry) => {
        const type = entry.isDirectory() ? '[DIR]' : '[FILE]';
        return `${type} ${entry.name}`;
      })
      .join('\n');

    console.log(output || 'Directory is empty');
    process.exit(0);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

const dirPath = process.argv[2];
if (!dirPath) {
  console.error('Usage: node list_dir.js <path>');
  process.exit(1);
}

listDirectory(dirPath);
