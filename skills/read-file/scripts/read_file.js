/**
 * Read file content
 * Usage: node read_file.js <path>
 */

import fs from 'fs/promises';
import path from 'path';

async function readFile(filePath) {
  try {
    const resolvedPath = path.resolve(filePath);
    const content = await fs.readFile(resolvedPath, 'utf-8');
    console.log(content);
    process.exit(0);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

const filePath = process.argv[2];
if (!filePath) {
  console.error('Usage: node read_file.js <path>');
  process.exit(1);
}

readFile(filePath);
