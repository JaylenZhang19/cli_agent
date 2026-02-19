/**
 * Write content to a file
 * Usage: node write_file.js <path> <content>
 */

import fs from 'fs/promises';
import path from 'path';

async function writeFile(filePath, content) {
  try {
    const resolvedPath = path.resolve(filePath);
    const dir = path.dirname(resolvedPath);

    // Ensure directory exists
    await fs.mkdir(dir, { recursive: true });

    // Write the file
    await fs.writeFile(resolvedPath, content, 'utf-8');

    console.log(`Successfully wrote to ${resolvedPath}`);
    process.exit(0);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

const filePath = process.argv[2];
const content = process.argv[3] || '';

if (!filePath) {
  console.error('Usage: node write_file.js <path> [content]');
  console.error('Note: For multi-line content, pipe to stdin:');
  console.error('  echo "content" | node write_file.js <path>');
  process.exit(1);
}

// Support piped input
if (process.stdin.isTTY) {
  writeFile(filePath, content);
} else {
  let pipedContent = '';
  process.stdin.setEncoding('utf-8');
  process.stdin.on('data', (chunk) => {
    pipedContent += chunk;
  });
  process.stdin.on('end', () => {
    writeFile(filePath, pipedContent || content);
  });
}
