/**
 * Search for files by pattern
 * Usage: node search_files.js <pattern> [directory]
 */

import fs from 'fs/promises';
import path from 'path';

function patternToRegex(pattern) {
  let regexStr = pattern
    .replace(/\./g, '\\.')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.');
  return new RegExp(regexStr, 'i');
}

async function searchFiles(dir, pattern) {
  const results = [];
  const regex = patternToRegex(pattern);

  async function search(currentDir) {
    let entries;
    try {
      entries = await fs.readdir(currentDir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') {
        continue;
      }

      const fullPath = path.join(currentDir, entry.name);

      if (entry.isDirectory()) {
        await search(fullPath);
      } else if (entry.isFile()) {
        if (regex.test(entry.name) || regex.test(fullPath)) {
          results.push(fullPath);
        }
      }
    }
  }

  await search(dir);
  return results;
}

async function main() {
  const pattern = process.argv[2];
  const directory = process.argv[3] || process.cwd();

  if (!pattern) {
    console.error('Usage: node search_files.js <pattern> [directory]');
    process.exit(1);
  }

  try {
    const results = await searchFiles(directory, pattern);

    if (results.length === 0) {
      console.log('No files found matching the pattern');
    } else {
      console.log(`Found ${results.length} file(s):`);
      console.log(results.join('\n'));
    }
    process.exit(0);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

main();
